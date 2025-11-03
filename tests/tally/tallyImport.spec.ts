import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { TallyPage } from '../pages/tally.page';
import { validUsers, loginUrl } from '../testdata/login.testdata';
import { tallyImportData } from '../testdata/tallyImport.testdata';

/**
 * Tally > Import (Navigation)
 * Uses POM and project standards to log in and navigate to Tally via Operations menu.
 */

test.describe('Operations > Tally > Import (Navigation)', () => {
  let loginPage: LoginPage;
  let tallyPage: TallyPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    tallyPage = new TallyPage(page);

    await test.step('Navigate to login', async () => {
      await loginPage.navigate(loginUrl);
    });

    await test.step('Login with admin credentials', async () => {
      await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    });
  });

  test('Navigate to Tally (Import) and select JO/IGM', async () => {
    await test.step('Open Operations > Tally', async () => {
      await tallyPage.navigateToTally();
    });

    await test.step('Add Tally and fill JO/IGM item', async () => {
      await tallyPage.addTallySelectJoOrIgm(tallyImportData.containerNo);
    });

    await test.step('Complete Import Tally details (dates, numbers, condition, remarks)', async () => {
      await tallyPage.completeImportTallyDetails({
        ...tallyImportData.details,
      });
    });
  });
});
