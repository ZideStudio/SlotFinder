package account

import (
	"app/commons/constants"
	"app/commons/encryption"
	"app/commons/guard"
	"app/commons/helpers"
	"app/commons/lib"
	"app/config"
	"app/db"
	model "app/db/models"
	"app/db/repository"
	"app/pkg/mail"
	"app/pkg/signin"
	cryptorand "crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"net/url"
	"slices"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/patrickmn/go-cache"
	"github.com/rs/zerolog/log"
	"gorm.io/gorm"
)

type AccountService struct {
	accountRepository      *repository.AccountRepository
	avatarService          *AvatarService
	signinService          *signin.SigninService
	mailService            *mail.MailService
	config                 *config.Config
	passwordResetCooldown  *cache.Cache
	refreshTokenRepository *repository.RefreshTokenRepository
}

func NewAccountService(service *AccountService) *AccountService {
	if service != nil {
		return service
	}

	return &AccountService{
		accountRepository:      repository.NewAccountRepository(nil),
		avatarService:          NewAvatarService(nil),
		signinService:          signin.NewSigninService(nil),
		mailService:            mail.NewMailService(nil),
		config:                 config.GetConfig(),
		passwordResetCooldown:  cache.New(10*time.Minute, 15*time.Minute),
		refreshTokenRepository: repository.NewRefreshTokenRepository(nil),
	}
}

func (s *AccountService) CheckUserNameAvailability(userName string, excludeUserId *uuid.UUID) (bool, error) {
	var account model.Account
	if err := s.accountRepository.FindOneByUsername(userName, &account, excludeUserId); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return true, nil
		}

		return false, err
	}

	return false, nil
}

func (s *AccountService) Create(data *AccountCreateDto) (AccountTokensDto, error) {
	var tokens AccountTokensDto
	// Validate input
	var fieldErrors helpers.FieldErrors
	if !slices.Contains(constants.TERMS_VERSIONS, constants.TermsVersion(data.TermsVersion)) {
		fieldErrors.Add(constants.ERR_FIELD_INVALID_VALUE, "termsVersion")
	}

	if !lib.IsValidEmail(data.Email) {
		fieldErrors.Add(constants.ERR_INVALID_EMAIL_FORMAT, "email")
	}

	if !lib.IsValidPassword(data.Password) {
		fieldErrors.Add(constants.ERR_INVALID_PASSWORD_FORMAT, "password")
	}

	// Check if email already exists
	if !fieldErrors.Has("email") {
		var existingAccount model.Account
		if err := s.accountRepository.FindOneByEmail(data.Email, &existingAccount); err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
			return tokens, err
		}
		if existingAccount.Id != uuid.Nil {
			fieldErrors.Add(constants.ERR_EMAIL_ALREADY_EXISTS, "email")
		}
	}

	timeZone, err := time.LoadLocation(data.TimeZone)
	if err != nil {
		fieldErrors.Add(constants.ERR_FIELD_INVALID_VALUE, "timeZone")
	}

	if err := fieldErrors.Err(); err != nil {
		return tokens, err
	}

	// Create account
	var account model.Account
	accountId := uuid.New()
	avatarData, avatarUrl := s.avatarService.FetchAndStoreDefaultAvatar(accountId.String(), accountId)
	color := s.avatarService.PickAccountColor(avatarData)
	if err := s.accountRepository.Create(repository.AccountCreateDto{
		Id:           accountId,
		Email:        &data.Email,
		Color:        color,
		Password:     data.Password,
		Language:     data.Language,
		TermsVersion: &data.TermsVersion,
		AvatarUrl:    avatarUrl,
		AvatarData:   avatarData,
		TimeZone:     *timeZone,
	}, &account); err != nil {
		return tokens, err
	}

	// Generate token
	claims := &guard.Claims{
		Id:            account.Id,
		Username:      account.Username,
		Email:         account.Email,
		TermsAccepted: true,
	}

	token, err := s.signinService.GenerateTokens(claims)
	if err != nil {
		_ = s.accountRepository.Delete(account.Id)
		return tokens, err
	}

	if account.Email != nil {
		subject := constants.MAIL_SUBJECT_WELCOME_EN
		if account.Language == constants.ACCOUNT_LANGUAGE_FR {
			subject = constants.MAIL_SUBJECT_WELCOME_FR
		}

		go s.mailService.SendMail(mail.EmailParams{
			Template: constants.MAIL_TEMPLATE_WELCOME,
			To:       *account.Email,
			Subject:  subject,
			Language: account.Language,
			Params: map[string]string{
				"LoginUrl": fmt.Sprintf("%s/login", s.config.Origin),
			},
		})
	}

	tokens.AccessToken = token.AccessToken
	tokens.RefreshToken = token.RefreshToken

	return tokens, nil
}

