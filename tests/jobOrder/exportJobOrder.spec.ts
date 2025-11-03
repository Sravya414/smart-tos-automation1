import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ExportJobOrderPage } from '../pages/exportJobOrder.page';
import { validUsers } from '../testdata/login.testdata';
import { exportJobOrderData, exportJobOrderStuffingData } from '../testdata/exportJobOrder.testdata';

test.describe('Export Job Orders', () => {
  let loginPage: LoginPage;
  let exportJobOrderPage: ExportJobOrderPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    exportJobOrderPage = new ExportJobOrderPage(page);

    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('Create Export Job Order - Stuffing', async () => {
    const d = exportJobOrderStuffingData;

    await test.step('Navigate to Export Job Orders', async () => {
      await exportJobOrderPage.navigateToExportJobOrders();
    });

    await test.step('Start new Job Order', async () => {
      await exportJobOrderPage.startNewJobOrder();
    });

    await test.step('Select Job Type: Stuffing', async () => {
      await exportJobOrderPage.selectJobType(d.jobType);
    });

    await test.step('Set Expiry Date', async () => {
      await exportJobOrderPage.setExpiryDate(d.expiryDay);
    });

    await test.step('Select Account Holder', async () => {
      await exportJobOrderPage.selectAccountHolder(d.accountHolder);
    });

    await test.step('Add Shipping Bill', async () => {
      await exportJobOrderPage.addShippingBill(d.shippingBillNo);
    });

    await test.step('Add Container', async () => {
      await exportJobOrderPage.addContainer(d.containerNo);
    });
    
    await test.step('Add Services', async () => {
      await exportJobOrderPage.addServices();
    });

    await test.step('Configure Destuff Delivery and Save', async () => {
      await exportJobOrderPage.configureDestuffDeliveryForContainer({
        containerMatch: d.containerNo,
        vendorText: d.vendorText,
        equipmentText: d.equipmentText,
      });
    });
    await test.step('Save Job Order', async () => {
      await exportJobOrderPage.saveJobOrder();
    });
  });

  test('Create Export Job Order - Carting', async () => {
    await test.step('Navigate to Export Job Orders', async () => {
      await exportJobOrderPage.navigateToExportJobOrders();
    });

    await test.step('Start new Job Order', async () => {
      await exportJobOrderPage.startNewJobOrder();
    });

    await test.step(`Select Job Type: ${exportJobOrderData.jobType}`, async () => {
      await exportJobOrderPage.selectJobType(exportJobOrderData.jobType);
    });

    await test.step(`Select Warehouse: ${exportJobOrderData.warehouseName}`, async () => {
      await exportJobOrderPage.selectWarehouse(exportJobOrderData.warehouseName);
    });

    await test.step('Open Shipping Bill Selection', async () => {
      await exportJobOrderPage.openShippingBillSelection();
    });

    await test.step(`Add Shipping Bill: ${exportJobOrderData.shippingBillNo}`, async () => {
      await exportJobOrderPage.addShippingBill(exportJobOrderData.shippingBillNo);
    });

    await test.step('Fill Truck and JO details', async () => {
      await exportJobOrderPage.fillTruckAndJobDetails(
        exportJobOrderData.truckNo,
        exportJobOrderData.nop,
        exportJobOrderData.grossWeight
      );
    });

    await test.step('Add Services', async () => {
      await exportJobOrderPage.addServices();
    });

    await test.step('Configure and Save Service', async () => {
      await exportJobOrderPage.configureService({
        serviceName: exportJobOrderData.serviceName,
        vendorName: exportJobOrderData.vendorName,
        equipment: exportJobOrderData.equipment,
        cargoDisplay: exportJobOrderData.cargoDisplay,
      });
    });

    await test.step('Save Job Order', async () => {
      await exportJobOrderPage.saveJobOrder();
    });
  });

  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
