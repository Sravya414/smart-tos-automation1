/**
 * Container Gate-In Test Suite
 * 
 * @file Tests for Container Gate-In functionality in Operations
 * @module tests/operations/containerGateIn.spec.ts
 * @author SmartTOS QA Team
 * @version 1.0.0
 * @lastModified 2025-08-08
 * @testId 2
 * 
 * @description
 * This test suite verifies the end-to-end flow of the Container Gate-In process,
 * including container registration, item filing, and invoice creation.
 * 
 * Test Coverage:
 * - Navigation to Container Gate-In section
 * - Container details submission
 * - Item filing for the container
 * - Invoice creation and verification
 * - Integration with Job Order system
 * 
 * Dependencies:
 * - @playwright/test
 * - Various page objects and test data modules
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { loginUrl, validUsers } from '../testdata/login.testdata';
import { sampleTrailerData, getContainerWithRandomNumber, ContainerDetails, expectedChargesData, expectedChargesTableHeaders } from '../testdata/container.testdata';
import { ItemFilingPage } from '../pages/itemFiling.page';
import { generateContainerGateInTestData } from '../testdata/itemFiling.testdata';
import { InvoicePage } from '../pages/invoice.page';
import { getInvoiceTestData } from '../testdata/invoice.testdata';
import { JobOrderPage } from '../pages/jobOrder.page';
import { getImportTestData } from '../testdata/import.testdata';
import { ContainerPage } from '../pages/container.page';

// Test tags
const TEST_TAGS = {
  SMOKE: '@smoke',
  REGRESSION: '@regression',
  E2E: '@e2e'
} as const;

/**
 * Test suite for Container Gate-In
 * @group Operations
 * @group GateIn
 */
test.describe('Container Gate-In', () => {
  let loginPage: LoginPage;
  let containerPage: ContainerPage;
  let itemFilingPage: ItemFilingPage;
  let invoicePage: InvoicePage;
  let jobOrderPage: JobOrderPage;
  let testContainerData: ContainerDetails;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    containerPage = new ContainerPage(page);
    itemFilingPage = new ItemFilingPage(page);
    invoicePage = new InvoicePage(page);
    jobOrderPage = new JobOrderPage(page);

    // Generate test container data
    testContainerData = getContainerWithRandomNumber();

    // Login before each test
    await page.goto(loginUrl);
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
  });

  test('Should verify the tarriff rules applied', async ({ page }) => {
    // Generate test data
    const itemFilingTestData = generateContainerGateInTestData(testContainerData.containerNumber);

    await test.step('Create invoice', async () => {
      const igmItemNumber = '1142014/415710/566206';
      // const igmItemNumber ="IGM796359"
      const invoiceTestData = getInvoiceTestData({
        docNumber: igmItemNumber,
        docType: 'IGM Item Number',
        customer: 'COSCO SHIPPING'
      });
      await invoicePage.initiateInvoice(invoiceTestData);
      await invoicePage.verifyChargesTable(expectedChargesTableHeaders, expectedChargesData);
    });
  });


  test.afterEach(async () => {
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
