/**
 * Container Management Test Suite
 * 
 * @file Tests for container management functionality
 * @module tests/container/container.spec
 * 
 * @description
 * This test suite verifies the container management functionality including:
 * - Creating new containers
 * - Viewing container details
 * - Updating container information
 * - Managing container status
 * 
 * Test Dependencies:
 * - LoginPage: Handles authentication
 * - ContainerPage: Encapsulates all container page interactions
 * 
 * @see {@link ../../pages/login.page.ts}
 * @see {@link ../../pages/container.page.ts}
 * @see {@link ../../testdata/login.testdata.ts}
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ContainerPage } from '../pages/container.page';
import { sampleContainerData, containerUpdateData, requiredContainerFields } from '../testdata/container.testdata';
import { validUsers, loginUrl } from '../testdata/login.testdata';

// Test tags
const TEST_TAGS = {
  /** Basic functionality tests that should pass in all environments */
  SMOKE: '@smoke',
  
  /** In-depth tests for specific features and edge cases */
  REGRESSION: '@regression',
  
  /** End-to-end tests that verify complete user flows */
  E2E: '@e2e'
} as const;

/**
 * Test suite for Container Management functionality
 * @group Container
 */
test.describe('Container Management', () => {
  let loginPage: LoginPage;
  let containerPage: ContainerPage;
  let testData: typeof sampleContainerData;

  /**
   * Setup before each test case
   */
  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    containerPage = new ContainerPage(page);
    
    // Create a fresh copy of test data for each test
    testData = JSON.parse(JSON.stringify(sampleContainerData));
    
    // Navigate and login using centralized login function
    await loginPage.navigate(loginUrl);
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    
    // Navigate to container edit page
    await containerPage.navigateTo('CONT-TOS-MDSH1OIF-NEG9UYQJHQ');
  });

  // Test case: Verify container details are displayed correctly
  test('should display container details correctly', async ({ page }) => {
    await test.step('Verify container details are loaded', async () => {
      const containerData = await containerPage.getContainerData();
      
      // Verify key container details
      expect(containerData.containerNumber).toBeTruthy();
      expect(containerData.shippingLine).toBeTruthy();
      expect(containerData.size).toBeTruthy();
      expect(containerData.type).toBeTruthy();
      expect(containerData.vessel).toBeTruthy();
      
      // Take a screenshot for visual verification
      await page.screenshot({ path: 'container-details.png' });
    });
  });

  // Test case: Update container details
  test('should update container details successfully', async ({ page }) => {
    await test.step('Update container details', async () => {
      // Get current data
      const originalData = await containerPage.getContainerData();
      
      // Update container details
      await containerPage.fillContainerDetails(containerUpdateData);
      await containerPage.save();
      
      // Verify success message
      await expect(page.getByText('Container updated successfully')).toBeVisible();
      
      // Navigate back to verify changes
      await containerPage.navigateTo('CONT-TOS-MDSH1OIF-NEG9UYQJHQ');
      
      // Verify updated fields
      const updatedData = await containerPage.getContainerData();
      
      // Check that the updated fields match our test data
      for (const [key, value] of Object.entries(containerUpdateData)) {
        // Skip non-serializable fields
        if (typeof value === 'function' || key === 'notes') continue;
        
        // Handle special cases
        if (key === 'hazardous' && !value) {
          // If hazardous was set to false, the IMDG Class and UN No should be cleared
          expect(updatedData.imdgClass).toBeFalsy();
          expect(updatedData.unNo).toBeFalsy();
        } else if (key in updatedData) {
          // For other fields, verify the value matches
          expect(updatedData[key as keyof typeof updatedData]).toEqual(value);
        }
      }
      
      // Restore original data
      await containerPage.fillContainerDetails(originalData);
      await containerPage.save();
    });
  });

  // Test case: Verify required field validation
  test('should validate required fields', async ({ page }) => {
    await test.step('Verify validation for required fields', async () => {
      await containerPage.verifyRequiredFields();
    });
  });

  // Test case: Toggle hazardous materials fields
  test('should show/hide hazardous materials fields when toggled', async ({ page }) => {
    await test.step('Toggle hazardous materials and verify fields', async () => {
      // Enable hazardous
      await containerPage.fillContainerDetails({ hazardous: true });
      await expect(containerPage['imdgClass']).toBeVisible();
      await expect(containerPage['unNo']).toBeVisible();
      
      // Disable hazardous
      await containerPage.fillContainerDetails({ hazardous: false });
      await expect(containerPage['imdgClass']).not.toBeVisible();
      await expect(containerPage['unNo']).not.toBeVisible();
    });
  });

  // Test case: Cancel edit and verify no changes are saved
  test('should discard changes when cancel is clicked', async ({ page }) => {
    await test.step('Verify cancel discards changes', async () => {
      // Get original data
      const originalData = await containerPage.getContainerData();
      
      // Make changes
      await containerPage.fillContainerDetails({
        cargoWeight: originalData.cargoWeight + 100,
        nop: (originalData.nop || 0) + 1,
        condition: originalData.condition === 'Sound' ? 'Damaged' : 'Sound'
      });
      
      // Click cancel
      await containerPage.cancel();
      
      // Navigate back and verify no changes were saved
      await containerPage.navigateTo('CONT-TOS-MDSH1OIF-NEG9UYQJHQ');
      const currentData = await containerPage.getContainerData();
      
      // Verify data matches original
      expect(currentData.cargoWeight).toBe(originalData.cargoWeight);
      expect(currentData.nop).toBe(originalData.nop);
      expect(currentData.condition).toBe(originalData.condition);
    });
  });

  // Test case: Verify numeric field validation
  test('should validate numeric fields', async ({ page }) => {
    await test.step('Verify numeric field validation', async () => {
      // Test with non-numeric values
      await containerPage.fillContainerDetails({
        tareWeight: 'abc' as any,
        cargoWeight: 'xyz' as any,
        nop: '123abc' as any
      });
      
      // Try to save
      await containerPage.save();
      
      // Verify error messages
      await expect(page.getByText('Tare weight must be a number')).toBeVisible();
      await expect(page.getByText('Cargo weight must be a number')).toBeVisible();
      await expect(page.getByText('Number of packages must be a number')).toBeVisible();
      
      // Test with negative numbers
      await containerPage.fillContainerDetails({
        tareWeight: -100,
        cargoWeight: -200,
        nop: -5
      });
      
      // Try to save
      await containerPage.save();
      
      // Verify error messages
      await expect(page.getByText('Tare weight must be positive')).toBeVisible();
      await expect(page.getByText('Cargo weight must be positive')).toBeVisible();
      await expect(page.getByText('Number of packages must be positive')).toBeVisible();
    });
  });

  // Test case: Verify field length validations
  test('should validate field lengths', async ({ page }) => {
    await test.step('Verify field length validations', async () => {
      // Test with values exceeding max length
      const longString = 'A'.repeat(256);
      await containerPage.fillContainerDetails({
        containerNumber: longString,
        shippingLine: longString,
        isoCode: longString,
        lineSealNo: longString
      });
      
      // Try to save
      await containerPage.save();
      
      // Verify error messages
      await expect(page.getByText('Container number cannot exceed 50 characters')).toBeVisible();
      await expect(page.getByText('Shipping line cannot exceed 100 characters')).toBeVisible();
      await expect(page.getByText('ISO code cannot exceed 10 characters')).toBeVisible();
      await expect(page.getByText('Line seal number cannot exceed 50 characters')).toBeVisible();
    });
  });

  test.afterEach(async () => {
    // Logout after each test
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
