/**
 * Finance Invoices Test Suite
 * 
 * @file Tests for finance invoice management functionality
 * @module tests/finance/financeInvoices.spec
 * 
 * @description
 * This test suite verifies the finance invoice management functionality including:
 * - Creating new invoices
 * - Viewing invoice details
 * - Updating invoice information
 * - Managing invoice line items
 * 
 * Test Dependencies:
 * - LoginPage: Handles authentication
 * - FinanceInvoicesPage: Encapsulates all finance invoice page interactions
 * 
 * @see {@link ../../pages/login.page.ts}
 * @see {@link ../../pages/financeInvoices.page.ts}
 * @see {@link ../../testdata/login.testdata.ts}
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { FinanceInvoicesPage } from '../pages/financeInvoices.page';
import { 
  sampleInvoiceData, 
  newInvoiceData, 
  requiredInvoiceFields,
  documentTypes,
  paymentTerms,
  chargeGroups
} from '../testdata/financeInvoices.testdata';
import { validUsers, loginUrl } from '../testdata/login.testdata';


// Test tags
const TEST_TAGS = {
  /** Basic functionality tests that should pass in all environments */
  SMOKE: '@smoke',
  
  /** In-depth tests for specific features and edge cases */
  REGRESSION: '@regression',
  
  /** End-to-end tests that verify complete user flows */
  E2E: '@e2e'
} as const;

/**
 * Test suite for Finance Invoice Management functionality
 * @group Finance
 * @group Invoices
 */
