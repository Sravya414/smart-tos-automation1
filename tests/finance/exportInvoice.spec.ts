import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InvoicePage } from '../pages/invoice.page';
import { validUsers } from '../testdata/login.testdata';
import { getExportInvoiceTestData, getExportInvoiceBoeTestData } from '../testdata/exportInvoice.testdata';
import { exportExpectedCharges, exportBoeExpectedCharges } from '../testdata/exportChargesExpected.testdata';

/**
 * Export Invoice flow
 * This spec creates an invoice for Export cycle using a Shipping Bill Number
 * and verifies the charges table renders with expected structure.
 */
 test.describe('Finance > Export Invoice', () => {
  let loginPage: LoginPage;
  let invoicePage: InvoicePage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    invoicePage = new InvoicePage(page);

    await page.goto('/login');
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);

    await invoicePage.navigateToInvoicePage();
  });

  test('should create export invoice from Shipping Bill Number', async () => {
    const data = getExportInvoiceTestData();
    await invoicePage.createInvoice(data, exportExpectedCharges);
  });

  test('should create export invoice from BOE Number', async () => {
    const boeData = getExportInvoiceBoeTestData();
    await invoicePage.createInvoice(boeData, exportBoeExpectedCharges);
  });
});
