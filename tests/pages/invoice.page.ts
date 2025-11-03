/**
 * Invoice Page Object Model
 *
 * @file Defines the InvoicePage class for interacting with the Invoice interface
 * @module tests/pages/invoice.page
 *
 * @description
 * This page object model provides methods to interact with the Invoice interface,
 * including form filling, customer selection, and invoice submission.
 *
 * @version 1.0.0
 * @lastModified 2025-08-09
 */

import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { InvoiceTestData } from '../testdata/invoice.testdata';
import {
  expectedChargesTableHeaders,
  expectedChargesData,
  ChargeTableData,
} from '../testdata/container.testdata';

/**
 * Page Object Model for the Invoice interface
 */
export class InvoicePage extends BasePage {
  /**
   * Creates an instance of InvoicePage
   * @param page - Playwright Page object
   */
  constructor(page: Page) {
    super(page);
  }

  /**
   * Safely parse a numeric string from a table cell.
   * Treats '-' or empty as 0 and strips common non-numeric characters.
   */
  private parseNumericCell(text?: string | null): number {
    const raw = (text ?? '').trim();
    if (raw === '' || raw === '-') return 0;
    // Remove currency symbols, commas, NBSP and percent signs if present
    const cleaned = raw
      .replace(/[₹$,]/g, '')
      .replace(/\u00A0/g, ' ')
      .replace(/%/g, '')
      .trim();
    const n = Number(cleaned);
    return Number.isNaN(n) ? 0 : n;
  }

  /**
   * Normalize string for reliable comparisons: lower-case, trim, collapse whitespace, remove NBSP.
   */
  private normalizeString(input: string | null | undefined): string {
    return String(input ?? '')
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /**
   * Numeric comparison with a small tolerance to handle floating precision.
   */
  private nearlyEqual(a: number, b: number, epsilon = 0.01): boolean {
    return Math.abs(a - b) <= epsilon;
  }

  /**
   * Build a regex that matches a numeric value with flexible formatting:
   * - allows optional thousand separators (commas)
   * - matches either trimmed decimals or fixed to 2 decimals
   */
  private buildNumberRegex(value: number): RegExp {
    const rounded = Math.round(value * 100) / 100;
    const plain = `${rounded}`; // auto-trimmed
    const fixed = rounded.toFixed(2);

    const withCommas = (s: string) => {
      const [intPart, decPart] = s.split('.');
      // Insert commas in the integer part
      const withSep = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return decPart !== undefined ? `${withSep}.${decPart}` : withSep;
    };

    const candidates = [plain, fixed, withCommas(plain), withCommas(fixed)]
      // Remove duplicates in case plain === fixed etc.
      .filter((v, i, a) => a.indexOf(v) === i)
      // Escape for regex
      .map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

    // Allow optional currency prefix and surrounding whitespace, including NBSP
    // Examples matched: "1975", "1,975.00", "₹1,975.00", "Rs. 1,975", "INR 1,975.00"
    const currencyPrefix = String.raw`(?:\s*(?:[₹$]|Rs\.?|INR)\s*|\s*)`;
    const nbpsOptional = String.raw`\u00A0*`;
    const pattern = `^${currencyPrefix}${nbpsOptional}(?:${candidates.join('|')})\s*$`;
    return new RegExp(pattern);
  }

  /**
   * Locate the numeric value rendered next to a given label text.
   * Uses a robust XPath strategy to pick the nearest following element with text.
   */
  private valueNextToLabel(label: string): Locator {
    // Prefer a summary block pattern: <div class="title">Label</div><div class="value">123</div>
    // Exclude any nodes inside the charges table to avoid header cells and duplicates.
    const valueNode = this.page.locator(
      `xpath=(.//div[contains(@class,'title') and normalize-space(text())='${label}' and not(ancestor::app-static-table)][1]
        /following-sibling::*[contains(@class,'value') and not(ancestor::app-static-table)][1])`
    );
    return valueNode;
  }

  /**
   * Scroll the main window to the bottom to reveal footer/summary sections.
   */
  private async scrollToPageBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
    // Give a short time for any lazy-rendered elements
    await this.page.waitForTimeout(400);
  }

