export interface SpaceCertificateDetails {
  boeNo: string;
  expectedBondingDay: string; // e.g., '11'
  deliveryType: string; // e.g., 'Section 49'
  remarks: string;
}

export const defaultSpaceCertificateDetails: SpaceCertificateDetails = {
  boeNo: 'BOE135696',
  expectedBondingDay: new Date().getDate().toString(),
  deliveryType: 'Section 49',
  remarks: 'Testing',
};
