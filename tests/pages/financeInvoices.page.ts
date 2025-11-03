/**
 * Finance Invoices Page Object Model
 * 
 * @file Handles finance invoice creation and management
 * @module tests/pages/financeInvoices.page
 * 
 * @description
 * Provides methods to interact with the finance invoices page including:
 * - Creating and editing invoices
 * - Managing line items and calculations
 * - Handling form submissions and validations
 * 
 * @version 1.0.0
 * @lastModified 2025-08-07
 */

import { Page, expect, Locator } from '@playwright/test';
import { InvoiceDetails, InvoiceLineItem } from '../testdata/financeInvoices.testdata';
import { BasePage } from './base.page';

export class FinanceInvoicesPage extends BasePage {
  
  // Header section locators
  private readonly billingDate: Locator;
  private readonly validTill: Locator;
  private readonly documentType: Locator;
  private readonly documentNumber: Locator;
  private readonly cycle: Locator;
  private readonly customer: Locator;
  private readonly billingParty: Locator;
  private readonly billingAddress: Locator;
  private readonly chargeGroup: Locator;
  private readonly paymentTerm: Locator;
  private readonly fetchChargesBtn: Locator;
  
  // Action buttons
  private readonly createBtn: Locator;
  private readonly resetBtn: Locator;
  private readonly saveBtn: Locator;
  
  // Line items table
  private readonly lineItemsTable: Locator;
  private readonly addLineItemBtn: Locator;
  
  // Totals section
  private readonly subtotal: Locator;
  private readonly taxAmount: Locator;
  private readonly discountAmount: Locator;
  private readonly totalAmount: Locator;
  
  // Status and notes
  private readonly status: Locator;
  private readonly notes: Locator;

  constructor(page: Page) {
    super(page);
    
    // Initialize header section locators
    this.billingDate = this.getFormField('billingDate');
    this.validTill = this.getFormField('validTill');
    this.documentType = this.getSelectField('documentType');
    this.documentNumber = this.getFormField('documentNumber');
    this.cycle = this.getSelectField('cycle');
    this.customer = this.getFormField('customer');
    this.billingParty = this.getFormField('billingParty');
    this.billingAddress = this.getFormField('billingAddress');
    this.chargeGroup = this.getSelectField('chargeGroup');
    this.paymentTerm = this.getSelectField('paymentTerm');
    this.fetchChargesBtn = page.getByRole('button', { name: /fetch charges/i });
    
    // Action buttons
    this.createBtn = page.getByRole('button', { name: /create/i });
    this.resetBtn = page.getByRole('button', { name: /reset/i });
    this.saveBtn = page.getByRole('button', { name: /save/i });
    
    // Line items table
    this.lineItemsTable = page.locator('table.line-items-table');
    this.addLineItemBtn = page.getByRole('button', { name: /add line item/i });
    
    // Totals section
    this.subtotal = page.locator('div.totals-section .subtotal-amount');
    this.taxAmount = page.locator('div.totals-section .tax-amount');
    this.discountAmount = page.locator('div.totals-section .discount-amount');
    this.totalAmount = page.locator('div.totals-section .total-amount');
    
    // Status and notes
    this.status = this.getSelectField('status');
    this.notes = this.page.locator('textarea[formcontrolname="notes"]');
  }

  /**
   * Helper method to get form field locator
   */
  private getFormField(fieldName: string): Locator {
    return this.page.getByLabel(fieldName, { exact: false })
      .or(this.page.locator(`[formcontrolname="${fieldName}"]`));
  }

  /**
   * Helper method to get select field locator
   */
  private getSelectField(fieldName: string): Locator {
    return this.page.locator(`mat-select[formcontrolname="${fieldName}"]`)
      .or(this.page.locator(`select[formcontrolname="${fieldName}"]`));
  }

  /**
   * Navigate to the finance invoices page
   */
  async navigateTo(docType: string = 'document'): Promise<void> {
    await this.page.goto(`/manage-finance/invoices/add-new?type=${docType}&view=list`);
    await this.page.waitForLoadState('networkidle');
    await this.verifyPageLoaded();
  }

