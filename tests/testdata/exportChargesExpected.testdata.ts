/**
 * Expected Export Charges for verification in export invoice flow
 * @module tests/testdata/exportChargesExpected.testdata
 */

import type { ChargeTableData } from './container.testdata';

export const exportExpectedCharges: ChargeTableData[] = [
  {
    hsnSacCode: '1234',
    chargeCode: '12',
    chargeName: 'CARGO STORAGE CHARGES -Export',
    printName: '-',
    chargeDescription: 'Cargo Storage Charges',
    chargeAmount: 100,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 9,
    sgst: 9,
    igst: 0,
    total: 118,
  },
  {
    hsnSacCode: '3412',
    chargeCode: '234',
    chargeName: 'SCMTR SERVICE CHARGES -EXPORT',
    printName: '-',
    chargeDescription: '12312',
    chargeAmount: 55,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 4.95,
    sgst: 4.95,
    igst: 0,
    total: 64.9
  },
  {
    hsnSacCode: '1234',
    chargeCode: '8900',
    chargeName: 'ADMINISTRATIVE AMENDMENT CHARGES Export Cycle',
    printName: '-',
    chargeDescription: '112',
    chargeAmount: 200,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 18,
    sgst: 18,
    igst: 0,
    total: 236
  },
  {
    hsnSacCode: '6799',
    chargeCode: '980',
    chargeName: 'CARTING CHARGES EXPORT',
    printName: '-',
    chargeDescription: 'Carting Charges',
    chargeAmount: 120,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 10.8,
    sgst: 10.8,
    igst: 0,
    total: 141.6
  },
  {
    hsnSacCode: '1234',
    chargeCode: '004',
    chargeName: 'HAZARDOUS - EXPORT -CYCLE',
    printName: '-',
    chargeDescription: '123',
    chargeAmount: 1500,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 135,
    sgst: 135,
    igst: 0,
    total: 1770
  }
];

/**
 * Expected charges when creating Export Invoice from BOE Number
 */
export const exportBoeExpectedCharges: ChargeTableData[] = [
  {
    hsnSacCode: '5670',
    chargeCode: '5679',
    chargeName: 'EXBONDING CHARGES',
    printName: '-',
    chargeDescription: 'Exbonding Charges',
    chargeAmount: 160,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 14.4,
    sgst: 14.4,
    igst: 0,
    total: 188.8,
  },
  {
    hsnSacCode: '3344',
    chargeCode: '5430',
    chargeName: 'INBONDING CHARGES',
    printName: '-',
    chargeDescription: 'Inbonding Charges',
    chargeAmount: 160,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 14.4,
    sgst: 14.4,
    igst: 0,
    total: 188.8,
  },
];
