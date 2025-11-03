/**
 * Test data for Invoice functionality
 * 
 * @file Contains test data for invoice tests
 * @module tests/testdata/invoice.testdata
 */

import { getTodaysDay } from "./utils";

/**
 * Interface for invoice test data
 */
export interface InvoiceTestData {
  validityDay: string;
  billingDate: string;
  docType: string;
  docNumber: string;
  customer: string;
  billingParty: string;
  address: string;
  chargeGroup: string;
  paymentTerm: string;
  cycle: string;
  status?: string;
  amount?: number;
  currency?: string;
  invoiceNumber?: string;
  // Optional: number of storage days to compute Valid Till Date from billing date
  storageDays?: number;
}

/**
 * Sample invoice data for testing
 */
export const sampleInvoiceData: InvoiceTestData = {
  validityDay: getTodaysDay(),
  docType: 'IGM Item Number',
  docNumber: '2664',
  customer: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD.',
  billingParty: 'COSCO SHIPPING',
  address: '8th Floor, Unit 802, B wing, Godrej 2, Pirohsha Nagar, Eastern Express Highway,, Vikhroli East, Mumbai, Mumbai Suburban, Maharashtra, 400079',
  chargeGroup: 'ACTIVE IMPORT CHARGE',
  paymentTerm: 'Cash',
  billingDate: getTodaysDay(),
  cycle: "Import",
  status: "Draft",
  amount: 1000,
  currency: "USD",
  invoiceNumber: "INV" + new Date().getTime()
};

/**
 * Get invoice data with POM-compatible field names and default values
 * @param overrides - Partial object with custom values to override defaults
 * @returns InvoiceTestData object with POM-compatible field names
 */
export function getPomInvoiceData(overrides: Partial<InvoiceTestData> = {}): InvoiceTestData {
  const defaultData: InvoiceTestData = {
    docType: 'IGM Item Number',
    docNumber: 'DOC' + Math.floor(1000 + Math.random() * 9000),
    customer: 'EMU LINES PVT LTD',
    billingParty: 'EMU LINES PVT LTD',
    address: '410-413, 4TH FLOOR, MONARCH PLAZA, SECTOR 11, PLOT NO.56, CBD BELAPUR, NAVI MUMBAI, Thane, Maharashtra, 400614',
    chargeGroup: 'ACTIVE IMPORT CHARGE',
    paymentTerm: 'Cash',
    billingDate: getTodaysDay(),
    cycle: "Import",
    validityDay: getTodaysDay(),
    status: "Draft",
    amount: Math.floor(100 + Math.random() * 10000),
    currency: "USD",
    invoiceNumber: "INV" + new Date().getTime()
  };

  return {
    ...defaultData,
    ...overrides
  };
}

/**
 * Get invoice data with custom overrides
 * @param overrides - Partial object with custom values to override defaults
 * @returns Invoice test data with custom overrides
 */
export function getInvoiceTestData(overrides: Partial<InvoiceTestData> = {}): InvoiceTestData {
  return {
    ...sampleInvoiceData,
    ...overrides,
    // Ensure unique invoice number when generating new test data
    invoiceNumber: overrides.invoiceNumber || "INV" + new Date().getTime()
  };
}

/**
 * Get a list of invoices for testing list views
 * @param count - Number of invoices to generate
 * @param baseOverrides - Base overrides for all invoices
 * @returns Array of invoice test data
 */
export function getInvoiceListData(count: number = 3, baseOverrides: Partial<InvoiceTestData> = {}): InvoiceTestData[] {
  return Array.from({ length: count }, (_, index) => {
    const timestamp = new Date().getTime();
    return getPomInvoiceData({
      ...baseOverrides,
      invoiceNumber: `INV${timestamp}-${index + 1}`,
      amount: Math.floor(100 + Math.random() * 10000),
      status: ['Draft', 'Issued', 'Paid', 'Overdue'][index % 4],
      docNumber: `DOC${timestamp % 10000 + index}`
    });
  });
}

/**
 * Specific IGM document number used for validation/error tests.
 * Added without replacing any existing test data.
 */
export const igmDocNumberForErrorTest = '1142582/4231/234';
