/**
 * Export Bonding - Cycle Steps
 *
 * Step 1: Export Container Gate-In using POM and dedicated test data
 */
import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { ContainerPage } from '../pages/container.page';
import { BondPage } from '../pages/bondFiling.page';
import { SpaceCertificatePage } from '../pages/spaceCertificate.page';
import { ExBoeFilingPage } from '../pages/exBoeFiling.page';
import { CoocUpdatePage } from '../pages/coocUpdate.page';
import { BondJobOrderPage } from '../pages/bondJobOrder.page';
import { InvoicePage } from '../pages/invoice.page';
import { TallyPage } from '../pages/tally.page';
import { validUsers } from '../testdata/login.testdata';
import { exportBondingScenarios } from '../testdata/exportBondingScenarios.testdata';
import { exportBoeExpectedCharges } from '../testdata/exportChargesExpected.testdata';

// Suite - iterate over Export Bonding scenarios similar to exportFlowScenarios
test.describe('Export Bonding - Cycle', () => {
  for (const scenario of exportBondingScenarios) {
    test(`Export Bond Flow · Scenario ${scenario.id}: ${scenario.description} - Gate-In (Container), Bond Filing, Space Certificate, Bond Permission, In Bonding Job Order, Bonding Invoice, In-Bond Tally, EX-BOE Filing, COOC Update`, async ({
      page,
    }) => {
      const loginPage = new LoginPage(page);
      const containerPage = new ContainerPage(page);
      const bondPage = new BondPage(page);
      const spaceCertPage = new SpaceCertificatePage(page);
      const exBoePage = new ExBoeFilingPage(page);
      const coocPage = new CoocUpdatePage(page);
      const bondJoPage = new BondJobOrderPage(page);
      const invoicePage = new InvoicePage(page);
      const tallyPage = new TallyPage(page);

      // Login
      await loginPage.navigate();
      await loginPage.login(validUsers.admin.username, validUsers.admin.password);

      // Navigate to Gate In > Container
      await containerPage.navigateToGateIn();

      // Fill and submit Export Container Gate-In from scenario testdata
      const containerGateIn = scenario.containerGateIn;

      await containerPage.setCycle(containerGateIn.cycle);
      await containerPage.setGateInMode(containerGateIn.gateInMode);

      await containerPage.fillTrailerDetails({
        inspectionType: containerGateIn.inspectionType,
        trailerNo: containerGateIn.trailerNo,
        transporter: containerGateIn.transporter,
        trailerType: containerGateIn.trailerType,
        driverName: containerGateIn.driverName,
        driverLicense: containerGateIn.driverLicenseNo,
      });

      await containerPage.fillContainerNumber(containerGateIn.containerNo);

      await containerPage.fillContainerDetails({
        accountHolder: containerGateIn.accountHolder,
        shippingLine: containerGateIn.shippingLine,
        lineSealNo: containerGateIn.lineSeal,
        isoCode: containerGateIn.isoCode,
        tareWeight: containerGateIn.tareWeight,
        grossWeight: containerGateIn.grossWeight,
        fromLocation: containerGateIn.fromLocation,
        condition: containerGateIn.condition as any,
      } as any);

      await containerPage.submitGateInForm();

      // ===== Bond Filing steps =====
      const bondFiling = scenario.bondFiling;

      // Navigate to Bond Filing and add new item
      await bondPage.navigateToBondFiling();
      await bondPage.clickAddNewItem();

      // Fill IGM details
      await bondPage.fillIgmDetails(bondFiling.igmDetails);

      // Fill Account Holder Details
      await bondPage.fillAccountHolderDetails(bondFiling.accountHolderDetails);

      // Fill Item Details
      await bondPage.fillItemDetails(bondFiling.itemDetails);

      // Add container and allocate using the SAME container number used in Gate-In
      await bondPage.addContainerAndAllocate({
        ...bondFiling.containerDetails,
        containerNo: containerGateIn.containerNo,
      });

      // Save and verify
      await bondPage.saveAndVerifyItemAdded();

      // ===== Space Certificate =====
      const spaceCertificate = scenario.spaceCertificate;

      await spaceCertPage.navigateToSpaceCertificate();
      await spaceCertPage.fillSpaceCertificateDetails({
        boeNo: bondFiling.itemDetails.boeNo,
        expectedBondingDay: spaceCertificate.expectedBondingDay,
        deliveryType: spaceCertificate.deliveryType,
        remarks: spaceCertificate.remarks,
      });
      await spaceCertPage.createAndVerifyNocIssued();

      // ===== Update Permission =====
      {
        const bondPermission = scenario.bondPermission;

        await bondPage.navigateToBondFiling();
        await bondPage.updateBondPermission({
          boeNo: bondFiling.itemDetails.boeNo,
          permissionNo: bondPermission.permissionNo,
        });
      }
      
      // ===== In Bonding Job Order =====
      {
        // Navigate to Job Orders > Bond
        await bondJoPage.navigateToBondJobOrders();

        // Start In Bonding flow
        await bondJoPage.startInBondingJobOrder();

        // Fill BOE (use the one from Bond Filing) and Warehouse
        await bondJoPage.fillBoeAndWarehouse({
          boeNo: bondFiling.itemDetails.boeNo,
          warehouse: scenario.inBondingJobOrder.warehouse,
        });

        // Add services and cargo with full label constructed from boe + container number used at Gate-In
        const cargoDisplay = `${bondFiling.itemDetails.boeNo} (Container: ${containerGateIn.containerNo})`;
        await bondJoPage.addServicesForInBonding({
          servicePick: scenario.inBondingJobOrder.servicePick,
          vendor: scenario.inBondingJobOrder.vendor,
          equipment: scenario.inBondingJobOrder.equipment,
          boeNo: cargoDisplay,
        });

        // Save Job Order and verify
        await bondJoPage.saveJobOrderAndVerifyCreated();
      }

      // ===== Create Invoice from BOE Number =====
      {
        // Build invoice data from scenario with BOE number used above
        const boeInvoiceData = {
          ...scenario.invoice,
          docNumber: bondFiling.itemDetails.boeNo,
        };
        await invoicePage.navigateToInvoicePage();
        await invoicePage.createInvoice(boeInvoiceData, exportBoeExpectedCharges);
      }

      // ===== In-Bond Tally  =====
      {
        await tallyPage.navigateToTally();
        await tallyPage.addInBondTally({
          shippingBillNo: bondFiling.itemDetails.boeNo,
          containerNo: containerGateIn.containerNo,
        });
      }

      // ===== Ex-BOE Filing =====
      {
        await exBoePage.navigateToExBoeFiling();
        await exBoePage.startNewItem();
        // Select BOE from Bond Filing item details to keep consistency
        await exBoePage.selectBoe(bondFiling.itemDetails.boeNo);
        await exBoePage.fillDocumentDetails({
          exBoeNo: 'EX' + scenario.bondFiling.itemDetails.boeNo,
          exBoeDateDay: new Date().getDate().toString(),
        });
        await exBoePage.fillCargoDetails({
          nop: bondFiling.itemDetails.totalNop,
          cargoWeightMt: bondFiling.itemDetails.grossWeightMt,
          grossVolCbm: bondFiling.itemDetails.grossVolCbm,
          assessableValue: bondFiling.itemDetails.assessableValue,
          dutyValue: bondFiling.itemDetails.dutyValue,
        });
        await exBoePage.saveAndVerifyDocumentAdded();
      }

      // ===== COOC Update =====
      {
        // Use the generated BOE from Bond Filing to select the document
        await coocPage.navigateToCoocUpdate();
        await coocPage.selectDocument(bondFiling.itemDetails.boeNo);
        await coocPage.clickAdd();
        await coocPage.fillCoocDetails({
          coocNo: scenario.cooc.coocNo,
          coocDateDay: scenario.cooc.coocDateDay,
        });
        await coocPage.updateAndVerify();
      }
    });
  }
});
