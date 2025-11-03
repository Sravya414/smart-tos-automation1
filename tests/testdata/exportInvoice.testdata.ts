/**
 * Test data for Export Invoice flow
 * @module tests/testdata/exportInvoice.testdata
 */

import { getTodaysDay } from './utils';
import type { InvoiceTestData } from './invoice.testdata';

/**
 * Default export invoice data used by export invoice specs.
 * Values mirror the manual steps shared and align with page object expectations.
 */
export const defaultExportInvoiceData: Partial<InvoiceTestData> = {
  validityDay: getTodaysDay(),
  billingDate: getTodaysDay(),
  docType: 'Shipping Bill Number',
  docNumber: 'SB464768',
  customer: 'EMU LINES PVT LTD',
  billingParty: 'COSCO SHIPPING',
  address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
  chargeGroup: 'EXPORT-CYCLE-CHARGES',
  paymentTerm: 'Cash',
};

/**
 * Helper to get export invoice data with optional overrides.
 */
export function getExportInvoiceTestData(overrides: Partial<InvoiceTestData> = {}): Partial<InvoiceTestData> {
  return {
    ...defaultExportInvoiceData,
    ...overrides,
  };
}

/**
 * Default export invoice data for creating invoice from BOE Number
 */
export const defaultExportInvoiceBoeData: Partial<InvoiceTestData> = {
  validityDay: getTodaysDay(),
  billingDate: getTodaysDay(),
  docType: 'BOE Number',
  docNumber: 'BOE718612',
  customer: 'COSCO SHIPPING',
  billingParty: 'AMAR CLEARING SERVICE PRIVATE LIMITED',
  address: '2 ND FLOOR ,11 A IDA MANSION , 18 VAJU KOTAK MARG, BALLARD ESTATE MUMBAI, Maharashtra, 400038',
  chargeGroup: 'BOND CYCLE',
  paymentTerm: 'Cash',
};

/**
 * Helper to get export invoice data for BOE based invoice with optional overrides.
 */
export function getExportInvoiceBoeTestData(overrides: Partial<InvoiceTestData> = {}): Partial<InvoiceTestData> {
  return {
    ...defaultExportInvoiceBoeData,
    ...overrides,
  };
}
