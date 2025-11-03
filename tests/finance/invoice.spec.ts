import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InvoicePage } from '../pages/invoice.page';
import { getInvoiceTestData, igmDocNumberForErrorTest } from '../testdata/invoice.testdata';
import { expectedChargesTableHeaders, expectedChargesData } from '../testdata/container.testdata';
import { validUsers } from '../testdata/login.testdata';

/**
 * Test suite for Invoice functionality
 */
test.describe('Invoice Management', () => {
  let loginPage: LoginPage;
  let invoicePage: InvoicePage;
  
  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    invoicePage = new InvoicePage(page);
    
    // Navigate to login page and login
    await page.goto('/login');
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    
    // Navigate to Invoice page
    await invoicePage.navigateToInvoicePage();
  });

  test('should create a new invoice with valid data', async ({ page }) => {
    // Get test data
    const invoiceData = getInvoiceTestData();
    
    // Open new invoice form
    await invoicePage.startNewInvoice();

    // Fill in the invoice form
    await invoicePage.fillInvoiceForm(invoiceData);
    
    // Fetch charges
    await invoicePage.fetchCharges();
    
    // Add assertions here to verify successful invoice creation
    // For example:
    // await expect(page.getByText('Invoice created successfully')).toBeVisible();
  });

  test('should validate required fields', async ({ page }) => {
    await test.step('should require document number', async () => {
      await invoicePage.startNewInvoice();
      // Trigger validation by attempting to Save without required fields
      await invoicePage.clickSaveButton();
      
      // Verify validation error is shown (use resilient matcher)
      await expect(
        page.getByText(/document number.*required|please select document number/i)
      ).toBeVisible();
    });
    
    // Add more validation test cases as needed
  });
//passed
  test('should search and select existing document', async ({ page }) => {
    const testDocNumber = '2664';
    
    await invoicePage.startNewInvoice();
    await invoicePage.selectDocumentType('IGM Item Number');
    await invoicePage.searchAndSelectDocument(testDocNumber);
    
    // Verify document is selected
    await expect(page.getByText(`IGM${testDocNumber}`)).toBeVisible();
  });

  test('should verify charges table displays correctly', async ({ page }) => {
    await test.step('Create invoice and verify charges table', async () => {
      // Get test data
      const invoiceData = getInvoiceTestData();
      
      // Open new invoice form
      await invoicePage.startNewInvoice();

      // Fill in the invoice form
      await invoicePage.fillInvoiceForm(invoiceData);
      
      // Fetch charges
      await invoicePage.fetchCharges();
      
      // Show charges table
      await invoicePage.showChargesTable();
      
      // Verify the charges table using the new method
      await invoicePage.verifyChargesTable(expectedChargesTableHeaders, expectedChargesData);
    });
  });

  test('should show error when ad-hoc charge description is empty', async ({ page }) => {
    // Prepare base invoice with specific IGM doc number
    const invoiceData = getInvoiceTestData({
      docType: 'IGM Item Number',
      docNumber: igmDocNumberForErrorTest,
    });

    await invoicePage.startNewInvoice();
    await invoicePage.fillInvoiceForm(invoiceData);
    await invoicePage.fetchCharges();

    // Open Ad-hoc Charges drawer and add a charge
    await page.getByRole('button', { name: 'Ad-hoc Charges' }).click();
    await page.getByRole('tab', { name: 'Invoice Charge' }).click();
    await page.getByRole('searchbox', { name: 'Search Charge' }).click();
    await page.getByRole('searchbox', { name: 'Search Charge' }).fill('EXT');
    await page.getByRole('cell', { name: /EXTRA CHARGE/i }).click();
    await page.getByRole('button', { name: 'Add Charge' }).click();

    // Clear description and try to save
    const descriptionInput = page.getByRole('textbox', { name: 'Enter Description' });
    await descriptionInput.click();
    await descriptionInput.fill('');

    const rightPanelSave = page.locator('app-right-panel').getByRole('button', { name: 'Save' });
    await rightPanelSave.click();

    // Verify validation error appears
    await expect(page.getByText(/please enter description for/i)).toBeVisible();

  });

  test('should handle customer search and selection', async ({ page }) => {
    const customerName = 'COSCO SHIPPING';
    
    await invoicePage.startNewInvoice();
    await invoicePage.searchAndSelectCustomer(customerName);
    
    // Verify customer is selected
    await expect(page.getByText(customerName)).toBeVisible();
  });
});
