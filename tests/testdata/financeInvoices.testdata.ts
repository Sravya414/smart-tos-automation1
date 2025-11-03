/**
 * Test data for Finance Invoices tests
 * @module tests/testdata/financeInvoices.testdata
 */

/**
 * Interface for invoice details
 */
export interface InvoiceDetails {
  // Header Section
  billingDate: string;
  validTill: string;
  documentType: string;
  documentNumber: string;
  cycle: string;
  customer: string;
  billingParty: string;
  billingAddress: string;
  chargeGroup: string;
  paymentTerm: string;
  
  // Line Items
  lineItems: InvoiceLineItem[];
  
  // Totals
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  totalAmount: number;
  
  // Status
  status: 'Draft' | 'Issued' | 'Paid' | 'Overdue' | 'Cancelled';
  notes?: string;
}

/**
 * Interface for invoice line items
 */
export interface InvoiceLineItem {
  chargeCode: string;
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  glCode?: string;
  costCenter?: string;
}

/**
 * Sample invoice data for testing
 */
export const sampleInvoiceData: InvoiceDetails = {
  billingDate: new Date().toISOString().split('T')[0],
  validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  documentType: 'Invoice',
  documentNumber: `INV-${Date.now().toString().slice(-6)}`,
  cycle: 'Monthly',
  customer: 'ABC Imports Inc.',
  billingParty: 'ABC Imports Inc.',
  billingAddress: '123 Business St, Commerce City, CA 90210, USA',
  chargeGroup: 'Standard',
  paymentTerm: 'Net 30',
  
  lineItems: [
    {
      chargeCode: 'FREIGHT',
      description: 'Ocean Freight Charges',
      quantity: 1,
      unitPrice: 1500.00,
      taxRate: 10,
      taxAmount: 150.00,
      totalAmount: 1650.00,
      glCode: '4000-100',
      costCenter: 'OCEAN'
    },
    {
      chargeCode: 'DOC',
      description: 'Documentation Fee',
      quantity: 1,
      unitPrice: 100.00,
      taxRate: 10,
      taxAmount: 10.00,
      totalAmount: 110.00,
      glCode: '4000-200',
      costCenter: 'ADMIN'
    }
  ],
  
  subtotal: 1600.00,
  taxAmount: 160.00,
  discountAmount: 0.00,
  totalAmount: 1760.00,
  
  status: 'Draft',
  notes: 'Test invoice for automation'
};

/**
 * Test data for creating a new invoice
 */
export const newInvoiceData: Partial<InvoiceDetails> = {
  billingDate: new Date().toISOString().split('T')[0],
  validTill: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  documentType: 'Proforma',
  customer: 'XYZ Exports Ltd.',
  billingParty: 'XYZ Exports Ltd.',
  billingAddress: '456 Trade Ave, Export City, EX 12345, USA',
  chargeGroup: 'Express',
  paymentTerm: 'Net 15',
  status: 'Draft',
  notes: 'New test invoice for automation'
};

/**
 * Required fields for invoice validation
 */
export const requiredInvoiceFields = [
  'billingDate',
  'validTill',
  'documentType',
  'cycle',
  'customer',
  'billingAddress',
  'chargeGroup',
  'paymentTerm'
];

/**
 * Document types for invoice creation
 */
export const documentTypes = [
  'Invoice',
  'Proforma',
  'Credit Note',
  'Debit Note',
  'Estimate'
];

/**
 * Payment terms for invoice creation
 */
export const paymentTerms = [
  'Due on Receipt',
  'Net 7',
  'Net 15',
  'Net 30',
  'Net 45',
  'Net 60'
];

/**
 * Charge groups for invoice line items
 */
export const chargeGroups = [
  'Ocean Freight',
  'Customs Clearance',
  'Transportation',
  'Warehousing',
  'Documentation',
  'Miscellaneous'
];
