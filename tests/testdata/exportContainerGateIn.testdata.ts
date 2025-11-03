// Test data for Export Container Gate-In
import { generateRandomAlphanumericWithFourLetterAndSevenDigit, generateRandomNumber } from './utils';

// Moved here from pages to keep page objects lean
export interface ExportContainerGateInData {
  cycle: 'Export';
  gateInMode: 'Export Stuffing' | string;
  inspectionType: string;
  trailerNo: string;
  transporter: string;
  trailerType: string;
  driverName: string;
  driverLicenseNo: string;
  containerNo: string;
  accountHolder: string;
  shippingLine: string;
  lineSeal: string;
  isoCode: string;
  tareWeight: number;
  grossWeight: number;
  fromLocation: string;
  condition: string;
}


export const defaultExportContainerGateInData: ExportContainerGateInData = {
  cycle: 'Export',
  gateInMode: 'Export Stuffing',
  inspectionType: 'On Ground',
  trailerNo: 'TRL' + generateRandomNumber(),
  transporter: 'ALLCARGO TERMINALS PVT LTD',
  trailerType: 'VT 706',
  driverName: 'Bhagt',
  driverLicenseNo: 'MP09',
  containerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
  accountHolder: 'EASYWAY LOGISTICS',
  shippingLine: 'COSCO SHIPPING',
  lineSeal: '9771921',
  isoCode: '2000',
  tareWeight: 2,
  grossWeight: 22,
  fromLocation: 'BMCTPL',
  condition: 'SOUND',
};

// Note: If you need to tweak values per test, spread this object inline in the spec.
