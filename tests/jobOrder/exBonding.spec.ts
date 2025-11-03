import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { BondJobOrderPage } from '../pages/bondJobOrder.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultExBondingData } from '../testdata/exBonding.testdata';

test.describe('Export Job Orders', () => {
  let loginPage: LoginPage;
  let bondJoPage: BondJobOrderPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    bondJoPage = new BondJobOrderPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should create Export Job Order - Bond', async () => {
    await test.step('Navigate to Export Job Orders', async () => {
      // Navigate to Operations > Job Orders > Bond
      await bondJoPage.navigateToBondJobOrders();

      // Start Ex Bonding flow
      await bondJoPage.startExBondingJobOrder();

      // Fill Ex Bonding details (expected date and select EXBOE for given BOE number)
      await bondJoPage.fillExBondingDetails({
        expectedDateDay: defaultExBondingData.expectedDateDay,
        boeNo: defaultExBondingData.boeNo,
      });
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
