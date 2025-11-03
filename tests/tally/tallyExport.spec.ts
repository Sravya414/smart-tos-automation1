import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { TallyPage } from '../pages/tally.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultTallyCartingData, defaultTallyStuffingData } from '../testdata/tally.testdata';

/**
 * Tally > Import flow
 * Navigates to Tally (Import) and performs Add Tally using test data.
 */
test.describe('Operations > Tally > Import', () => {
  let loginPage: LoginPage;
  let tallyPage: TallyPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    tallyPage = new TallyPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should add Tally for Carting Job Order', async () => {
    await test.step('Navigate to Tally', async () => {
      await tallyPage.navigateToTally();
    });

    await test.step('Add Tally (Carting)', async () => {
      await tallyPage.addTallyCarting(defaultTallyCartingData);
    });
  });

  test('should add Tally for Stuffing Job Order', async () => {
    await test.step('Navigate to Tally', async () => {
      await tallyPage.navigateToTally();
    });

    await test.step('Add Tally (Stuffing by Shipping Bill No)', async () => {
      await tallyPage.addTallyStuffing(defaultTallyStuffingData);
    });
  });



  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
