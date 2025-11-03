import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ExportGateInPage } from '../pages/exportGateIn.page';
import { validUsers } from '../testdata/login.testdata';
import { exportGateInData } from '../testdata/exportGateIn.testdata';

test.describe('Export - Gate In (Truck)', () => {
  let loginPage: LoginPage;
  let gateInPage: ExportGateInPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    gateInPage = new ExportGateInPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should perform Export Gate In for Truck', async () => {
    await test.step('Navigate to Gate In > Truck', async () => {
      await gateInPage.navigateToGateInTruck();
    });

    await test.step('Fill Gate In form (Truck)', async () => {
      await gateInPage.fillGateInTruckForm(exportGateInData);
    });

    await test.step('Submit and Save Gate In', async () => {
      await gateInPage.submitAndSaveGateIn();
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