func (s *AccountService) GetMe(userId uuid.UUID) (AccountResponseDto, error) {
	var account model.Account
	if err := s.accountRepository.FindOneById(userId, &account); err != nil {
		return AccountResponseDto{}, err
	}

	return MapToAccountResponseDto(account), nil
}

func (s *AccountService) Update(dto *AccountUpdateDto, userId uuid.UUID) (AccountResponseDto, *AccountTokensDto, error) {
	var account model.Account
	if err := s.accountRepository.FindOneById(userId, &account); err != nil {
		return AccountResponseDto{}, nil, err
	}

	updatedAccount := model.Account{Id: account.Id}

	var tokens *AccountTokensDto

	// Validate input
	var fieldErrors helpers.FieldErrors

	usernameChanged := dto.Username != nil && (account.Username == nil || *dto.Username != *account.Username)
	if usernameChanged {
		*dto.Username = strings.TrimSpace(*dto.Username)
		if len(*dto.Username) < 3 {
			fieldErrors.Add(constants.ERR_FIELD_TOO_SHORT, "username")
		} else if account.Username != nil && *dto.Username == *account.Username {
			fieldErrors.Add(constants.ERR_USERNAME_ALREADY_TAKEN, "username")
		} else {
			isUserNameAvailable, err := s.CheckUserNameAvailability(*dto.Username, &userId)
			if err != nil {
				return AccountResponseDto{}, nil, err
			}
			if !isUserNameAvailable {
				fieldErrors.Add(constants.ERR_USERNAME_ALREADY_TAKEN, "username")
			}
		}
	}

	var timeZone *time.Location
	if dto.TimeZone != nil {
		var err error
		if timeZone, err = time.LoadLocation(*dto.TimeZone); err != nil {
			fieldErrors.Add(constants.ERR_FIELD_INVALID_VALUE, "timeZone")
		}
	}

	if dto.Password != nil && !lib.IsValidPassword(*dto.Password) {
		fieldErrors.Add(constants.ERR_INVALID_PASSWORD_FORMAT, "password")
	}

	if dto.Color != nil && !lib.IsHexa(*dto.Color) {
		fieldErrors.Add(constants.ERR_INVALID_COLOR_FORMAT, "color")
	}

	termsChanged := dto.TermsAccepted != nil && dto.TermsVersion != nil && (account.TermsVersion == nil || *account.TermsVersion != *dto.TermsVersion)
	if termsChanged && !slices.Contains(constants.TERMS_VERSIONS, constants.TermsVersion(*dto.TermsVersion)) {
		fieldErrors.Add(constants.ERR_FIELD_INVALID_VALUE, "termsVersion")
	}

	if err := fieldErrors.Err(); err != nil {
		return AccountResponseDto{}, nil, err
	}

	// Apply changes
	if usernameChanged {
		account.Username = dto.Username
		updatedAccount.Username = dto.Username
	}
	if dto.Email != nil {
		account.Email = dto.Email
		updatedAccount.Email = dto.Email
	}
	if timeZone != nil {
		account.TimeZone = timeZone.String()
		updatedAccount.TimeZone = account.TimeZone
	}
	passwordChanged := false
	if dto.Password != nil {
		account.Password = dto.Password
		updatedAccount.Password = dto.Password
		passwordChanged = true
	}
	if dto.Language != nil {
		account.Language = *dto.Language
		updatedAccount.Language = *dto.Language
	}
	if dto.Color != nil {
		account.Color = *dto.Color
		updatedAccount.Color = *dto.Color
	}
	termsUpdated := false
	if termsChanged {
		now := time.Now()
		account.TermsAcceptedAt = &now
		account.TermsVersion = dto.TermsVersion
		updatedAccount.TermsAcceptedAt = &now
		updatedAccount.TermsVersion = dto.TermsVersion
		termsUpdated = true
	}

	if err := s.accountRepository.Updates(updatedAccount); err != nil {
		return AccountResponseDto{}, nil, err
	}

	// Generate new tokens if username was set or password was changed
	if dto.Username != nil || termsUpdated || passwordChanged {
		// If password changed, revoke all existing refresh tokens to force re-login on all devices
		if passwordChanged {
			_ = s.refreshTokenRepository.RevokeAllForAccount(userId)
		}

		claims := &guard.Claims{
			Id:            account.Id,
			Username:      account.Username,
			Email:         account.Email,
			TermsAccepted: account.TermsAcceptedAt != nil,
		}

		token, err := s.signinService.GenerateTokens(claims)
		if err != nil {
			_ = s.accountRepository.Delete(account.Id)
			return AccountResponseDto{}, nil, err
		}
		tokens = &AccountTokensDto{
			AccessToken:  token.AccessToken,
			RefreshToken: token.RefreshToken,
		}
	}

	me, err := s.GetMe(userId)
	if err != nil {
		return AccountResponseDto{}, nil, err
	}

	return me, tokens, nil
}

