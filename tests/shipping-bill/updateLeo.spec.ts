import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { UpdateLeoPage } from '../pages/updateLeo.page';
import { validUsers } from '../testdata/login.testdata';
import { getUpdateLeoData } from '../testdata/updateLeo.testdata';

/**
 * Docs > Shipping Bill > Update LEO
 * Creates/updates LEO number and date for a Shipping Bill.
 */
test.describe('Docs > Shipping Bill > Update LEO', () => {
  let loginPage: LoginPage;
  let updateLeoPage: UpdateLeoPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    updateLeoPage = new UpdateLeoPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    await updateLeoPage.navigateToShippingBill();
  });

  test('should update LEO against Shipping Bill', async () => {
    const data = getUpdateLeoData();

    await test.step('Run Update LEO flow', async () => {
      await updateLeoPage.updateLeo(data);
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
