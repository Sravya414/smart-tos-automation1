/**
 * Login Page Object Model
 * 
 * @file Handles authentication and login functionality
 * @module tests/pages/login.page
 * 
 * @description
 * Provides methods to interact with the login page including:
 * - Navigating to the login page
 * - Entering credentials
 * - Submitting the login form
 * - Handling any post-login dialogs
 * - Verifying successful login
 * - Logging out
 * 
 * @version 2.2.0
 * @lastModified 2025-08-10
 */

import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Login page
 */
export class LoginPage extends BasePage {
  // Locators following the priority from guidelines
  private get loginButton() {
    return this.page.getByRole('button', { name: /sign in/i });
  }

  private get signInHeading() {
    return this.page.locator('.header_login').filter({ hasText: 'Sign in' });
  }

  private get userDropdown() {
    // Find the user dropdown by its structure and the presence of a username
    return this.page.locator('.user_name', { hasText: /\S+/ }).locator('xpath=..');
  }

  private get logoutButton() {
    return this.page.getByRole('menuitem', { name: /logout/i });
  }

  private get forgotPasswordLink() {
    return this.page.getByRole('link', { name: /forgot password/i });
  }

  // Password field and visibility toggle
  private get passwordInput() {
    // Prefer formcontrolname, fallback to accessible label
    return this.page.locator('[formcontrolname="password"]').first()
      .or(this.page.getByLabel('Password', { exact: true }));
  }

  private get passwordToggleButton() {
    // Uses accessible name added for the eye icon toggle
    return this.page.getByRole('button', { name: /toggle password visibility/i });
  }

  /**
   * Navigate to the login page
   * @param {string} url - The URL of the login page (default: 'https://smarttos-qa.cnbtek.com/login')
   * @returns {Promise<void>}
   */
  async navigate(url: string = 'https://smarttos-qa.cnbtek.com/login'): Promise<void> {
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
    await this.verifyPageLoaded();
  }

  /**
   * Log in with the provided credentials
   * @param username - The username to log in with
   * @param password - The password to log in with
   * @returns Promise that resolves when login is complete
   */
  async login(username: string, password: string): Promise<void> {
    await this.fillInput('Username', username, { fieldId: 'username' });
    await this.fillInput('Password', password, { fieldId: 'password' });
    await this.clickLogin();
    await this.handlePostLoginDialog();
    await this.verifySuccessfulLogin();
  }

  /**
   * Toggle the password visibility using the eye icon button
   */
  async togglePasswordVisibility(): Promise<void> {
    // Ensure input is in view and focused so the toggle is rendered/enabled
    await this.passwordInput.scrollIntoViewIfNeeded();
    await this.passwordInput.click();
    await expect(this.passwordToggleButton).toBeVisible();
    await this.passwordToggleButton.click();
  }

  /**
   * Get the current type attribute of the password input ("password" or "text")
   */
  async getPasswordInputType(): Promise<string> {
    const type = await this.passwordInput.getAttribute('type');
    return type ?? '';
  }

  /**
   * Assert the password input has the expected type with auto-wait
   */
  async expectPasswordInputType(expected: 'password' | 'text'): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('type', expected);
  }

  /**
   * Ensure the password toggle is visible (useful for headed mode)
   */
  async ensurePasswordToggleVisible(): Promise<void> {
    await this.passwordInput.scrollIntoViewIfNeeded();
    await this.passwordInput.click();
    await expect(this.passwordToggleButton).toBeVisible();
  }


  /**
   * Click the login button
   * @returns Promise that resolves when login button is clicked
   */
  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }

 /**
 * Handle any post-login confirmation dialogs
 * @private
 * @returns Promise that resolves when any post-login dialogs are handled
 */
private async handlePostLoginDialog(): Promise<void> {
  await this.handleConfirmationDialog({
    timeout: 3000,
    buttonText: /confirm/i
  });
}

  /**
   * Verify that the login was successful by checking for dashboard URL and user dropdown
   * @private
   * @returns Promise that resolves when successful login is verified
   */
  private async verifySuccessfulLogin(): Promise<void> {
    // Wait for the dashboard URL
    await this.page.waitForURL('**/admin/manage-users');
    await this.page.waitForLoadState('networkidle');
    
    // Verify user dropdown is visible (indicates successful login)
    await expect(this.userDropdown).toBeVisible();
  }

  /**
   * Verify that the login page is loaded
   * @returns Promise that resolves when login page is verified as loaded
   */
  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(/SmartTOS \| Globicon Terminals/i);
    await expect(this.signInHeading).toBeVisible();
    await expect(this.page.getByLabel('Username', { exact: true })).toBeVisible();
    await expect(this.page.getByLabel('Password', { exact: true })).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  /**
   * Check if the user is logged in by verifying the dashboard URL
   * @returns Promise that resolves to boolean indicating if user is logged in
   */
  async isLoggedIn(): Promise<boolean> {
    return this.page.url().includes('/manage-users');
  }

  /**
   * Logout from the application
   * @returns Promise that resolves when logout is complete
   */
  async logout(): Promise<void> {
    // Click the user dropdown
    await this.userDropdown.click();
    
    // Wait for the dropdown menu to be visible and click logout
    // Wait for the dropdown menu to be visible and click logout
    const logoutOption = this.page
      .locator('.ant-dropdown-menu-item')
      .filter({ hasText: /logout/i })
      .first();
    
    await logoutOption.waitFor({ state: 'visible' });
    await logoutOption.click();
    
    // Wait for the login page to load
    await this.page.waitForURL('**/login');
    await this.page.waitForLoadState('networkidle');
  }
}