  // ========== Navigation Locators ==========
  private get financeMenu(): Locator {
    return this.page.getByText('Finance');
  }

  private get invoiceLink(): Locator {
    return this.page.getByRole('link', { name: 'Invoice' });
  }

  private get newButton(): Locator {
    return this.page.getByRole('button', { name: 'New' });
  }

  // ========== Form Field Locators ==========
  private get validityDateInput(): Locator {
    return this.page.getByRole('textbox', { name: 'Select Validity Date' });
  }

  private get billingDateInput(): Locator {
    return this.page.getByRole('textbox', { name: 'Billing Date' }).first();
  }

  private get documentNumberSearch(): Locator {
    return this.page.getByRole('searchbox', { name: 'Document Number *' });
  }

  private get billingPartySearch(): Locator {
    return this.page.getByRole('searchbox', { name: 'Billing Party' });
  }

  private get fetchChargesButton(): Locator {
    return this.page.getByRole('button', { name: 'Fetch Charges' });
  }

  private get saveButton(): Locator {
    return this.page.getByRole('button', { name: 'Save' });
  }

  private get successMessage(): Locator {
    return this.page.getByText(/successfully\s*generated\s*invoice/i);
  }

  private get showChargesTableExpandIcon(): Locator {
    return this.page.getByRole('table');
  }

  // ========== Navigation Methods ==========
  /**
   * Navigate to the Invoice page
   */
  async navigateToInvoicePage(): Promise<void> {
    await this.navigateToSection('Finance', 'Invoice');
    await this.page.waitForTimeout(3000);
  }

  /**
   * Start creating a new invoice
   */
  async startNewInvoice(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Create Invoice' }));
    await this.clickElement(this.page.getByText('Regular Invoice'));
    await this.page.waitForLoadState('networkidle');
  }

  // ========== Form Interaction Methods ==========
  /**
   * Set the validity date for the invoice
   * @param day - Day of the month (e.g., '8')
   */
  async setValidityDate(day: string): Promise<void> {
    await this.setCustomDate('Valid Till', day);
  }

  /**
   * Set the billing date for the invoice
   * @param day - Day of the month (e.g., '8')
   */
  async setBillingDate(day: string): Promise<void> {
    await this.setCustomDate('Billing Date', day);
  }

  /**
   * Select document type
   * @param docType - Document type to select (e.g., 'IGM Item Number')
   */
  async selectDocumentType(docType: string): Promise<void> {
    await this.selectAntdFieldForCustomComponent('documentType', docType);
  }

  /**
   * Search and select a document
   * @param docNumber - Document number to search for
   */
  async searchAndSelectDocument(docNumber: string): Promise<void> {
    await this.selectAutocomplete(
      'Document Number',
      docNumber,
      'Select Document Number',
      'documentNumber'
    );
  }

  /**
   * Search and select a customer
   * @param customerName - Customer name to search for
   */
  async searchAndSelectCustomer(customerName: string): Promise<void> {
    await this.selectAntdFieldForCustomComponent('customerId', customerName);
  }

  /**
   * Select billing party
   * @param billingParty - Billing party name to select
   */
  async selectBillingParty(billingParty: string): Promise<void> {
    await this.selectAutocomplete('Billing Party', billingParty, 'Select Billing Party');
  }

  /**
   * Select a billing address
   * @param address - Address to select
   */
  async selectBillingAddress(address: string): Promise<void> {
    await this.selectAntdFieldForCustomComponent('billingAddressId', address);
  }

  /**
   * Search and select a charge group
   * @param chargeGroup - Charge group to search for
   */
  async searchAndSelectChargeGroup(chargeGroup: string): Promise<void> {
    await this.selectAutocomplete('Charge Group', chargeGroup, 'Select Charge Group');
  }