  /**
   * Verify the page is loaded
   */
  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(/Create Invoice/);
    await expect(this.documentType).toBeVisible();
    await expect(this.customer).toBeVisible();
  }

  /**
   * Fill invoice header details
   */
  async fillInvoiceHeader(invoiceData: Partial<InvoiceDetails>): Promise<void> {
    if (invoiceData.billingDate) await this.billingDate.fill(invoiceData.billingDate);
    if (invoiceData.validTill) await this.validTill.fill(invoiceData.validTill);
    if (invoiceData.documentType) await this.selectOption('documentType', invoiceData.documentType);
    if (invoiceData.documentNumber) await this.documentNumber.fill(invoiceData.documentNumber);
    if (invoiceData.cycle) await this.selectOption('cycle', invoiceData.cycle);
    if (invoiceData.customer) await this.customer.fill(invoiceData.customer);
    if (invoiceData.billingParty) await this.billingParty.fill(invoiceData.billingParty);
    if (invoiceData.billingAddress) await this.billingAddress.fill(invoiceData.billingAddress);
    if (invoiceData.chargeGroup) await this.selectOption('chargeGroup', invoiceData.chargeGroup);
    if (invoiceData.paymentTerm) await this.selectOption('paymentTerm', invoiceData.paymentTerm);
    
    if (invoiceData.chargeGroup) {
      await this.fetchChargesBtn.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Select an option from a dropdown
   */
  private async selectOption(fieldName: string, value: string): Promise<void> {
    const field = this.getSelectField(fieldName);
    await field.click();
    await this.page.getByRole('option', { name: new RegExp(value, 'i') }).click();
  }

  /**
   * Add a line item to the invoice
   */
  async addLineItem(lineItem: InvoiceLineItem): Promise<void> {
    await this.addLineItemBtn.click();
    
    const row = this.lineItemsTable.locator('tbody tr').last();
    
    await this.fillLineItemField(row, 'chargeCode', lineItem.chargeCode);
    await this.fillLineItemField(row, 'description', lineItem.description);
    await this.fillLineItemField(row, 'quantity', lineItem.quantity.toString());
    await this.fillLineItemField(row, 'unitPrice', lineItem.unitPrice.toString());
    
    if (lineItem.glCode) await this.fillLineItemField(row, 'glCode', lineItem.glCode);
    if (lineItem.costCenter) await this.fillLineItemField(row, 'costCenter', lineItem.costCenter);
    
    await row.getByRole('button', { name: /save/i }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Helper method to fill line item fields
   */
  private async fillLineItemField(row: Locator, fieldName: string, value: string): Promise<void> {
    const field = row.locator(`[formcontrolname="${fieldName}"]`);
    await field.fill(value);
  }

  /**
   * Fill invoice footer details
   */
  async fillInvoiceFooter(invoiceData: Partial<InvoiceDetails>): Promise<void> {
    if (invoiceData.status) await this.selectOption('status', invoiceData.status);
    if (invoiceData.notes) await this.notes.fill(invoiceData.notes);
  }

  /**
   * Save the invoice
   */
  async save(): Promise<void> {
    await this.saveBtn.click();
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.getByText(/invoice (saved|updated) successfully/i)).toBeVisible();
  }

  /**
   * Reset the form
   */
  async reset(): Promise<void> {
    await this.resetBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Create a new invoice
   */
  async createNew(): Promise<void> {
    await this.createBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the current invoice data from the form
   */
  async getInvoiceData(): Promise<Partial<InvoiceDetails>> {
    const lineItems: InvoiceLineItem[] = [];
    const rows = this.lineItemsTable.locator('tbody tr');
    const rowCount = await rows.count();
    
    for (let i = 0; i < rowCount; i++) {
      const row = rows.nth(i);
      lineItems.push({
        chargeCode: await row.locator('[formcontrolname="chargeCode"]').inputValue(),
        description: await row.locator('[formcontrolname="description"]').inputValue(),
        quantity: parseFloat(await row.locator('[formcontrolname="quantity"]').inputValue() || '0'),
        unitPrice: parseFloat(await row.locator('[formcontrolname="unitPrice"]').inputValue() || '0'),
        taxRate: parseFloat(await row.locator('[formcontrolname="taxRate"]').inputValue() || '0'),
        taxAmount: parseFloat(await row.locator('[formcontrolname="taxAmount"]').inputValue() || '0'),
        totalAmount: parseFloat(await row.locator('[formcontrolname="totalAmount"]').inputValue() || '0'),
        glCode: await row.locator('[formcontrolname="glCode"]').inputValue() || undefined,
        costCenter: await row.locator('[formcontrolname="costCenter"]').inputValue() || undefined
      });
    }
    
    return {
      billingDate: await this.billingDate.inputValue(),
      validTill: await this.validTill.inputValue(),
      documentType: await this.documentType.textContent() || '',
      documentNumber: await this.documentNumber.inputValue(),
      cycle: await this.cycle.textContent() || '',
      customer: await this.customer.inputValue(),
      billingParty: await this.billingParty.inputValue(),
      billingAddress: await this.billingAddress.inputValue(),
      chargeGroup: await this.chargeGroup.textContent() || '',
      paymentTerm: await this.paymentTerm.textContent() || '',
      status: await this.status.textContent() || '',
      notes: await this.notes.inputValue() || undefined,
      lineItems
    };
  }

  /**
   * Verify required fields validation
   */
  async verifyRequiredFields(): Promise<void> {
    // Clear required fields
    await this.documentNumber.clear();
    await this.customer.clear();
    await this.billingParty.clear();
    
    // Try to save
    await this.saveBtn.click();
    
    // Verify error messages
    const requiredFields = ['documentNumber', 'customer', 'billingParty'];
    for (const field of requiredFields) {
      const fieldElement = this.page.locator(`[formcontrolname="${field}"]`);
      await expect(fieldElement).toHaveClass(/ng-invalid/);
    }
  }
}