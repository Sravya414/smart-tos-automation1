import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ExBoeFilingPage } from '../pages/exBoeFiling.page';
import { defaultExBoeFilingData } from '../testdata/exBoeFiling.testdata';
import { validUsers } from '../testdata/login.testdata';

// Docs > Bond > Ex-BOE Filing - navigation smoke aligned with project POM and testdata
 test.describe('Docs > Bond > Ex-BOE Filing', () => {
  test('should navigate to Ex-BOE Filing and start a new item', async ({ page }) => {
    const login = new LoginPage(page);
    const exBoe = new ExBoeFilingPage(page);

    // Login using existing POM + testdata
    await login.navigate();
    await login.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate using POM helper
    await exBoe.navigateToExBoeFiling();

    // Start a new item
    await exBoe.startNewItem();

    // Select BOE using POM helper and testdata
    await exBoe.selectBoe(defaultExBoeFilingData.boeNo);

    // Fill Ex-BOE document details using POM helper and testdata
    await exBoe.fillDocumentDetails({
      exBoeNo: defaultExBoeFilingData.exBoeNo,
      exBoeDateDay: defaultExBoeFilingData.exBoeDateDay,
    });

    // Fill cargo details using POM helper and testdata
    await exBoe.fillCargoDetails({
      nop: defaultExBoeFilingData.nop,
      cargoWeightMt: defaultExBoeFilingData.cargoWeightMt,
      grossVolCbm: defaultExBoeFilingData.grossVolCbm,
      assessableValue: defaultExBoeFilingData.assessableValue,
      dutyValue: defaultExBoeFilingData.dutyValue,
    });

    // Save and verify success
    await exBoe.saveAndVerifyDocumentAdded();
  });
});
