## 🚀 <span id="getting-started">Getting Started</span>

This project was bootstrapped with [@pplancq/create-react-app](https://github.com/pplancq/dev-tools/tree/main/packages/create-react-app).

### 🧾 Prerequisites

- Node.js : [Download here](https://nodejs.org/) (Preferably, use [mise](https://mise.jdx.dev/))
- npm (Node Package Manager)

### 🛠️ Installation

1. Clone this repository to your computer.

```bash
git clone https://github.com/votre-utilisateur/mon-projet-awesome.git mon-projet
cd mon-projet
```

1. Install Node.js and npm from the repository root using mise:

```bash
mise install
```

3. Install dependencies.

```bash
# Install project dependencies
npm install

# Install playwright to be able to launch Vitest Browser tests
npx playwright install
```

In the project directory, you can run the following commands:

### `npm start`

Launches the application in development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload automatically if you make edits.

You will also see lint errors in the console.

### `npm start:mock`

Launches the application in development mode with mock service workers enabled.
Open [http://localhost:3003](http://localhost:3003) to view it in your browser.

The application runs on port 3003 with `env-mode` set to `mock`, allowing you to test with mocked API responses. It starts signed in, because the default mock handlers are authenticated.

### Environment variables

`FRONT_*` variables are read with `import.meta.env` and fixed at build time. They come from the `.env.*` file matching the mode.

For Playwright tests, the shared server command sets `FRONT_MOCK_ENABLE` and `FRONT_BACKEND_URL` while building the production bundle served by the preview server.

### `npm test`

Runs all tests.

> You can add the `--coverage` flag to generate a coverage report  
> Example: `npm run test -- --coverage`

### `npm run test:unit`

Runs unit tests using Vitest.

### `npm run test:unit:watch`

Runs unit tests in watch mode using Vitest.

### `npm run test:browser`

Runs browser tests using Vitest in browser mode with Playwright.

This command executes all tests in files matching `*.browser.test.[jt]sx` in a real Chromium browser environment.

### `npm run test:browser:watch`

Runs browser tests in watch mode for development.

### `npm run test:browser:update`

Updates visual regression test snapshots after validating visual changes.

Use this command after intentional visual changes to update the baseline snapshots for comparison in future test runs.

### `npm run build`

Builds the application for production in the `build` folder.

It correctly bundles React in production mode and optimizes the build for better performance.

The build is minified, and the filenames include hashes.
Your application is ready to be deployed!

### `npm run lint`

Allows you to see lint errors without fixing them. This command initiates the linting process with three linters: **eslint**, **stylelint**, and **tsc** (TypeScript Compiler).

### `npm run lint:eslint:fix`

Allows you to fix eslint errors.

### `npm run lint:stylelint:fix`

Allows you to fix style lint errors.

### `npm run lint:prettier:fix`

Allows you to fix prettier lint errors.

### `npm run remove:demo`

To remove the demo application.

### `npm run migrate:vite`

To migrate from webpack to vite.

## 🧪 <span id="browser-testing">Browser Testing (Vitest Browser)</span>

Vitest Browser mode allows testing components in a real browser environment (Chromium via Playwright) instead of a simulated jsdom environment. This is particularly useful for:

- **Visual regression testing** : Screenshot snapshots to detect unintended visual changes
- **Real browser APIs** : Testing features that depend on actual browser behavior
- **Accessibility in real environment** : Testing keyboard navigation, focus management, and screen reader compatibility
- **Complex interactions** : Testing components with real user interactions in a browser context

### When to Use Browser Tests

✅ **Use browser tests for:**

- Organisms and complex components with real browser dependencies
- Visual regression testing with screenshot snapshots
- Components requiring real browser APIs (Clipboard, IntersectionObserver, etc.)
- Testing keyboard navigation and focus management
- End-to-end-like component testing

❌ **Don't use browser tests for:**

- Simple atoms and molecules without visual complexity
- Pure logic testing (use unit tests instead)
- Tests that don't require browser environment

### Browser Test File Naming Convention

Browser tests must use the `.browser.test.[jt]sx` suffix to be recognized and executed separately:

```
MyComponent.test.tsx       # Unit test (Node/jsdom)
MyComponent.browser.test.tsx  # Browser test (Chromium/Playwright)
```

### Visual Regression Testing Example

```typescript
import { expect, test } from 'vitest';
import { render } from 'vitest-browser-react';
import { MyComponent } from '../MyComponent';

test('MyComponent visual snapshot', async () => {
  const { container, getByText } = await render(<MyComponent />);

  // Verify component is rendered
  await expect.element(getByText('Expected text')).toBeInTheDocument();

  // Capture screenshot - threshold: 0 detects any pixel change
  await expect(container).toMatchScreenshot('my-component-default');
});
```

### Snapshot Management Workflow

**First time - Create baseline snapshots:**

```bash
npm run test:browser:update
```

**Development - Test against baseline:**

```bash
npm run test:browser
```

**After intentional changes - Update snapshots:**

```bash
npm run test:browser:update
```

For more details, see [vitest-browser.instructions.md](/.github/instructions/vitest-browser.instructions.md).

## 🏗 <span id="project-structure">Project Structure</span>

```
📁 my-projet
├── 📁 src
│   ├── 📁 ui
│   │   ├── 📁 Atoms
│   │   ├── 📁 Molecules
│   │   ├── 📁 Organisms
│   │   ├── 📁 Templates
│   ├── 📁 components
│   │   ├── 📁 formFields
│   ├── 📁 providers
│   ├── 📁 pages
│   │   ├── 📁 homePage
│   │   ├── 📁 page1
│   │   │   ├── 📁 sousPage1
│   ├── 📁 forms
│   │   ├── 📁 hooks
│   │   ├── 📁 risk
│   │   ├── 📁 contact
│   ├── 📁 hooks
│   │   ├── 📁 api
│   │   ├── 📁 useCustom1
│   │   ├── 📁 useCustom2
│   ├── 📁 utils
│   │   ├── 📁 services
│   │   ├── 📁 tests
│   │   ├── 📁 helpers
│   ├── 📁 routing
│   ├── 📁 api
│   ├── 📁 types
│   ├── 📁 assets
│   ├── 📁 config
```

### 📚 Folder Definitions

Here is the project folder structure, with a brief description of each folder:

| Folder                                               | Description                                                                                                                                                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **📁 src**                                           | **_The root directory of the application source code._**                                                                                                                                         |
| [**📁 ui**](./src/ui/README.md)                      | Contains reusable components designed to be used across projects. Components can be basic (Atoms), more complex (Molecules), higher-level components (Organisms), or page templates (Templates). |
| [**📁&#160;components**](./src/components/README.md) | Contains project-specific reusable components, for example, form components using React Hook Form.                                                                                               |
| [**📁 providers**](./src/providers/README.md)        | This folder contains context providers or custom hooks that provide data to the entire application.                                                                                              |
| [**📁 pages**](./src/pages/README.md)                | Contains the pages of the application. Each subfolder represents a distinct page or view of the application.                                                                                     |
| [**📁 forms**](./src/forms/README.md)                | Contains the forms of the application, grouping hooks related to forms.                                                                                                                          |
| [**📁 hooks**](./src/hooks/README.md)                | Includes custom hooks for various application features, such as API calls with React Query.                                                                                                      |
| [**📁 utils**](./src/utils/README.md)                | Contains utilities and services such as test files, utility functions, etc.                                                                                                                      |
| [**📁 routing**](./src/routing/README.md)            | This folder is intended for native API calls using the `fetch`. function. These calls are essential for fetching real-time data from external sources, such as remote servers or web services.   |
| [**📁 types**](./src/types/README.md)                | Provides TypeScript type definitions to enhance the robustness of your code.                                                                                                                     |
| [**📁 assets**](./src/assets/README.md)              | Contains static files such as images, fonts, etc., used in the application.                                                                                                                      |
| [**📁 config**](./src/config/README.md)              | Contains all the important configurations and utilities needed for our project.                                                                                                                  |

## 🏗 <span id="component-structure">React Component Structure</span>

```
📁 ComponentName
├── 📁 __tests__
│   ├── 📄 ComponentName.feature
│   ├── 📄 ComponantName.steps.tsx
│   ├── 📄 ComponentName.test.tsx
├── 📄 index.ts
├── 📄 ComponentName.tsx
├── 📄 ComponentName.hook.ts
├── 📄 ComponentName.module.scss
```

### 📚 Files Definitions

#### 📁 **tests**

The tests folder may contain unit tests specific to the package. The idea is to mainly test through functional tests. However, in some cases, it may be useful to test a component in isolation (for example, when developing a package reused between multiple projects).

#### 📄 index.ts

This file allows exposing the component and avoids having to redo imports if the file implementing the component changes its name.

```typescript
export { ComponentName } from "./ComponentName";
```

This will allow importing a component like this:

```typescript
import { ComponentName } from "@Front/ComponentName";
```

#### 📄 ComponentName.tsx

Each file contains a single exported component. It will essentially contain the view and very little logic. If the component needs more logic, it is advisable to use a custom hook.

```typescript
type ComponentNameProps = {
  foo: string;
}

export const ComponentName = ({ foo }) => {
  return (
    <div>{foo}</div>
 );
};
```

#### 📄 ComponentName.hook.ts

A custom hook allows moving the logic specific to a component outside of its view.

```typescript
export type UseComponentNameProps = {
  foo: string;
};

export type UseComponentNameReturn = {
  bar: string;
};

export const useComponentName = ({
  foo,
}: UseComponentNameProps): UseComponentNameReturn => {
  return {
    bar: foo,
  };
};
```

#### 📄 ComponentName.module.scss

The style specific to the component will be written in module form. This allows scoping the style of the component without overriding global style.

```css
.root {
  background-color: red;
}
```

```typescript
import classes from './ComponentName.module.scss'

export const ComponentName = () => {
  return (
    <div className={classes.root}>Foo</div>
 );
};
```

### ❗ Naming Conventions

==> Component names, file names, and folder names should follow the **PascalCase** convention.

## 🧪 Playwright BDD UI + watch mode

The current `playwright-bdd` CLI does not expose a built-in `--watch` flag. The supported workflow is to run a small watch process that regenerates the BDD files while the Playwright UI stays open.

```bash
npm run test:playwright:ui
```

This script watches TypeScript and feature files under `tests/features/`, `tests/common/`, and `src/`, reruns `bddgen` when they change, and opens Playwright's UI runner on `http://127.0.0.1:9323`. When Playwright starts its server, changes under `src/` trigger a production rebuild and restart the preview server on port 3004. Wait for the preview server to restart before rerunning tests. Tests are not automatically rerun unless Playwright's own watch mode is enabled. The command stops if port 3004 is occupied. See [tests/README.md](./tests/README.md) for the test organization.

In CI, `npm test` runs the one-shot Playwright test command; the interactive UI watcher is intended for local development.

## ⚠️ Caution with Environment Variables

The webpack configuration of this project allows for environment variables to be included in the application bundle. This could potentially expose sensitive information if the bundle is publicly accessible.

It is recommended to only include non-sensitive environment variables in the application bundle. Sensitive information should not be exposed even if the bundle is publicly accessible.

Ensure you understand the security implications before including environment variables in your bundle.

Please note that the web configuration pre-filters environment variables via the default prefix ‘FRONT*’. This means that only environment variables starting with ‘FRONT*’ will be included in the bundle. This is an additional layer of security to prevent the accidental exposure of sensitive environment variables.

## 🙇 <span id="learnmore">Learn More</span>

- React & co
  - [React Documentation.](https://react.dev/).
  - [React Router Documentation.](https://reactrouter.com/en/main).
  - [React Query Documentation.](https://tanstack.com/query/v3/).
  - [React Hook Form Documentation.](https://react-hook-form.com/).
- Test
  - [Vitest Documentation.](https://vitest.dev/).
  - [Vitest Browser Mode Documentation.](https://vitest.dev/guide/browser.html).
  - [Testing Library Documentation.](https://testing-library.com/).
  - [Playwright Documentation.](https://playwright.dev/).

### 🔌 API generation with Orval

Orval generates typed API clients from the backend Swagger file so frontend calls stay consistent with the API contract.

#### Goal

- Avoid manually writing and maintaining API request functions and response types
- Keep API client code aligned with backend changes
- Use a single custom fetch behavior for auth/token refresh

#### How to use

#### `npm run generate:api`

Generates API clients in `src/api/generated` from backend Swagger.

This command:

1. Prepares Swagger with `scripts/prepare-swagger.mjs`
2. Runs Orval using `orval.config.ts`

In daily development, this is already run automatically by `make start` and `make front`.

#### Developer workflow

1. Update backend API (if needed)
2. Run `npm run generate:api`
3. Use generated functions from `@Front/api/generated/...`
4. Do not edit files inside `src/api/generated` manually
