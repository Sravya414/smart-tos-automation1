export interface ExBondingData {
  expectedDateDay: string; // e.g. '16'
  boeNo: string; // e.g. 'BOE584883'
}

export const defaultExBondingData: ExBondingData = {
  expectedDateDay: new Date().getDate().toString(),
  boeNo: 'BOE839118',
};
