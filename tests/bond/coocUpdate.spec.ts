import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { CoocUpdatePage } from '../pages/coocUpdate.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultCoocUpdateData } from '../testdata/coocUpdate.testdata';

// Docs > Bond > COOC Update - navigation and basic flow aligned with project POM and testdata
 test.describe('Docs > Bond > COOC Update', () => {
  test('should navigate to COOC Update, select document and add', async ({ page }) => {
    const login = new LoginPage(page);
    const cooc = new CoocUpdatePage(page);

    // Login using existing POM + testdata
    await login.navigate();
    await login.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate using POM helper
    await cooc.navigateToCoocUpdate();

    // Select Document using POM helper and testdata
    await cooc.selectDocument(defaultCoocUpdateData.documentNo);

    // Click Add
    await cooc.clickAdd();

    // Fill COOC details and update using POM helpers and testdata
    await cooc.fillCoocDetails({
      coocNo: defaultCoocUpdateData.coocNo,
      coocDateDay: defaultCoocUpdateData.coocDateDay,
    });
    await cooc.updateAndVerify();
  });
});