  /**
   * Select payment term
   * @param term - Payment term to select (e.g., 'Cash')
   */
  async selectPaymentTerm(term: string): Promise<void> {
    await this.selectAntdFieldForCustomComponent('paymentTerm', term);
  }

  /**
   * Select cycle
   * @param cycle - Cycle to select (e.g., 'Import')
   */
  async selectCycle(cycle: string): Promise<void> {
    await this.selectAutocomplete('Cycle', cycle, 'Select Cycle');
  }

  // ========== Form Filling Methods ==========
  /**
   * Fill invoice form with provided data
   * @param invoiceData - Invoice details to fill
   */
  async fillInvoiceForm(invoiceData: Partial<InvoiceTestData>, containerNumber?: string): Promise<void> {
    // Document Details Section
    if (invoiceData.docType) {
      await this.selectDocumentType(invoiceData.docType);
    }

    if (invoiceData.docNumber) {
      await this.searchAndSelectDocument(invoiceData.docNumber);
    }

    if (containerNumber) {
        await this.selectFromAntdNzSelectNoBackdrop('Select Container Number', containerNumber, 10000);
      }

    // Billing Date first
    if (invoiceData.billingDate) {
      await this.setBillingDate(invoiceData.billingDate);
    }

    // Valid Till logic: storageDays takes precedence over direct validityDay
    if (typeof invoiceData.storageDays === 'number') {
      // Determine base date from Billing Date's day within the current month/year if available; else use today
      // Apply Till should be inclusive: billingDate + (storageDays - 1)
      const now = new Date();
      let baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (invoiceData.billingDate && /^\d{1,2}$/.test(invoiceData.billingDate)) {
        baseDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          parseInt(invoiceData.billingDate, 10)
        );
      }
      const target = new Date(baseDate);
      const inclusiveOffset = Math.max(0, invoiceData.storageDays - 1);
      target.setDate(baseDate.getDate() + inclusiveOffset);

      const targetDay = target.getDate().toString();

      // If month rolled over, navigate calendar accordingly
      const monthDiff =
        (target.getFullYear() - baseDate.getFullYear()) * 12 +
        (target.getMonth() - baseDate.getMonth());
      if (monthDiff !== 0) {
        await this.setCustomDateWithMonthShift('Valid Till', targetDay, monthDiff);
      } else {
        await this.setValidityDate(targetDay);
      }
    } else if (invoiceData.validityDay) {
      await this.setValidityDate(invoiceData.validityDay);
    }

    // Customer & Billing Party Section
    if (invoiceData.customer) {
      await this.searchAndSelectCustomer(invoiceData.customer);
    }
    if (invoiceData.billingParty) {
      console.log('billingParty', invoiceData.billingParty);
      await this.selectBillingParty(invoiceData.billingParty);
    }

    if (invoiceData.address) {
      console.log('address', invoiceData.address);
      await this.selectBillingAddress(invoiceData.address);
    }

    // Charge Details Section
    if (invoiceData.chargeGroup) {
      console.log('chargeGroup', invoiceData.chargeGroup);
      await this.searchAndSelectChargeGroup(invoiceData.chargeGroup);
    }

