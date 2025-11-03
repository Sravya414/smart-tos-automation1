# Page Object Model (POM) Implementation Guidelines

## Table of Contents
- [Introduction](#introduction)
- [File Structure](#file-structure)
- [Class Structure](#class-structure)
- [Locator Strategy](#locator-strategy)
- [Method Implementation](#method-implementation)
- [Test Data Management](#test-data-management)
- [Best Practices](#best-practices)
- [Example Implementation](#example-implementation)
- [Testing Guidelines](#testing-guidelines)

## Introduction

This document outlines the standards and best practices for implementing Page Object Models (POM) in our Playwright TypeScript test automation framework. Following these guidelines ensures maintainable, reliable, and consistent test automation code.

## File Structure

```
tests/
  ├── pages/               # Page Object Model classes
  │   └── [page-name].page.ts
  ├── testdata/           # Test data files
  │   └── [feature].testdata.ts
  └── [feature]/          # Feature-specific test files
      └── [feature].spec.ts
```

## Class Structure

### File Header
```typescript
/**
 * [Page Name] Page Object Model
 * 
 * @file Defines the [PageName]Page class for interacting with the [Feature] interface
 * @module tests/pages/[page-name].page
 * 
 * @description
 * Detailed description of what this page object handles.
 * Include key functionality and any special considerations.
 * 
 * @version 1.0.0
 * @lastModified YYYY-MM-DD
 */
```

### Class Definition
```typescript
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class [PageName]Page extends BasePage {
    constructor(page: Page) {
        super(page);
    }
    
    // Locators and methods
}
```

## Locator Strategy

### Locator Priority (in order of preference)
1. `getByRole()` - Most reliable and accessible
   ```typescript
   await this.page.getByRole('button', { name: 'Submit' });
   ```

2. `getByLabel()` - For form fields with labels
   ```typescript
   await this.page.getByLabel('Username');
   ```

3. `getByTestId()` - For elements with `data-testid`
   ```typescript
   // HTML: <button data-testid="submit-button">
   await this.page.getByTestId('submit-button');
   ```

4. `getByText()` - When text content is stable
   ```typescript
   await this.page.getByText('Welcome back');
   ```

5. `getByTitle()` - For elements with title attributes
   ```typescript
   await this.page.getByTitle('Close');
   ```

### Locator Best Practices
- **Never** use `page.locator()` directly in test files
- Avoid XPath selectors
- Prefer text-based selectors over complex CSS
- Use `filter()` for non-unique elements
- Add custom `data-testid` attributes if needed

## Method Implementation

### Method Structure
```typescript
/**
 * [Brief description of what the method does]
 * 
 * @param paramName - Description of parameter
 * @returns Promise that resolves when the action is complete
 * @throws Error if the operation fails
 */
async methodName(param: string): Promise<void> {
    try {
        await this.someElement.click();
        // Implementation
    } catch (error) {
        throw new Error(`Failed to perform action: ${error}`);
    }
}
```

### Method Naming Conventions
- Use clear, descriptive names
- Start with action verbs (click, type, select, etc.)
- Follow camelCase
- Be consistent with existing methods

## Test Data Management

### Test Data File Structure
```typescript
/**
 * Test data for [Feature] tests
 */
export interface FormData {
    field1: string;
    field2: number;
    // Add other fields
}

export const testData = {
    valid: {
        field1: 'Test Value',
        field2: 123
    },
    invalid: {
        // Invalid test cases
    },
    edgeCase: {
        // Edge case scenarios
    }
};
```

## Best Practices

1. **Single Responsibility**
   - Each page object should represent a single page/component
   - Keep methods small and focused

2. **Reusability**
   - Reuse common methods from BasePage
   - Create helper methods for repeated actions

3. **Error Handling**
   - Include try-catch blocks in methods
   - Provide meaningful error messages
   - Log relevant information for debugging

4. **Documentation**
   - Document all public methods
   - Include @param and @returns JSDoc tags
   - Add comments for complex logic

5. **Performance**
   - Use `Promise.all()` for independent operations
   - Avoid unnecessary waits
   - Reuse page objects when possible

## Example Implementation

### Page Object
```typescript
// tests/pages/login.page.ts
import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Login page
 */
export class LoginPage extends BasePage {
    // Locators
    private get usernameInput() {
        return this.page.getByLabel('Username');
    }

    private get passwordInput() {
        return this.page.getByLabel('Password');
    }

    private get loginButton() {
        return this.page.getByRole('button', { name: 'Login' });
    }

    // Methods
    async login(username: string, password: string): Promise<void> {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    }

    async isLoggedIn(): Promise<boolean> {
        try {
            await expect(this.page).toHaveURL(/dashboard/);
            return true;
        } catch {
            return false;
        }
    }
}
```

### Test Data
```typescript
// tests/testdata/login.testdata.ts
/**
 * Test data for Login tests
 */
export interface LoginCredentials {
    username: string;
    password: string;
}

export const loginTestData = {
    valid: {
        username: 'standard_user',
        password: 'secret_sauce'
    },
    invalid: {
        username: 'invalid_user',
        password: 'wrong_password'
    },
    lockedOut: {
        username: 'locked_out_user',
        password: 'secret_sauce'
    }
};
```

## Testing Guidelines

### Test File Structure
```typescript
/**
 * Login Tests
 * 
 * @file Tests for login functionality
 * @module tests/auth/login.spec.ts
 */
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';
import { loginTestData } from '../../testdata/login.testdata';

test.describe('Login Functionality', () => {
    let loginPage: LoginPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.navigateTo();
    });

    test('should login with valid credentials', async () => {
        await loginPage.login(
            loginTestData.valid.username,
            loginTestData.valid.password
        );
        await expect(loginPage.isLoggedIn()).resolves.toBe(true);
    });
});
```

### Test Naming Conventions
- Use descriptive test names
- Follow the pattern: `should [expected behavior] when [condition]`
- Include test case IDs if applicable

### Test Organization
- Group related tests in describe blocks
- Use beforeEach/afterEach for setup/teardown
- Keep tests independent and isolated

## Code Review Checklist
- [ ] Follows the project's coding standards
- [ ] Includes proper documentation
- [ ] Has appropriate test coverage
- [ ] Handles errors gracefully
- [ ] Uses efficient locators
- [ ] Follows the Single Responsibility Principle
- [ ] Includes necessary type definitions
- [ ] Has no commented-out code
- [ ] Includes proper error messages

## Version History
- 1.0.0 (YYYY-MM-DD): Initial version

## Contributors
- [Your Name]
