/**
 * Export Flow - Scenario-based E2E
 *
 * Scenario 1: Start with Shipping Bill filling using test data id '1'.
 */

import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ShippingBillPage } from '../pages/shippingBill.page';
import { ExportJobOrderPage } from '../pages/exportJobOrder.page';
import { ExportGateInPage } from '../pages/exportGateIn.page';
import { ContainerPage } from '../pages/container.page';
import { TallyPage } from '../pages/tally.page';
import { UpdateLeoPage } from '../pages/updateLeo.page';
import { InvoicePage } from '../pages/invoice.page';
import { validUsers } from '../testdata/login.testdata';
import { exportFlowScenarios } from '../testdata/exportFlowScenarios.testdata';
import { exportExpectedCharges } from '../testdata/exportChargesExpected.testdata';
import { getTodaysDay } from '../testdata/utils';
// Note: Job Order test data will be driven per scenario (see exportFlowScenarios.testdata)

// Suite
test.describe('Export Flow - Scenario 1', () => {
  let loginPage: LoginPage;
  let shippingBillPage: ShippingBillPage;
  let exportJobOrderPage: ExportJobOrderPage;
  let gateInPage: ExportGateInPage;
  let containerPage: ContainerPage;
  let tallyPage: TallyPage;
  let invoicePage: InvoicePage;
  let updateLeoPage: UpdateLeoPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    shippingBillPage = new ShippingBillPage(page);
    exportJobOrderPage = new ExportJobOrderPage(page);
    gateInPage = new ExportGateInPage(page);
    containerPage = new ContainerPage(page);
    tallyPage = new TallyPage(page);
    invoicePage = new InvoicePage(page);
    updateLeoPage = new UpdateLeoPage(page);

    // Login
    await loginPage.navigate();
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  // Parameterized tests for all export flow scenarios
  for (const scenario of exportFlowScenarios) {
    test(`Export Cycle · Scenario ${scenario.id}: ${scenario.description} - Shipping Bill, Carting JO, Truck Gate In, Invoice (Carting), Tally (Carting), Update LEO, Container Gate In (Export), Stuffing JO, Tally (Stuffing), Invoice (Stuffing)`, async () => {
      
      // ===== Shipping Bill steps =====
      await test.step('Navigate to Shipping Bill', async () => {
        await shippingBillPage.navigateToShippingBill();
      });

      await test.step('Start a new Shipping Bill entry', async () => {
        await shippingBillPage.startNewShippingBill();
      });

      await test.step('Fill Customer Information', async () => {
        await shippingBillPage.fillCustomerInformation(scenario.customerInfo);
      });

      await test.step('Fill Vessel Information', async () => {
        await shippingBillPage.fillVesselInformation(scenario.vesselInfo);
      });

      await test.step('Fill Cargo Information', async () => {
        await shippingBillPage.fillCargoInformation(scenario.cargoInfo);
      });

      await test.step('Save Shipping Bill', async () => {
        await shippingBillPage.saveShippingBill();
      });

      // ===== Export Job Order steps =====
      await test.step('Navigate to Export Job Orders', async () => {
        await exportJobOrderPage.navigateToExportJobOrders();
      });

      await test.step('Start New Job Order', async () => {
        await exportJobOrderPage.startNewJobOrder();
      });

      await test.step(`Select Job Type: ${scenario.jobOrder.jobType}`, async () => {
        await exportJobOrderPage.selectJobType(scenario.jobOrder.jobType);
      });

      await test.step(`Select Warehouse: ${scenario.jobOrder.warehouseName}`, async () => {
        await exportJobOrderPage.selectWarehouse(scenario.jobOrder.warehouseName);
      });

      await test.step('Open Shipping Bill Selection', async () => {
        await exportJobOrderPage.openShippingBillSelection();
      });

      await test.step(`Add Shipping Bill: ${scenario.customerInfo.shippingBillNo}`, async () => {
        await exportJobOrderPage.addShippingBill(scenario.customerInfo.shippingBillNo!);
      });

      await test.step('Fill Truck and JO details', async () => {
        await exportJobOrderPage.fillTruckAndJobDetails(
          scenario.jobOrder.truckNo,
          scenario.jobOrder.nop,
          scenario.jobOrder.grossWeight
        );
      });

      await test.step('Add Services', async () => {
        await exportJobOrderPage.addServices();
      });

      await test.step('Configure and Save Service', async () => {
        const cargoDisplay = `${scenario.customerInfo.shippingBillNo} (Truck: ${scenario.jobOrder.truckNo})`;
        await exportJobOrderPage.configureService({
          serviceName: scenario.jobOrder.serviceName,
          vendorName: scenario.jobOrder.vendorName,
          equipment: scenario.jobOrder.equipment,
          cargoDisplay,
        });
      });

      await test.step('Save Job Order', async () => {
        await exportJobOrderPage.saveJobOrder();
      });

      // ===== Gate In (Truck) steps =====
      await test.step('Navigate to Gate In > Truck', async () => {
        await gateInPage.navigateToGateInTruck();
      });

      await test.step('Fill Gate In form (Truck)', async () => {
        await gateInPage.fillGateInTruckForm({
          cycle: scenario.gateIn.cycle,
          gateInMode: scenario.gateIn.gateInMode,
          truckNo: scenario.jobOrder.truckNo,
          transporter: scenario.gateIn.transporter,
          truckType: scenario.gateIn.truckType,
          driverName: scenario.gateIn.driverName,
          driverLicenseNo: scenario.gateIn.driverLicenseNo,
          jobOrderNo: scenario.customerInfo.shippingBillNo!,
        });
      });

      await test.step('Submit and Save Gate In', async () => {
        await gateInPage.submitAndSaveGateIn();
      });

      // ===== Finance Invoice steps (Export) =====
      await test.step('Create Export Invoice from Shipping Bill', async () => {
        await invoicePage.navigateToInvoicePage();

        const data = {
          billingDate: getTodaysDay(),
          validityDay: getTodaysDay(),
          docType: 'Shipping Bill Number',
          docNumber: scenario.customerInfo.shippingBillNo!,
          customer: scenario.invoice?.customer,
          billingParty: scenario.invoice?.billingParty,
          address: scenario.invoice?.address,
          chargeGroup: scenario.invoice?.chargeGroup,
          paymentTerm: scenario.invoice?.paymentTerm,
        } as const;

        await invoicePage.createInvoice(data, exportExpectedCharges);
      });

      // ===== Tally steps =====
      await test.step('Navigate to Tally', async () => {
        await tallyPage.navigateToTally();
      });

      await test.step('Add Tally (Carting)', async () => {
        await tallyPage.addTallyCarting({
          jobOrderNo: scenario.customerInfo.shippingBillNo!,
          truckNo: scenario.jobOrder.truckNo,
          warehouseName: scenario.tally?.warehouseName ?? 'WARM HOUSE',
          area: scenario.tally?.area ?? '10',
        });
      });

      // ===== Update LEO =====
      await test.step('Update LEO for Shipping Bill', async () => {
        await updateLeoPage.navigateToShippingBill();
        await updateLeoPage.updateLeo({
          shippingBillNo: scenario.customerInfo.shippingBillNo!,
          leoNo: scenario.leo?.leoNo ?? '12',
        });
      });

      // ===== Export Container Gate-In =====
      const containerGateInData = scenario.containerGateIn!; // Required for this flow

      await test.step('Navigate to Gate In > Container', async () => {
        await containerPage.navigateToGateIn();
      });

      await test.step('Fill Export Container Gate-In form', async () => {
        await containerPage.setCycle(containerGateInData.cycle);
        await containerPage.setGateInMode(containerGateInData.gateInMode);

        await containerPage.fillTrailerDetails({
          inspectionType: containerGateInData.inspectionType,
          trailerNo: containerGateInData.trailerNo,
          transporter: containerGateInData.transporter,
          trailerType: containerGateInData.trailerType,
          driverName: containerGateInData.driverName,
          driverLicense: containerGateInData.driverLicenseNo,
        });

        // Container No is a plain textbox on export container gate-in
        await containerPage.fillContainerNumber(containerGateInData.containerNo);

        await containerPage.fillContainerDetails({
          accountHolder: containerGateInData.accountHolder,
          shippingLine: containerGateInData.shippingLine,
          lineSealNo: containerGateInData.lineSeal,
          isoCode: containerGateInData.isoCode,
          tareWeight: containerGateInData.tareWeight,
          grossWeight: containerGateInData.grossWeight,
          fromLocation: containerGateInData.fromLocation,
          condition: containerGateInData.condition as any,  
        } as any);

        await containerPage.submitGateInForm();
      });

      // ===== Job Order Stuffing after Container Gate-In =====
      await test.step('Navigate to Export Job Orders (Stuffing)', async () => {
        await exportJobOrderPage.navigateToExportJobOrders();
      });

      await test.step('Start new Job Order (Stuffing)', async () => {
        await exportJobOrderPage.startNewJobOrder();
        await exportJobOrderPage.selectJobType('Stuffing');
      });

      await test.step('Set Expiry Date and Account Holder', async () => {
        await exportJobOrderPage.setExpiryDate(scenario.stuffJO!.expiryDay);
        await exportJobOrderPage.selectAccountHolder(scenario.stuffJO!.accountHolder);
      });

      await test.step('Add Shipping Bill to JO (Stuffing)', async () => {
        await exportJobOrderPage.addShippingBill(scenario.customerInfo.shippingBillNo!);
      });

      await test.step('Add Container to JO using prefix', async () => {
        await exportJobOrderPage.addContainer(containerGateInData.containerNo);
      });

      await test.step('Add Services and configure Destuff Delivery', async () => {
        await exportJobOrderPage.addServices();
        await exportJobOrderPage.configureDestuffDeliveryForContainer({
          serviceName: scenario.stuffJO!.serviceName,
          containerMatch: containerGateInData.containerNo,
          vendorText: scenario.stuffJO!.vendorText,
          equipmentText: scenario.stuffJO!.equipmentText,
        });

        await test.step('Save Job Order', async () => {
          await exportJobOrderPage.saveJobOrder();
        });
      });

      // ===== Tally Stuffing steps =====
      await test.step('Navigate to Tally > (Stuffing)', async () => {
        await tallyPage.navigateToTally();
      });

      await test.step('Add Tally (Stuffing)', async () => {
        await tallyPage.addTallyStuffing({
          shippingBillNo: scenario.customerInfo.shippingBillNo!,
          containerNo: containerGateInData.containerNo,
          location: scenario.tallyStuffing!.location,
          lineSealNo: scenario.tallyStuffing!.lineSealNo,
          containerSealNo: scenario.tallyStuffing!.containerSealNo,
        });
      });

      // ===== Finance Invoice after Stuffing =====
      await test.step('Create Export Invoice after Stuffing', async () => {
        await invoicePage.navigateToInvoicePage();

        const inv = scenario.invoiceAfterStuffing!;
        const data = {
          billingDate: getTodaysDay(),
          validityDay: getTodaysDay(),
          docType: 'Shipping Bill Number',
          docNumber: scenario.customerInfo.shippingBillNo!,
          customer: inv.customer,
          billingParty: inv.billingParty,
          address: inv.address,
          chargeGroup: inv.chargeGroup,
          paymentTerm: inv.paymentTerm,
        } as const;

        await invoicePage.createInvoice(data, exportExpectedCharges);
      });
    });
  }

  test.afterEach(async () => {
    // Logout after each test
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
