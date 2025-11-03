/**
 * Login Test Suite
 * 
 * @file Tests for login functionality
 * @module tests/auth/login.spec
 * 
 * @description
 * This file contains test cases for the login functionality including:
 * - Successful login with valid credentials
 * - Login with different user roles
 * - Login with remember me option
 * 
 * @testSuite Authentication
 * @testCategory Critical
 * @testPriority High
 * @testType E2E
 * 
 * @testObjective Verify users can successfully log in with valid credentials
 * 
 * Test Matrix:
 * | Test Case ID | Description           | Priority | Test Type  |
 * |--------------|-----------------------|----------|------------|
 * | AUTH-001    | Admin login           | High     | Functional|
 * | AUTH-002    | Manager login         | High     | Functional|
 * | AUTH-003    | Standard user login   | High     | Functional|
 * | AUTH-004    | Login with remember me| Medium   | Functional|
 * 
 * Pre-conditions:
 * 1. Application is running
 * 2. Test users exist in the system
 * 3. Database is in a clean state
 * 
 * Post-conditions:
 * 1. User is redirected to the dashboard
 * 2. User session is established
 * 3. Appropriate user role permissions are applied
 * 
 * @testDependencies
 * - Login page object
 * - Test user credentials
 * - Dashboard page (for verification)
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { validUsers, loginUrl, dashboardUrl } from '../testdata/login.testdata';

test.describe('Login Functionality', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate(loginUrl);
  });

  /**
   * @test AUTH-001
   * @description Verify admin user can log in successfully
   */
  test('should allow admin user to log in', async ({ page }) => {
    const { username, password } = validUsers.admin;
    
    await test.step('Log in with admin credentials', async () => {
      await loginPage.login(username, password);
    });
  });

  /**
   * @test AUTH-002
   * @description Verify manager user can log in successfully
   */
  test('should allow manager user to log in', async ({ page }) => {
    const { username, password } = validUsers.manager;
    
    await test.step('Log in with manager credentials', async () => {
      await loginPage.login(username, password);
    });


  });

  /**
   * @test AUTH-003
   * @description Verify standard user can log in successfully
   */
  test('should allow standard user to log in', async ({ page }) => {
    const { username, password } = validUsers.standard;
    
    await test.step('Log in with standard user credentials', async () => {
      await loginPage.login(username, password);
    });

  
  });

    /**
   * @test AUTH-005
   * @description Verify eye icon toggles password visibility
   */
    test('should toggle password visibility with eye icon', async ({ page }) => {
      await test.step('Ensure login page loaded', async () => {
        await loginPage.verifyPageLoaded();
      });
  
      await test.step('Fill password and verify default type is password', async () => {
        await loginPage.fillInput('Password', 'Sample@123', { fieldId: 'password' });
        await loginPage.expectPasswordInputType('password');
      });
  
      await test.step('Click eye icon to show password', async () => {
        await loginPage.ensurePasswordToggleVisible();
        await loginPage.togglePasswordVisibility();
        await loginPage.expectPasswordInputType('text');
      });
  
      await test.step('Click eye icon again to hide password', async () => {
        await loginPage.togglePasswordVisibility();
        await loginPage.expectPasswordInputType('password');
      });
    });
  
  

  test.afterEach(async ({ page }) => {
    // Logout after each test if logged in
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
