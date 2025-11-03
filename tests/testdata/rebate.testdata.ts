/**
 * Test data for Rebate tests
 * @module tests/testdata/rebate.testdata
 */

/**
 * Interface for Account Holder details
 */
export interface AccountHolder {
  name: string;
  code: string;
}

/**
 * Interface for Agreement details
 */
export interface Agreement {
  name: string;
  code: string;
}

/**
 * Interface for Agreement Configuration
 */
export interface AgreementConfiguration {
  name: string;
  code: string;
}

/**
 * Interface for Charge details
 */
export interface Charge {
  name: string;
  code: string;
}

/**
 * Interface for Flat Rebate data
 */
export interface FlatRebateData {
  cycle: string;
  accountHolder: AccountHolder;
  agreement: Agreement;
  agreementConfiguration: AgreementConfiguration;
  charge: Charge;
  amount: number;
  effectiveFrom: string;
  effectiveTo: string;
  notes?: string;
}

/**
 * Sample account holders for testing
 */
export const accountHolders: AccountHolder[] = [
  { name: 'GLOBE CARGO LOGISTICS PRIVATE LIMITED', code: 'GLOBE' },
  { name: 'MAERSK LINE LIMITED', code: 'MAERSK' },
  { name: 'MSC MEDITERRANEAN SHIPPING COMPANY', code: 'MSC' }
];

/**
 * Sample agreements for testing
 */
export const agreements: Agreement[] = [
  { name: 'CRT/1752663288265', code: 'CRT' },
  { name: 'MSC/1752663288266', code: 'MSC' },
  { name: 'MAERSK/1752663288267', code: 'MAERSK' }
];

/**
 * Sample agreement configurations
 */
export const agreementConfigurations: AgreementConfiguration[] = [
  { name: 'DELIVERY_MODE', code: 'DEL' },
  { name: 'PICKUP_MODE', code: 'PICK' },
  { name: 'STORAGE', code: 'STOR' }
];

/**
 * Sample charges
 */
export const charges: Charge[] = [
  { name: 'HANDLING CHARGES', code: 'HAN' },
  { name: 'STORAGE CHARGES', code: 'STO' },
  { name: 'DOCUMENTATION CHARGES', code: 'DOC' }
];

/**
 * Generate test data for flat rebate
 * @param overrides - Optional overrides for the default values
 * @returns FlatRebateData
 */
export function generateFlatRebateData(overrides: Partial<FlatRebateData> = {}): FlatRebateData {
  const today = new Date();
  const nextMonth = new Date(today);
  nextMonth.setMonth(today.getMonth() + 1);

  const defaultData: FlatRebateData = {
    cycle: 'Import',
    accountHolder: accountHolders[0],
    agreement: agreements[0],
    agreementConfiguration: agreementConfigurations[0],
    charge: charges[0],
    amount: 1000,
    effectiveFrom: today.toISOString().split('T')[0],
    effectiveTo: nextMonth.toISOString().split('T')[0],
    notes: 'Test rebate created by automation'
  };

  return { ...defaultData, ...overrides };
}

/**
 * Minimal test data for required fields validation
 */
export const minimalFlatRebateData: FlatRebateData = {
  cycle: 'Import',
  accountHolder: accountHolders[0],
  agreement: agreements[0],
  agreementConfiguration: agreementConfigurations[0],
  charge: charges[0],
  amount: 500,
  effectiveFrom: new Date().toISOString().split('T')[0],
  effectiveTo: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
};

/**
 * Test data for different rebate scenarios
 */
export const flatRebateTestScenarios = {
  default: generateFlatRebateData(),
  highValue: generateFlatRebateData({
    amount: 10000,
    notes: 'High value rebate for premium customer'
  }),
  longTerm: generateFlatRebateData({
    effectiveFrom: new Date().toISOString().split('T')[0],
    effectiveTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: 'Long term rebate agreement'
  })
};
