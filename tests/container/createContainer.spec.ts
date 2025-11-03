/**
 * Create Container (Gate-In) Test Suite
 *
 * @file Tests for creating a new container via Gate-In operation
 * @module tests/operations/createContainer.spec
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ContainerPage } from '../pages/container.page';
import { loginUrl, validUsers } from '../testdata/login.testdata';
import { getPomContainerData, getPomTrailerData } from '../testdata/container.testdata';

// Tags for selective execution
const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression'
} as const;

/**
 * Test suite for creating containers using Gate-In
 * @group Operations
 * @group Container
 */
 test.describe('Container Creation - Gate In', () => {
  let loginPage: LoginPage;
  let containerPage: ContainerPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    containerPage = new ContainerPage(page);

    await page.goto(loginUrl);
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test(`should create a new container via Gate-In`, async ({ page }) => {
    // 1. Prepare data
    const containerData = getPomContainerData({
      // Override only what matters for gate-in creation if needed
      // e.g., hazardous: true, imdgClass: 'Class 9', unNo: '1993'
    });
    const trailerData = getPomTrailerData();

    // 2. Gate-In flow
    await test.step(`Navigate to Gate In and set mode`, async () => {
      await containerPage.navigateToGateIn();
      await containerPage.setGateInMode('IMPORT_LOADED_CONTAINER');
    });

    await test.step(`Fill trailer details`, async () => {
      await containerPage.fillTrailerDetails(trailerData);
    });

    await test.step(`Fill container details for ${containerData.containerNumber}`, async () => {
      await containerPage.fillContainerDetails(containerData);
    });

    await test.step(`Submit Gate-In form and confirm`, async () => {
      await containerPage.submitGateInForm();
      await page.waitForTimeout(3000);
    });

    await test.step(`Verify activity log for ${containerData.containerNumber}`, async () => {
      // Search/select the container in the activity/log widget
      const containerSearch = page.getByRole('searchbox', { name: /select container/i });

      if (await containerSearch.isVisible()) {
        await containerSearch.click();
        await containerSearch.fill(containerData.containerNumber);
        // Focus the grid by clicking the header, then click the exact container cell
        await page.getByRole('cell', { name: 'Container Number' }).click();
        await page.getByRole('cell', { name: containerData.containerNumber }).click();

        // Ensure the activity timeline renders before validating entries
        const timeline = page.locator('app-activity-log-timeline');
        await timeline.waitFor({ state: 'visible', timeout: 30000 });
        const timelineFirstDiv = timeline.locator('div').first();
        await timelineFirstDiv.waitFor({ state: 'visible', timeout: 30000 });
        await timeline.scrollIntoViewIfNeeded();
      }

      // Validate the activity stream shows this container number
      await expect(
        page.getByText(new RegExp(`containerNo\\s*:\\s*${containerData.containerNumber}`))
      ).toBeVisible({ timeout: 15000 });

      // If HOLD_PLACED entries exist, verify and expand a couple of them and check reasons
      const holdPlaced = page.getByText('HOLD_PLACED');
      const count = await holdPlaced.count();
      if (count > 0) {
        await holdPlaced.first().click();
        if (count > 1) {
          await holdPlaced.nth(1).click();
        }
        await expect(page.getByText(/Hold Reason\s*:\s*SCAN_REQUIRED/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Hold Reason\s*:\s*SEAL_MISMATCH/i)).toBeVisible({ timeout: 15000 });
      }

      // Close the Container Activity Log modal before navigating away
      const activityTitle = page.locator('div').filter({ hasText: /^Container Activity Log$/ }).first();
      if (await activityTitle.isVisible()) {
        // Focus header (some UIs require header focus before close)
        await activityTitle.click();
        await activityTitle.click();
        await page.getByText('Container Activity Log').click();
        // Click the close (cross) icon inside the modal header
        await page.locator('app-modal app-svg-icon').first().click();
        await expect(activityTitle).toBeHidden({ timeout: 15000 });
      }
    });

    await test.step(`Edit container ${containerData.containerNumber} and update details`, async () => {
      // Navigate: Inventory > Container
      await page
        .locator('app-sidebar-new-collapsed div')
        .filter({ hasText: 'Inventory' })
        .nth(3)
        .click();
      await page.getByRole('link', { name: 'Container' }).click();

      // Search by container number
      const searchBox = page.getByRole('textbox', { name: 'Search Container Number' });
      await searchBox.click();
      await searchBox.fill(containerData.containerNumber);
      await searchBox.press('Enter');

      // Select row
      await page.getByText(containerData.containerNumber, { exact: false }).click();

      // Open row menu and choose Edit
      await page.getByRole('grid').getByRole('button').click();
      await page.getByRole('menuitem', { name: 'Edit' }).click();

      // Wait for edit dialog/sheet to appear
      const tare = page.getByRole('spinbutton', { name: 'Tare Weight' });
      await tare.waitFor({ state: 'visible', timeout: 15000 });

      // Update Tare Weight to 2025
      await tare.click();
      await tare.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A');
      await tare.fill('2025');

      // If Secondary Customer is required, select ALFA SHIPPING
      const secondaryCustomer = page.getByRole('searchbox', { name: /Secondary Customer \*/i });
      if (await secondaryCustomer.isVisible()) {
        await secondaryCustomer.click();
        await secondaryCustomer.fill('ALFA');
        await page.getByText('ALFA SHIPPING', { exact: false }).click();
      }

      // Save
      await page.getByRole('button', { name: 'Update' }).click();
      await expect(page.getByText('Container has been updated')).toBeVisible({ timeout: 15000 });
    });

  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
