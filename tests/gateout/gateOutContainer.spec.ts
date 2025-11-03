import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { GateOutPage } from '../pages/gateOut.page';
import { validUsers, loginUrl } from '../testdata/login.testdata';
import { gateOutData } from '../testdata/gateOut.testdata';

/**
 * Gate Out - Container
 *
 * Aligns with POM standards used across the repo.
 * Steps covered (mapped from the provided script):
 * - Navigate to login URL
 * - Login with Username/Password
 * - Handle post-login confirm
 * - Navigate: Operations -> Gate Out -> Container
 */

test.describe('Gate Out - Container', () => {
  let loginPage: LoginPage;
  let gateOutPage: GateOutPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    gateOutPage = new GateOutPage(page);

    await test.step('Navigate to login', async () => {
      await loginPage.navigate(loginUrl);
    });

    await test.step('Login as admin user', async () => {
      const { username, password } = validUsers.admin;
      await loginPage.login(username, password);
    });
  });

  test('Navigate to Gate Out > Container and fill form', async ({ page }) => {
    await test.step('Navigate via sidebar to Gate Out > Container', async () => {
      await gateOutPage.navigateToGateOutContainer();
    });
    await test.step('Fill Gate Out Container form fields', async () => {
      await gateOutPage.fillGateOutContainerForm(gateOutData);
    });
  });
});
