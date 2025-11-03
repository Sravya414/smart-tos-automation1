import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { TallyPage } from '../pages/tally.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultInBondTallyData } from '../testdata/tally.testdata';

/**
 * Tally > Import > In-Bond (Stuffing) — run steps up to setting Activity End Time
 */
test.describe('Operations > Tally > Import > In-Bond (Stuffing)', () => {
  let loginPage: LoginPage;
  let tallyPage: TallyPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    tallyPage = new TallyPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should add Tally (In-Bond Stuffing) until time label is set', async () => {
    await test.step('Navigate to Tally > Import', async () => {
      await tallyPage.navigateToTally();
    });

    await test.step('Add Tally (In-Bond Stuffing) until Activity End Time set', async () => {
      await tallyPage.addInBondTally({
        shippingBillNo: defaultInBondTallyData.shippingBillNo,
        containerNo: defaultInBondTallyData.containerNo,
      });
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
