import { test, expect } from '@playwright/test';
import { ItemFilingPage } from '../pages/itemFiling.page';
import { sampleItemFilingData, generateContainerGateInTestData } from '../testdata/itemFiling.testdata';

test.describe('Item Filing', () => {
  let itemFilingPage: ItemFilingPage;
  let testData: typeof sampleItemFilingData;

  test.beforeEach(async ({ page }) => {
    itemFilingPage = new ItemFilingPage(page);
    await itemFilingPage.navigateToItemFiling();
    await itemFilingPage.startNewItem();
    testData = JSON.parse(JSON.stringify(sampleItemFilingData));
  });

  test('should fill and submit item filing form successfully', async ({ page }) => {
    // Fill IGM Details
    await test.step('Fill IGM Details', async () => {
      await itemFilingPage.fillIgmDetails(testData.igmDetails);
    });
    // Fill Account Holder Details
    await test.step('Fill Account Holder Details', async () => {
      await itemFilingPage.fillAccountHolderDetails(testData.accountHolderDetails);
    });

    // Fill Item Details
    await test.step('Fill Item Details', async () => {
      await itemFilingPage.fillItemDetails(testData.itemDetails);
    });

    // Add and fill container details
    await test.step('Add and fill container details', async () => {
      const containerData = testData.containerData[0];
      await itemFilingPage.searchContainer(containerData.containerNumber);
      
      // Verify container was added
      await expect(page.getByRole('cell', { name: containerData.containerNumber })).toBeVisible();
    });
    // Save the form
    await test.step('Save the form', async () => {
      await itemFilingPage.saveItem();
      
      // Verify success message or navigation
      await expect(page.getByText(/saved successfully/i).first()).toBeVisible({
        timeout: 10000,
      });
    });
  });

  test('should handle multiple containers', async ({ page }) => {
    // Generate test data with multiple containers
    const multiContainerData = generateContainerGateInTestData('TEST1234567');
    multiContainerData.containerData.push({
      ...testData.containerData[0],
      containerNumber: 'TEST7654321',
      isHazardous: false
    });

    // Fill basic details
    await itemFilingPage.fillIgmDetails(multiContainerData.igmDetails);
    await itemFilingPage.fillAccountHolderDetails(multiContainerData.accountHolderDetails);
    await itemFilingPage.fillItemDetails(multiContainerData.itemDetails);

    // Add multiple containers
    for (const container of multiContainerData.containerData) {
      await itemFilingPage.searchContainer(container.containerNumber);
      await expect(page.getByRole('cell', { name: container.containerNumber })).toBeVisible();
    }

    // Verify all containers are added
    for (const container of multiContainerData.containerData) {
      await expect(page.getByRole('cell', { name: container.containerNumber })).toBeVisible();
    }

    // Save the form
    await itemFilingPage.saveItem();
    await expect(page.getByText(/saved successfully/i).first()).toBeVisible({
      timeout: 10000,
    });
  });

  test('should validate required fields', async ({ page }) => {
    // Try to save without filling required fields
    await itemFilingPage.saveItem();
    
    // Verify validation messages
    await expect(page.getByText(/IGM No is required/i).first()).toBeVisible();
    await expect(page.getByText(/Item No is required/i).first()).toBeVisible();
    await expect(page.getByText(/Sub Item No is required/i).first()).toBeVisible();
    await expect(page.getByText(/Vessel is required/i).first()).toBeVisible();
  });
});
