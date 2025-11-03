/**
 * Export Shipping Bill - Customer Information Test
 *
 * @file E2E spec to automate filling the Shipping Bill customer information
 * @module tests/export/shippingBill.spec
 */

import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ShippingBillPage } from '../pages/shippingBill.page';
import { validUsers } from '../testdata/login.testdata';
import { sampleCustomerInfo, sampleVesselInfo, sampleCargoInfo } from '../testdata/shippingBill.testdata';

// Suite
test.describe('Export - Shipping Bill', () => {
  let loginPage: LoginPage;
  let shippingBillPage: ShippingBillPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    shippingBillPage = new ShippingBillPage(page);

    // Navigate to login and auth
    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should fill Information for a new Shipping Bill', async ({ page }) => {
    await test.step('Navigate to Shipping Bill', async () => {
      await shippingBillPage.navigateToShippingBill();
    });

    await test.step('Start a new Shipping Bill entry', async () => {
      await shippingBillPage.startNewShippingBill();
    });

    await test.step('Fill Customer Information', async () => {
      await shippingBillPage.fillCustomerInformation(sampleCustomerInfo);
    });

    await test.step('Fill Vessel Information', async () => {
      await shippingBillPage.fillVesselInformation(sampleVesselInfo);
    });

    await test.step('Fill Cargo Information', async () => {
      await shippingBillPage.fillCargoInformation(sampleCargoInfo);
    });

    await test.step('Save Shipping Bill', async () => {
      await shippingBillPage.saveShippingBill();
    });
  });

  test.afterEach(async () => {
    // Logout after each test
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
