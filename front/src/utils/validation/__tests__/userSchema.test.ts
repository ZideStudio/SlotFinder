import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AVATAR_MAX_SIZE_MB } from "@Front/pages/WhoAreYou/constants";
import { useUserSchema } from "../useUserSchema";

const createFileList = (...files: File[]): FileList => {
  const fileList = Object.create(FileList.prototype) as FileList;

  files.forEach((file, index) => {
    Object.defineProperty(fileList, index, { value: file });
  });

  Object.defineProperties(fileList, {
    length: { value: files.length },
    item: { value: (index: number) => files[index] ?? null },
  });

  return fileList;
};

const getSchemas = () => {
  const { result } = renderHook(() => useUserSchema());
  return result.current;
};

describe("useUserSchema", () => {
  describe("emailSchema", () => {
    it("should accept a valid email", async () => {
      const { emailSchema } = getSchemas();

      await expect(emailSchema.parseAsync("user@example.com")).resolves.toBe(
        "user@example.com",
      );
    });

    it("should reject an invalid email", async () => {
      const { emailSchema } = getSchemas();

      await expect(emailSchema.parseAsync("invalid-email")).rejects.toThrow(
        "invalidEmail",
      );
    });

    it("should reject an email longer than 320 characters", async () => {
      const { emailSchema } = getSchemas();
      const email = `${"a".repeat(309)}@example.com`;

      await expect(emailSchema.parseAsync(email)).rejects.toThrow(
        "invalidEmail",
      );
    });
  });

  describe("avatarSchema", () => {
    it("should accept a supported image file", async () => {
      const { avatarSchema } = getSchemas();
      const avatar = createFileList(
        new File(["avatar"], "avatar.png", { type: "image/png" }),
      );

      await expect(avatarSchema.parseAsync(avatar)).resolves.toBe(avatar);
    });

    it("should reject a missing or empty file list", async () => {
      const { avatarSchema } = getSchemas();

      await expect(avatarSchema.parseAsync(undefined)).rejects.toThrow(
        "requiredAvatar",
      );
      await expect(avatarSchema.parseAsync(createFileList())).rejects.toThrow(
        "requiredAvatar",
      );
      await expect(avatarSchema.parseAsync({ length: 1 })).rejects.toThrow(
        "requiredAvatar",
      );
    });

    it("should reject a file that exceeds the maximum size", async () => {
      const { avatarSchema } = getSchemas();
      const oversizedAvatar = createFileList(
        new File(
          [new Uint8Array(AVATAR_MAX_SIZE_MB * 1024 * 1024 + 1)],
          "avatar.png",
          { type: "image/png" },
        ),
      );

      await expect(avatarSchema.parseAsync(oversizedAvatar)).rejects.toThrow(
        "avatarFileSizeError",
      );
    });

    it("should reject an unsupported file type", async () => {
      const { avatarSchema } = getSchemas();
      const unsupportedAvatar = createFileList(
        new File(["avatar"], "avatar.gif", { type: "image/gif" }),
      );

      await expect(avatarSchema.parseAsync(unsupportedAvatar)).rejects.toThrow(
        "avatarFileTypeError",
      );
    });
  });

  describe("usernameSchema", () => {
    it("should accept a valid username", async () => {
      const { usernameSchema } = getSchemas();

      await expect(usernameSchema.parseAsync("sam")).resolves.toBe("sam");
    });

    it("should reject a missing username", async () => {
      const { usernameSchema } = getSchemas();

      await expect(usernameSchema.parseAsync("")).rejects.toThrow(
        "requiredUsername",
      );
    });

    it("should enforce the minimum and maximum lengths", async () => {
      const { usernameSchema } = getSchemas();

      await expect(usernameSchema.parseAsync("ab")).rejects.toThrow(
        "minLengthUsername",
      );
      await expect(usernameSchema.parseAsync("a".repeat(31))).rejects.toThrow(
        "maxLengthUsername",
      );
    });
  });

  describe("colorSchema", () => {
    it("should accept a valid color", async () => {
      const { colorSchema } = getSchemas();

      await expect(colorSchema.parseAsync("#12aBcF")).resolves.toBe("#12aBcF");
    });

    it("should reject a missing or invalid color", async () => {
      const { colorSchema } = getSchemas();

      await expect(colorSchema.parseAsync("")).rejects.toThrow("requiredColor");
      await expect(colorSchema.parseAsync("red")).rejects.toThrow(
        "invalidColor",
      );
    });
  });

  describe("termsAcceptedSchema", () => {
    it("should accept accepted terms and reject unaccepted terms", async () => {
      const { termsAcceptedSchema } = getSchemas();

      await expect(termsAcceptedSchema.parseAsync(true)).resolves.toBe(true);
      await expect(termsAcceptedSchema.parseAsync(false)).rejects.toThrow(
        "termsAcceptedError",
      );
    });
  });

  describe("password schemas", () => {
    it("should accept a valid password", async () => {
      const { passwordSchema } = getSchemas();

      await expect(passwordSchema.parseAsync("Password1!")).resolves.toBe(
        "Password1!",
      );
    });

    it("should reject a password that is too short or lacks complexity", async () => {
      const { passwordSchema } = getSchemas();

      await expect(passwordSchema.parseAsync("Ab1!xyz")).rejects.toThrow(
        "minLengthPassword",
      );
      await expect(passwordSchema.parseAsync("password1")).rejects.toThrow(
        "passwordComplexity",
      );
    });

    it("should require a confirmation password", async () => {
      const { confirmPasswordSchema } = getSchemas();

      await expect(confirmPasswordSchema.parseAsync("")).rejects.toThrow(
        "requiredConfirmPassword",
      );
    });
  });
});
