/**
 * Testdata: Ex-BOE Filing
 * Extend this as needed with more fields for the Ex-BOE filing flow.
 */
export interface ExBoeFilingData {
  boeNo: string;
  exBoeNo: string;
  exBoeDateDay: string; // day of month as string
  nop: string;
  cargoWeightMt: string;
  grossVolCbm: string;
  assessableValue: string;
  dutyValue: string;
}

export const defaultExBoeFilingData: ExBoeFilingData = {
  boeNo: 'BOE356490',
  exBoeNo: 'EXBOE356490',
  exBoeDateDay: new Date().getDate().toString(),
  nop: '10',
  cargoWeightMt: '20',
  grossVolCbm: '0',
  assessableValue: '1000',
  dutyValue: '1000',
};