    if (invoiceData.paymentTerm) {
      console.log('paymentTerm', invoiceData.paymentTerm);
      await this.selectAntdFieldForCustomComponent('paymentTerm', invoiceData.paymentTerm);
    }
  }

  // ========== Form Submission Methods ==========
  /**
   * Click the Fetch Charges button
   */
  async fetchCharges(): Promise<void> {
    await this.clickElement(this.fetchChargesButton);
    await this.page.waitForLoadState('networkidle');
  }

  async showChargesTable(): Promise<void> {
    await this.clickElement(this.showChargesTableExpandIcon);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(1000);

    // Ensure the table is visible and ready after expanding
    await this.prepareTableForVerification('app-static-table', {
      scrollIntoView: true,
      waitForLoad: true,
      timeout: 10000,
    });
  }

  /**
   * Click the Save button
   */
  async clickSaveButton(): Promise<void> {
    await this.clickElement(this.saveButton);
  }
  /**
   * Verify the success message is displayed
   */
  async verifySuccessMessage(): Promise<void> {
    await expect(this.successMessage).toBeVisible();
  }

  // ========== High-level Actions ==========
  /**
   * Creates a new invoice with the provided data
   * @param invoiceData - Complete invoice data
   * @param expectedChargesOverride - Optional expected charges to use for table verification (scenario-specific)
   */
  async createInvoice(
    invoiceData: Partial<InvoiceTestData>,
    expectedChargesOverride?: ChargeTableData[],
    containerNumber?: string
  ): Promise<void> {
    await this.initiateInvoice(invoiceData, containerNumber);
    // Verify charges table before saving
    await this.verifyChargesTable(
      expectedChargesTableHeaders,
      expectedChargesOverride ?? expectedChargesData
    );
    await this.clickSaveButton();
    await this.verifySuccessMessage();
    await this.page.waitForTimeout(2000);
  }

  async initiateInvoice(invoiceData: Partial<InvoiceTestData>, containerNumber?: string): Promise<void> {
    await this.navigateToInvoicePage();
    await this.startNewInvoice();
    await this.fillInvoiceForm(invoiceData, containerNumber);
    await this.clickElement(this.fetchChargesButton);
    await this.page.waitForLoadState('networkidle');
    await this.showChargesTable();
  }

  async verifyChargesTable(
    expectedChargesTableHeaders: string[],
    expectedChargesData: ChargeTableData[]
  ): Promise<void> {
    // First, prepare the table by scrolling it into view and ensuring it's ready
    await this.prepareTableForVerification('app-static-table', {
      scrollIntoView: true,
      waitForLoad: true,
      timeout: 15000,
    });

    // Verify table headers exist (order doesn't matter) - using robust header verification
    await this.verifyTableHeaders('app-static-table', expectedChargesTableHeaders, {
      timeout: 10000,
      exact: false,
    });

    // Extract and verify table data directly from DOM
    await this.verifyChargesTableData('app-static-table', expectedChargesData);

    console.log('✅ Charges table verification completed successfully');

    await this.scrollToPageBottom();

    await this.verifyChargesSummaryTotals('app-static-table');
  }

  /**
   * Extracts table data from DOM and verifies it against expected data
   * @param tableSelector - Selector for the table
   * @param expectedChargesData - Array of expected charge data
   */
  async verifyChargesTableData(
    tableSelector: string,
    expectedChargesData: ChargeTableData[]
  ): Promise<void> {
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    // Map headers to column indices using role-based locators with proper fallback strategy
    // Follow Playwright best practices: prioritize role-based selectors
    let headerCells = table.getByRole('columnheader');
    let headerCount = await headerCells.count();
    if (headerCount === 0) {
      // Fallback: try to find header cells by role within table structure
      headerCells = table.getByRole('row').first().getByRole('cell');
      headerCount = await headerCells.count();
    }

    const headers: string[] = [];
    for (let i = 0; i < headerCount; i++) {
      headers.push((await headerCells.nth(i).innerText()).trim());
    }

    const norm = (s: string) => this.normalizeString(s);
    const findIdx = (label: string) => headers.findIndex((h) => norm(h) === norm(label));

    const idx = {
      hsnSacCode: findIdx('HSN/SAC Code'),
      chargeCode: findIdx('Charge Code'),
      chargeName: findIdx('Charge Name'),
      printName: findIdx('Print Name'),
      chargeDescription: findIdx('Charge Description'),
      chargeAmount: findIdx('Charge Amount'),
      discountPercent: findIdx('Discount(%)'),
      discountedAmount: findIdx('Discounted Amt'),
      cgst: findIdx('CGST'),
      sgst: findIdx('SGST'),
      igst: findIdx('IGST'),
      total: findIdx('Total'),
    } as const;

    // Basic sanity: ensure required columns exist
    const requiredCols = [
      'hsnSacCode',
      'chargeCode',
      'chargeName',
      'chargeDescription',
      'chargeAmount',
      'cgst',
      'sgst',
      'total',
    ] as const;
    for (const key of requiredCols) {
      if (idx[key] === -1) {
        throw new Error(`Could not find required column: ${key} in headers: ${headers.join(', ')}`);
      }
    }

    // Extract all table rows using role-based selectors (skip header row)
    // Follow Playwright best practices: use getByRole first
    let rows = table.getByRole('row');
    const totalRowCount = await rows.count();

    // Skip header row - data rows start from index 1
    const dataRows: Locator[] = [];
    for (let i = 1; i < totalRowCount; i++) {
      dataRows.push(rows.nth(i));
    }

    console.log(`Found ${dataRows.length} data rows in the table`);

    // Extract actual table data
    const actualTableData: ChargeTableData[] = [];

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];
      let cells = row.getByRole('cell');
      const cellCount = await cells.count();

      if (cellCount >= headerCount && idx.total !== -1) {
        const rowData: ChargeTableData = {
          hsnSacCode: (await cells.nth(idx.hsnSacCode).innerText()) || '',
          chargeCode: (await cells.nth(idx.chargeCode).innerText()) || '',
          chargeName: (await cells.nth(idx.chargeName).innerText()) || '',
          printName: idx.printName !== -1 ? (await cells.nth(idx.printName).innerText()) || '' : '',
          chargeDescription: (await cells.nth(idx.chargeDescription).innerText()) || '',
          chargeAmount: this.parseNumericCell(await cells.nth(idx.chargeAmount).innerText()),
          discountPercent:
            idx.discountPercent !== -1
              ? this.parseNumericCell(await cells.nth(idx.discountPercent).innerText())
              : 0,
          discountedAmount:
            idx.discountedAmount !== -1
              ? this.parseNumericCell(await cells.nth(idx.discountedAmount).innerText())
              : 0,
          cgst: this.parseNumericCell(await cells.nth(idx.cgst).innerText()),
          sgst: this.parseNumericCell(await cells.nth(idx.sgst).innerText()),
          igst: idx.igst !== -1 ? this.parseNumericCell(await cells.nth(idx.igst).innerText()) : 0,
          total: this.parseNumericCell(await cells.nth(idx.total).innerText()),
        };
        actualTableData.push(rowData);
      }
    }

    console.log(`Extracted ${actualTableData.length} charge rows from table`);

    // Verify that each actual row is part of the expected master list (subset check)
    for (const actualCharge of actualTableData) {
      const match = expectedChargesData.find((expectedCharge) =>
        this.compareChargeData(actualCharge, expectedCharge)
      );
      if (!match) {
        console.log('Unexpected actual charge (not in expected list):', actualCharge);
        throw new Error(
          `Unexpected charge present: ${actualCharge.chargeName} (Code: ${actualCharge.chargeCode})`
        );
      }
      console.log(`✅ Actual charge verified: ${actualCharge.chargeName}`);
    }

    console.log(`✅ Verified ${actualTableData.length} actual charges against expected list`);
  }



  /**
   * Sum numeric columns from the charges table and verify they match the summary totals
   * displayed elsewhere on the page: Amount, CGST, SGST, Total Amount.
   */
  async verifyChargesSummaryTotals(tableSelector: string): Promise<void> {
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    // Map headers to indices
    let headerCells = table.getByRole('columnheader');
    let headerCount = await headerCells.count();
    if (headerCount === 0) {
      headerCells = table.getByRole('row').first().getByRole('cell');
      headerCount = await headerCells.count();
    }

    const headers: string[] = [];
    for (let i = 0; i < headerCount; i++) {
      headers.push((await headerCells.nth(i).innerText()).trim());
    }
    const norm = (s: string) => this.normalizeString(s);
    const findIdx = (label: string) => headers.findIndex((h) => norm(h) === norm(label));
    const idx = {
      chargeAmount: findIdx('Charge Amount'),
      cgst: findIdx('CGST'),
      sgst: findIdx('SGST'),
      total: findIdx('Total'),
    } as const;

    for (const key of ['chargeAmount', 'cgst', 'sgst', 'total'] as const) {
      if (idx[key] === -1) {
        throw new Error(`Could not find required column for totals: ${key} in headers: ${headers.join(', ')}`);
      }
    }

    // Gather data rows (skip header)
    const rows = table.getByRole('row');
    const totalRowCount = await rows.count();
    const dataRows: Locator[] = [];
    for (let i = 1; i < totalRowCount; i++) dataRows.push(rows.nth(i));

    let sumAmount = 0;
    let sumCgst = 0;
    let sumSgst = 0;
    let sumTotal = 0;

    for (const row of dataRows) {
      const cells = row.getByRole('cell');
      sumAmount += this.parseNumericCell(await cells.nth(idx.chargeAmount).innerText());
      sumCgst += this.parseNumericCell(await cells.nth(idx.cgst).innerText());
      sumSgst += this.parseNumericCell(await cells.nth(idx.sgst).innerText());
      sumTotal += this.parseNumericCell(await cells.nth(idx.total).innerText());
    }

    // Round to 2 decimals to avoid floating errors
    sumAmount = Math.round(sumAmount * 100) / 100;
    sumCgst = Math.round(sumCgst * 100) / 100;
    sumSgst = Math.round(sumSgst * 100) / 100;
    sumTotal = Math.round(sumTotal * 100) / 100;

    console.log('Computed totals from table:', {
      Amount: sumAmount,
      CGST: sumCgst,
      SGST: sumSgst,
      TotalAmount: sumTotal,
    });

    // Ensure footer/summary is in view
    await this.scrollToPageBottom();

    // Verify the numeric values next to the labels using flexible number regex
    const amountValue = this.valueNextToLabel('Amount');
    const cgstValue = this.valueNextToLabel('CGST');
    const sgstValue = this.valueNextToLabel('SGST');
    const totalAmountValue = this.valueNextToLabel('Total Amount');

    await expect(amountValue).toHaveText(this.buildNumberRegex(sumAmount));
    await expect(cgstValue).toHaveText(this.buildNumberRegex(sumCgst));
    await expect(sgstValue).toHaveText(this.buildNumberRegex(sumSgst));
    await expect(totalAmountValue).toHaveText(this.buildNumberRegex(sumTotal));

    console.log('✅ Summary totals verified successfully against computed sums');
  }

  /**
   * Compares two charge data objects for equality
   * @param actual - Actual charge data from table
   * @param expected - Expected charge data
   * @returns boolean - True if they match
   */
  private compareChargeData(actual: ChargeTableData, expected: ChargeTableData): boolean {
    // Compare charge name (case-insensitive, whitespace-normalized)
    const nameMatch =
      this.normalizeString(actual.chargeName) === this.normalizeString(expected.chargeName);
    // Compare charge code (handle regex patterns, normalize whitespace/case)
    const normActualCode = this.normalizeString(actual.chargeCode);
    const normExpectedCode = this.normalizeString(expected.chargeCode);
    const codeMatch =
      normExpectedCode === '\\d+'
        ? /^\d+$/.test(normActualCode)
        : normActualCode === normExpectedCode;

    // Compare HSN/SAC code (handle regex patterns, normalize)
    const normActualHsn = this.normalizeString(actual.hsnSacCode);
    const normExpectedHsn = this.normalizeString(expected.hsnSacCode);
    const hsnMatch =
      normExpectedHsn === '\\d+' ? /^\w+$/.test(normActualHsn) : normActualHsn === normExpectedHsn;

    // Compare numeric values
    const amountMatch = this.nearlyEqual(actual.chargeAmount, expected.chargeAmount);
    const cgstMatch = this.nearlyEqual(actual.cgst, expected.cgst);
    const sgstMatch = this.nearlyEqual(actual.sgst, expected.sgst);
    const totalMatch = this.nearlyEqual(actual.total, expected.total);

    return (
      nameMatch && codeMatch && hsnMatch && amountMatch && cgstMatch && sgstMatch && totalMatch
    );
  }
}