// ForgotPassword generates a reset token and sends reset email
func (s *AccountService) ForgotPassword(dto *ForgotPasswordDto) (err error) {
	// Atomic check-and-set to prevent race conditions
	if err := s.passwordResetCooldown.Add(dto.Email, time.Now(), cache.DefaultExpiration); err != nil {
		return constants.ERR_PASSWORD_RESET_TOO_FREQUENT.Err
	}
	// Release the cooldown on internal failures
	defer func() {
		if err != nil {
			s.passwordResetCooldown.Delete(dto.Email)
		}
	}()

	var account model.Account
	if err := s.accountRepository.FindOneByEmail(dto.Email, &account); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil // Silently ignore
		}
		return err
	}

	// Generate reset token
	tokenBytes := make([]byte, 32)
	if _, err := cryptorand.Read(tokenBytes); err != nil {
		return err
	}
	resetToken := hex.EncodeToString(tokenBytes)
	resetTokenEncrypted, err := encryption.Encrypt(resetToken)
	if err != nil {
		return err
	}
	expirationTime := time.Now().Add(time.Hour)

	// Update account with reset token
	if err := s.accountRepository.UpdateResetToken(account.Id, &resetToken, &expirationTime); err != nil {
		return err
	}

	// Send reset email
	subject := constants.MAIL_SUBJECT_PASSWORD_RESET_EN
	expiryTime := "1 hour"
	if account.Language == constants.ACCOUNT_LANGUAGE_FR {
		subject = constants.MAIL_SUBJECT_PASSWORD_RESET_FR
		expiryTime = "1 heure"
	}
	if err := s.mailService.SendMail(mail.EmailParams{
		Template: constants.MAIL_TEMPLATE_PASSWORD_RESET,
		To:       *account.Email,
		Subject:  subject,
		Language: account.Language,
		Params: map[string]string{
			"ResetUrl":   fmt.Sprintf("%s/reset-password?token=%s", s.config.Origin, url.QueryEscape(resetTokenEncrypted)),
			"ExpiryTime": expiryTime,
		},
	}); err != nil {
		log.Error().Err(err).Str("email", *account.Email).Msg("ACCOUNT_SERVICE::SEND_PASSWORD_RESET_EMAIL Failed to send password reset email")
		return err
	}

	return nil
}

// ResetPassword validates reset token and updates password
func (s *AccountService) ResetPassword(dto *ResetPasswordDto) error {
	// Validate password format
	if !lib.IsValidPassword(dto.Password) {
		return helpers.NewFieldError(constants.ERR_INVALID_PASSWORD_FORMAT, "password")
	}

	resetTokenDecrypted, err := encryption.Decrypt(dto.Token)
	if err != nil {
		return constants.ERR_INVALID_RESET_TOKEN.Err
	}

	var account model.Account
	if err := s.accountRepository.FindOneByResetToken(resetTokenDecrypted, &account); err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return constants.ERR_INVALID_RESET_TOKEN.Err
		}
		return err
	}

	// Check if token has expired
	if account.PasswordResetTokenAt == nil || time.Now().After(*account.PasswordResetTokenAt) {
		return constants.ERR_RESET_TOKEN_EXPIRED.Err
	}

	// Update password and clear reset token
	account.Password = &dto.Password
	if err := s.accountRepository.Updates(account); err != nil {
		return err
	}

	// Clear reset token
	if err := s.accountRepository.UpdateResetToken(account.Id, nil, nil); err != nil {
		return err
	}

	if account.Email == nil {
		return nil
	}

	// Send confirmation email
	subject := constants.MAIL_SUBJECT_PASSWORD_RESET_CONFIRM_EN
	timestampFormat := "January 2, 2006 at 15:04"
	if account.Language == constants.ACCOUNT_LANGUAGE_FR {
		subject = constants.MAIL_SUBJECT_PASSWORD_RESET_CONFIRM_FR
		timestampFormat = "2 January 2006 à 15:04"
	}

	loc, err := time.LoadLocation(account.TimeZone)
	if err != nil {
		log.Error().
			Str("timeZone", account.TimeZone).
			Err(err).
			Msg("Failed to load account time zone for password reset confirmation email, defaulting to UTC")
		loc = time.UTC
	}

	go s.mailService.SendMail(mail.EmailParams{
		Template: constants.MAIL_TEMPLATE_PASSWORD_RESET_CONFIRMATION,
		To:       *account.Email,
		Subject:  subject,
		Language: account.Language,
		Params: map[string]string{
			"Timestamp": time.Now().In(loc).Format(timestampFormat),
			"LoginUrl":  fmt.Sprintf("%s/login", s.config.Origin),
		},
	})

	return nil
}

func (s *AccountService) Delete(userId uuid.UUID, user *guard.Claims) (account model.Account, err error) {
	if err = s.accountRepository.FindOneById(userId, &account); err != nil {
		return account, err
	}

	if err = db.GetDB().Delete(&account).Error; err != nil {
		return account, err
	}

	return account, err
}
