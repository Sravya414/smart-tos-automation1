import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { BondJobOrderPage } from '../pages/bondJobOrder.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultInBondingJobOrderData } from '../testdata/inBondingJobOrder.testdata';

// In Bonding Job Order - minimal E2E step
 test.describe('Docs > Operations > Job Orders > Bond > In Bonding', () => {
  test('should create In Bonding Job Order for given BOE and Warehouse', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const bondJoPage = new BondJobOrderPage(page);

    // Login
    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate to Operations > Job Orders > Bond
    await bondJoPage.navigateToBondJobOrders();

    // Start In Bonding flow
    await bondJoPage.startInBondingJobOrder();

    // Fill BOE and Warehouse from testdata
    await bondJoPage.fillBoeAndWarehouse(defaultInBondingJobOrderData);

    // Add Services and configure vendor, equipment, and cargo
    await bondJoPage.addServicesForInBonding({
      servicePick: defaultInBondingJobOrderData.servicePick,
      vendor: defaultInBondingJobOrderData.vendor,
      equipment: defaultInBondingJobOrderData.equipment,
      boeNo: defaultInBondingJobOrderData.cargoDisplay,
    });

    await bondJoPage.saveJobOrderAndVerifyCreated();
  });
});
