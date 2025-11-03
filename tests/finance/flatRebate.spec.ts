/**
 * Flat Rebate Test Suite
 * 
 * @file Tests for Flat Rebate functionality in Finance module
 * @module tests/finance/flatRebate.spec.ts
 * @author SmartTOS QA Team
 * @version 1.0.0
 * @lastModified 2025-08-16
 * @testId 3
 * 
 * @description
 * This test suite verifies the end-to-end flow of the Flat Rebate creation process,
 * including form validation, submission, and success verification.
 * 
 * Test Coverage:
 * - Navigation to Rebate section
 * - Flat Rebate form validation
 * - Successful rebate creation
 * - Error handling and validation messages
 * 
 * Test Tags:
 * - @smoke: Basic functionality tests
 * - @regression: Comprehensive test coverage
 * - @e2e: End-to-end workflow
 * 
 * Dependencies:
 * - @playwright/test
 * - RebatePage page object
 * - rebate.testdata test data
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { loginUrl, validUsers } from '../testdata/login.testdata';
import { generateFlatRebateData, flatRebateTestScenarios } from '../testdata/rebate.testdata';
import { RebatePage } from '../pages/rebate.page';

// Test tags
const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  E2E: '@e2e'
} as const;

/**
 * Test suite for Flat Rebate functionality
 * @group Finance
 * @group Rebate
 */
test.describe('Flat Rebate', () => {
  let loginPage: LoginPage;
  let rebatePage: RebatePage;
  
  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    rebatePage = new RebatePage(page);
    
    // Login before each test
    await page.goto(loginUrl);
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });
  
  test('should create a new flat rebate with valid data', { tag: [TEST_TAGS.E2E] }, async ({ page }) => {
    // Generate test data
    const testData = generateFlatRebateData();
    
    await test.step('Navigate to rebate section and start new flat rebate', async () => {
      await rebatePage.navigateToRebate();
      await rebatePage.startNewFlatRebate();
    });
    
    await test.step('Fill and submit the flat rebate form', async () => {
      await rebatePage.fillFlatRebateForm(testData);
      await rebatePage.submitRebateForm();
    });
    
    await test.step('Verify rebate was created successfully', async () => {
      await rebatePage.verifyRebateInGrid(testData.charge.name);
    });
  });
  
  test('should validate required fields in flat rebate form', { tag: TEST_TAGS.REGRESSION }, async ({ page }) => {
    await test.step('Navigate to rebate section and start new flat rebate', async () => {
      await rebatePage.navigateToRebate();
      await rebatePage.startNewFlatRebate();
    });
    
    await test.step('Try to submit form without filling required fields', async () => {
      await rebatePage.submitRebateForm();
    });
    
    await test.step('Verify validation errors for required fields', async () => {
      await rebatePage.verifyRequiredFields();
    });
  });
  
  test('should create high value flat rebate', { tag: TEST_TAGS.REGRESSION }, async ({ page }) => {
    const highValueRebate = flatRebateTestScenarios.highValue;
    
    await test.step('Navigate to rebate section and start new flat rebate', async () => {
      await rebatePage.navigateToRebate();
      await rebatePage.startNewFlatRebate();
    });
    
    await test.step('Fill and submit high value flat rebate', async () => {
      await rebatePage.fillFlatRebateForm(highValueRebate);
      await rebatePage.submitRebateForm();
    });
    
    await test.step('Verify high value rebate was created', async () => {
      await rebatePage.verifyRebateCreated();
    });
  });
  
  test('should create long term flat rebate', { tag: TEST_TAGS.REGRESSION }, async ({ page }) => {
    const longTermRebate = flatRebateTestScenarios.longTerm;
    
    await test.step('Navigate to rebate section and start new flat rebate', async () => {
      await rebatePage.navigateToRebate();
      await rebatePage.startNewFlatRebate();
    });
    
    await test.step('Fill and submit long term flat rebate', async () => {
      await rebatePage.fillFlatRebateForm(longTermRebate);
      await rebatePage.submitRebateForm();
    });
    
    await test.step('Verify long term rebate was created', async () => {
      await rebatePage.verifyRebateCreated();
    });
  });
  
  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