test.describe('Finance Invoice Management', () => {
  let loginPage: LoginPage;
  let invoicesPage: FinanceInvoicesPage;
  let testData: typeof sampleInvoiceData;

  /**
   * Setup before each test case
   */
  test.beforeEach(async ({ page }) => {
    // Initialize page objects
    loginPage = new LoginPage(page);
    invoicesPage = new FinanceInvoicesPage(page);
    
    // Create a fresh copy of test data for each test
    testData = JSON.parse(JSON.stringify(sampleInvoiceData));
    
    // Navigate and login using centralized login function
    await loginPage.navigate(loginUrl);
    await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    
    // Navigate to invoices page
    await invoicesPage.navigateTo();
  });

  // Test case: Verify page loads correctly
  test('should load the finance invoices page', async ({ page }) => {
    await test.step('Verify page elements are visible', async () => {
      await expect(page.getByRole('heading', { name: 'Create Invoice' })).toBeVisible();
      await expect(invoicesPage['saveBtn']).toBeVisible();
      await expect(invoicesPage['resetBtn']).toBeVisible();
      await expect(invoicesPage['createBtn']).toBeVisible();
    });
  });

  // Test case: Create a new invoice with valid data
  test('should create a new invoice with valid data', async ({ page }) => {
    await test.step('Fill in invoice details', async () => {
      // Fill header section
      await invoicesPage.fillInvoiceHeader(testData);
      
      // Add line items
      for (const lineItem of testData.lineItems) {
        await invoicesPage.addLineItem(lineItem);
      }
      
      // Fill footer section
      await invoicesPage.fillInvoiceFooter(testData);
      
      // Save the invoice
      await invoicesPage.save();
      
      // Verify success message
      await expect(page.getByText('Invoice saved successfully')).toBeVisible();
    });
  });

  // Test case: Validate required fields
  test('should validate required fields', async ({ page }) => {
    await test.step('Verify validation for required fields', async () => {
      // Clear all fields
      await invoicesPage.reset();
      
      // Try to save with empty required fields
      await invoicesPage.save();
      
      // Verify validation messages for required fields
      for (const field of requiredInvoiceFields) {
        await expect(page.getByText(`${field} is required`).first()).toBeVisible();
      }
    });
  });

  // Test case: Add and remove line items
  test('should add and remove line items correctly', async () => {
    await test.step('Verify line item operations', async () => {
      // Add a line item
      const lineItem = testData.lineItems[0];
      await invoicesPage.addLineItem(lineItem);
      
      // Verify line item was added
      const invoiceData = await invoicesPage.getInvoiceData();
      expect(invoiceData.lineItems).toHaveLength(1);
      expect(invoiceData.lineItems?.[0]?.description).toBe(lineItem.description);
      
      // TODO: Add test for removing line item once the functionality is implemented
      // This requires adding a method to remove line items in the page object
    });
  });

  // Test case: Calculate totals correctly
  test('should calculate totals correctly', async () => {
    await test.step('Verify total calculations', async () => {
      // Fill in sample data
      await invoicesPage.fillInvoiceHeader(testData);
      
      // Add line items
      for (const lineItem of testData.lineItems) {
        await invoicesPage.addLineItem(lineItem);
      }
      
      // Get the calculated totals
      const invoiceData = await invoicesPage.getInvoiceData();
      
      // Verify subtotal
      const expectedSubtotal = testData.lineItems.reduce(
        (sum, item) => sum + (item.unitPrice * item.quantity), 0
      );
      expect(invoiceData.subtotal).toBeCloseTo(expectedSubtotal);
      
      // Verify tax amount
      const expectedTaxAmount = testData.lineItems.reduce(
        (sum, item) => sum + item.taxAmount, 0
      );
      expect(invoiceData.taxAmount).toBeCloseTo(expectedTaxAmount);
      
      // Verify total amount
      const expectedTotal = expectedSubtotal + expectedTaxAmount - (testData.discountAmount || 0);
      expect(invoiceData.totalAmount).toBeCloseTo(expectedTotal);
    });
  });

  // Test case: Reset form
  test('should reset the form when reset button is clicked', async () => {
    await test.step('Verify form reset functionality', async () => {
      // Fill in some data
      await invoicesPage.fillInvoiceHeader(testData);
      await invoicesPage.addLineItem(testData.lineItems[0]);
      
      // Reset the form
      await invoicesPage.reset();
      
      // Verify all fields are cleared
      const invoiceData = await invoicesPage.getInvoiceData();
      expect(invoiceData.lineItems).toHaveLength(0);
      expect(invoiceData.documentNumber).toBe('');
      expect(invoiceData.customer).toBe('');
    });
  });

  // Test case: Document type dropdown options
  test('should display correct document type options', async ({ page }) => {
    await test.step('Verify document type dropdown options', async () => {
      // Open the document type dropdown
      await invoicesPage['documentType'].click();
      
      // Verify all expected options are present
      for (const docType of documentTypes) {
        await expect(page.getByRole('option', { name: docType })).toBeVisible();
      }
    });
  });

  // Test case: Payment term dropdown options
  test('should display correct payment term options', async ({ page }) => {
    await test.step('Verify payment term dropdown options', async () => {
      // Open the payment term dropdown
      await invoicesPage['paymentTerm'].click();
      
      // Verify all expected options are present
      for (const term of paymentTerms) {
        await expect(page.getByRole('option', { name: term })).toBeVisible();
      }
    });
  });

  // Test case: Charge group dropdown options
  test('should display correct charge group options', async ({ page }) => {
    await test.step('Verify charge group dropdown options', async () => {
      // Open the charge group dropdown
      await invoicesPage['chargeGroup'].click();
      
      // Verify all expected options are present
      for (const group of chargeGroups) {
        await expect(page.getByRole('option', { name: group })).toBeVisible();
      }
    });
  });

  // Test case: Create a new invoice with minimal required fields
  test('should create invoice with only required fields', async ({ page }) => {
    await test.step('Create invoice with minimal data', async () => {
      // Fill only required fields
      await invoicesPage.fillInvoiceHeader({
        billingDate: newInvoiceData.billingDate,
        validTill: newInvoiceData.validTill,
        documentType: 'Invoice',
        cycle: 'Monthly',
        customer: newInvoiceData.customer,
        billingAddress: newInvoiceData.billingAddress,
        chargeGroup: 'Standard',
        paymentTerm: 'Net 30'
      });
      
      // Save the invoice
      await invoicesPage.save();
      
      // Verify success message
      await expect(page.getByText('Invoice saved successfully')).toBeVisible();
    });
  });

  // Test case: Verify field validations
  test('should validate field formats', async ({ page }) => {
    await test.step('Verify field format validations', async () => {
      // Test invalid date format
      await invoicesPage.fillInvoiceHeader({
        billingDate: 'invalid-date',
        validTill: 'invalid-date'
      });
      
      await invoicesPage.save();
      await expect(page.getByText('Please enter a valid date')).toBeVisible();
      
      // Test future date validation for validTill
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 1);
      await invoicesPage.fillInvoiceHeader({
        validTill: pastDate.toISOString().split('T')[0]
      });
      
      await invoicesPage.save();
      await expect(page.getByText('Valid Till must be in the future')).toBeVisible();
      
      // Test numeric field validation
      // This would require adding a method to directly set values for testing
      // as the input type="number" fields may prevent invalid input
    });
  });

  // Test case: Demonstrate robust table verification using page object methods
  test('should use page object methods for robust table verification', async ({ page }) => {
    await test.step('Use page object methods for order-independent assertions', async () => {
      // Example 1: Verify specific charge types exist regardless of order
      const expectedCharges = [
        'SURVEY CHARGES ADMINISTRATIVE CHARGES',
        'BOND INSURANCE CHARGES',
        'IMPORT HUB ENERGY SURCHARGE',
        'STATUTORY RISK COVERAGE CHARGES',
        'ADMINISTRATIVE CHARGES'
      ];
      
      await invoicesPage.verifyTableContainsValues(
        'app-manage-invoices table',
        expectedCharges
      );
      
      // Example 2: Verify specific charge codes in a particular column
      const expectedChargeCodes = ['B567', 'DOC-CHG', 'CGS', 'ADM CHG', 'SEALCUT'];
      await invoicesPage.verifyTableContainsValues(
        'app-manage-invoices table',
        expectedChargeCodes,
        1 // Assuming charge codes are in column 1
      );
      
      // Example 3: Verify table structure with unordered data
      const expectedData = [
        { column: 'Charge Name', value: 'SURVEY CHARGES ADMINISTRATIVE CHARGES', description: 'Survey charges' },
        { column: 'Charge Code', value: 'B567', description: 'Bond insurance code' },
        { column: 'Charge Name', value: 'BOND INSURANCE CHARGES', description: 'Bond insurance charges' }
      ];
      
      await invoicesPage.verifyTableDataUnordered(
        'app-manage-invoices table',
        expectedData
      );
      
      // Example 4: Verify content exists without caring about order
      const expectedContent = [
        'Container Information',
        'Sl No.',
        'Container Number',
        'Charge Amount',
        'CGST',
        'SGST',
        'Total Amount'
      ];
      
      await invoicesPage.assertContentUnordered(
        'app-manage-invoices',
        expectedContent
      );
    });
  });

  /**
   * REPLACEMENT FOR FRAGILE SNAPSHOT ASSERTION
   * 
   * Instead of this fragile assertion:
   * 
   * await expect(page.locator('app-manage-invoices')).toMatchAriaSnapshot(`
   *   - text: Container Information
   *   - table:
   *     - rowgroup:
   *       - row "Sl No. Container Number Size Type From Date To Date NOP Gross Weight Import Type Free Days No of Days Charge Amount CGST SGST IGST Total Amount":
   *         - cell "Sl No."
   *         - cell "Container Number"
   *         ...
   * `);
   * 
   * Use these robust alternatives:
   * 
   * 1. Verify structure and presence without caring about order:
   */
  test('should verify invoice table structure robustly', async ({ page }) => {
    await test.step('Verify table structure without relying on specific order', async () => {
      // Verify the main container exists
      await expect(page.locator('app-manage-invoices')).toBeVisible();
      
      // Verify the section title
      await expect(page.getByText('Container Information')).toBeVisible();
      
      // Verify table headers exist (order doesn't matter)
      const expectedHeaders = [
        'Sl No.', 'Container Number', 'Size', 'Type', 'From Date', 'To Date',
        'NOP', 'Gross Weight', 'Import Type', 'Free Days', 'No of Days',
        'Charge Amount', 'CGST', 'SGST', 'IGST', 'Total Amount'
      ];
      
      for (const header of expectedHeaders) {
        await expect(page.getByRole('cell', { name: header })).toBeVisible();
      }
      
      // Verify specific container data exists
      await expect(page.getByRole('cell', { name: 'KYXN8662185' })).toBeVisible();
      
      // Verify nested table headers
      const nestedTableHeaders = [
        'HSN/SAC Code', 'Charge Code', 'Charge Name', 'Print Name',
        'Charge Description', 'Charge Amount', 'Discount(%)', 'Discounted Amt',
        'CGST', 'SGST', 'IGST', 'Total'
      ];
      
      for (const header of nestedTableHeaders) {
        await expect(page.getByRole('cell', { name: header })).toBeVisible();
      }
      
      // Verify specific charge types exist (order doesn't matter)
      const expectedCharges = [
        'SURVEY CHARGES ADMINISTRATIVE CHARGES',
        'BOND INSURANCE CHARGES',
        'IMPORT HUB ENERGY SURCHARGE',
        'STATUTORY RISK COVERAGE CHARGES',
        'ADMINISTRATIVE CHARGES',
        'FACILITY MANAGEMENT CHARGES TEST',
        'CLP CHARGES FOR CONTAINER STUFFED AT CFS',
        'DOCUMENTATION CHARGES',
        'IMPORT HUB EIR CHARGES',
        'Congestion Surcharge',
        'IMPORT ADMIN CHARGE',
        'CONTAINER SEAL CUTTING CHARGES',
        'WEIGHMENT CHARGES',
        'FUEL & ENERGY ADMINISTRATIVE CHARGES',
        'Documentation Charges Administrative Charges',
        'Import HUB - Stuffing Charges',
        'CLP CHARGES',
        'IMPORT HUB - FUEL SURCHARGE',
        'MONITORING (HIGH VALUE)'
      ];
      
      for (const charge of expectedCharges) {
        await expect(page.getByRole('cell', { name: charge })).toBeVisible();
      }
      
      // Verify action buttons
      await expect(page.getByRole('button', { name: 'Discounts' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Ad-hoc Charges' })).toBeVisible();
    });
  });

  test.afterEach(async () => {
    // Logout after each test
    if (await loginPage.isLoggedIn()) {
      await loginPage.logout();
    }
  });
});
