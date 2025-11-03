import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ContainerPage } from '../pages/container.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultExportContainerGateInData } from '../testdata/exportContainerGateIn.testdata';

/**
 * Operations > Gate In > Container (Export)
 * Navigates to Container Gate-In, fills Export form and submits.
 */
test.describe('Operations > Gate In > Container (Export)', () => {
  let loginPage: LoginPage;
  let containerPage: ContainerPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    containerPage = new ContainerPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('should perform Export Container Gate-In', async () => {
    await test.step('Navigate to Gate In > Container', async () => {
      await containerPage.navigateToGateIn();
    });

    await test.step('Fill Export Container Gate-In form', async () => {
      const data = { ...defaultExportContainerGateInData };
      // Set cycle and gate-in mode using ContainerPage helpers
      await containerPage.setCycle(data.cycle);
      await containerPage.setGateInMode(data.gateInMode);

      // Fill trailer details using ContainerPage helper
      await containerPage.fillTrailerDetails({
        inspectionType: data.inspectionType,
        trailerNo: data.trailerNo,
        transporter: data.transporter,
        trailerType: data.trailerType,
        driverName: data.driverName,
        driverLicense: data.driverLicenseNo,
      });
      // Fill container number
      // Reason: On the Gate-In screen for export, "Container No" is a plain textbox.
      await containerPage.fillContainerNumber(data.containerNo);

      // Fill container details per script using ContainerPage helper
      await containerPage.fillContainerDetails({
        accountHolder: data.accountHolder,
        shippingLine: data.shippingLine,
        lineSealNo: data.lineSeal,
        isoCode: data.isoCode,
        tareWeight: data.tareWeight,
        grossWeight: data.grossWeight,
        fromLocation: data.fromLocation,
        condition: data.condition as any,
      } as any);

      // Submit and confirm Gate-In
      await containerPage.submitGateInForm();
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
