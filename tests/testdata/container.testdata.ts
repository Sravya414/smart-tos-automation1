import { generateRandomAlphanumericWithFourLetterAndSevenDigit, generateRandomNumber, getTodaysDay } from "./utils";

/**
 * Interface for trailer details
 */
export interface TrailerDetails {
  trailerNo: string;
  transporter: string;
  trailerType: string;
  inspectionType: string;
  driverName: string;
  driverLicense: string;
}

/**
 * Interface for container details
 */
export interface ContainerDetails {
  grossWeight: number;
  scanStatus: string;
  fromLocation: string;
  unNo: string;
  imdgClass: string;
  eirDate: string;
  containerNumber: string;
  accountHolder: string;
  shippingLine: string;
  vessel: string;
  isoCode: string;
  size: string;
  type: string;
  primaryCustomer?: string;
  secondaryCustomer?: string;
  tareWeight: number;
  cargoWeight?: number;
  lineSealNo: string;
  physicalSeal: string;
  eirNo: string;
  scanType: string;
  importType?: string;
  deliveryMode?: string;
  condition: string;
  hazardous: boolean;
  nop?: number;
  odc: boolean;
  dpd: boolean;
  reefrPluggedIn: boolean;
  setTemperature?: string;
  temperature?: string;
}

/**
 * Sample trailer data for testing
 */
export const sampleTrailerData: TrailerDetails = {
  trailerNo: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
  // transporter: 'ALLCARGO TERMINALS PVT LTD',
  // trailerType: 'Standard Bed',
  // inspectionType: 'On Ground',
  // driverName: 'Test Driver',
  // driverLicense: 'DL12345'
  inspectionType: 'On Ground',
  transporter: 'ALLCARGO TERMINALS PVT LTD',
  trailerType: 'Standard Bed',
  driverName: 'Bhagat Singh',
  driverLicense: 'DL2025081234',

};

/**
 * Sample container data for testing
 */
export const sampleContainerData: ContainerDetails = {
  scanStatus: 'Cleared',
  containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
  accountHolder: 'EMIRATES SHIPPING AGENCIES INDIA PVT.LTD.',
  shippingLine: 'EMIRATES SHIPPING AGENCIES',
  vessel: 'ESAEMIRATES',
  isoCode: '22G1',
  size: '20',
  type: 'FCL',
  tareWeight: 100,
  grossWeight: 200,
  lineSealNo: '123456',
  physicalSeal: 'PS123456',
  eirNo: 'EIR1234',
  eirDate: getTodaysDay(),
  scanType: 'F',
  importType: 'Import',
  deliveryMode: 'Loaded Delivery',
  condition: 'SOUND',
  hazardous: true,
  odc: false,
  dpd: false,
  reefrPluggedIn: false,
  unNo: 'UN1234',
  imdgClass: 'IMDG1234',
  fromLocation: "Delta Port"
};

/**
 * Get container data with a new random container number
 */
export function getContainerWithRandomNumber(): ContainerDetails {
  return {
    ...sampleContainerData,
    containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit()
  };
}

/**
 * Test data for container updates
 */
export const containerUpdateData: Partial<ContainerDetails> = {
  cargoWeight:250,
  condition: 'Damaged'
};

/**
 * Required fields for container validation
 */
export const requiredContainerFields: (keyof ContainerDetails)[] = [
  'containerNumber',
  'accountHolder',
  'shippingLine',
  'vessel',
  'isoCode',
  'size',
  'type',
  'tareWeight',
  'fromLocation'
];

/**
 * Interface for charge table data
 */
export interface ChargeTableData {
  hsnSacCode: string;
  chargeCode: string;
  chargeName: string;
  printName: string;
  chargeDescription: string;
  chargeAmount: number;
  discountPercent: number;
  discountedAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
}

/**
 * Expected charges table headers
 */
export const expectedChargesTableHeaders: string[] = [
  'HSN/SAC Code',
  'Charge Code', 
  'Charge Name',
  'Print Name',
  'Charge Description',
  'Charge Amount',
  'Discount(%)',
  'Discounted Amt',
  'CGST',
  'SGST',
  'IGST',
  'Total'
];

/**
 * Expected charges data for table verification
 */
export const expectedChargesData: ChargeTableData[] = [
  {
    hsnSacCode: '2917',
    chargeCode: '7891',
    chargeName: 'SURVEY CHARGES ADMINISTRATIVE CHARGES',
    printName: '-',
    chargeDescription: 'Survey Charges Administrative Charges',
    chargeAmount: 250,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 22.5,
    sgst: 22.5,
    igst: 0,
    total: 295
  },
  {
    hsnSacCode: '6788',
    chargeCode: '555',
    chargeName: 'Import-Container Ground Rent Charges',
    printName: '-',
    chargeDescription: 'Import-Container Ground Rent Charges',
    chargeAmount: 650,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 58.5,
    sgst: 58.5,
    igst: 0,
    total: 767
  },
  {
    hsnSacCode: 'B567',
    chargeCode: '4380',
    chargeName: 'BOND INSURANCE CHARGES',
    printName: '-',
    chargeDescription: 'Bond Insurance Charges',
    chargeAmount: 2.75,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 0.24,
    sgst: 0.24,
    igst: 0,
    total: 3.23
  },
  {
    hsnSacCode: '4568',
    chargeCode: '4567',
    chargeName: 'IMPORT HUB ENERGY SURCHARGE',
    printName: '-',
    chargeDescription: 'Import HUB Energy Surcharge',
    chargeAmount: 200,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 18,
    sgst: 18,
    igst: 0,
    total: 236
  },
  {
    hsnSacCode: '996711',
    chargeCode: 'STATUTORY',
    chargeName: 'STATUTORY RISK COVERAGE CHARGES',
    printName: '-',
    chargeDescription: 'STATUTORY RISK COVERAGE CHARGES',
    chargeAmount: 2.75,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 0.24,
    sgst: 0.24,
    igst: 0,
    total: 3.23
  },
  {
    hsnSacCode: '1446',
    chargeCode: '446',
    chargeName: 'ADMINISTRATIVE CHARGES',
    printName: '-',
    chargeDescription: 'Administrative Charges',
    chargeAmount: 500,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 45,
    sgst: 45,
    igst: 0,
    total: 590
  },
  {
    hsnSacCode: '12357',
    chargeCode: '679',
    chargeName: 'FACILITY MANAGEMENT CHARGES TEST',
    printName: '-',
    chargeDescription: 'Facility Management Charges Test',
    chargeAmount: 3900,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 351,
    sgst: 351,
    igst: 0,
    total: 4602
  },
  {
    hsnSacCode: '65432',
    chargeCode: '6543',
    chargeName: 'CLP CHARGES FOR CONTAINER STUFFED AT CFS',
    printName: '-',
    chargeDescription: 'CLP Charges for Container stuffed at CFS',
    chargeAmount: 1000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 90,
    sgst: 90,
    igst: 0,
    total: 1180
  },
  {
    hsnSacCode: '998399',
    chargeCode: 'DOC-CHG',
    chargeName: 'DOCUMENTATION CHARGES',
    printName: '-',
    chargeDescription: 'Administrative Charges',
    chargeAmount: 500,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 45,
    sgst: 45,
    igst: 0,
    total: 590
  },
  {
    hsnSacCode: '4534',
    chargeCode: '3456',
    chargeName: 'IMPORT HUB EIR CHARGES',
    printName: '-',
    chargeDescription: 'Import HUB EIR Charges',
    chargeAmount: 150,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 13.5,
    sgst: 13.5,
    igst: 0,
    total: 177
  },
  {
    hsnSacCode: '76878',
    chargeCode: 'CGS',
    chargeName: 'Congestion Surcharge',
    printName: '-',
    chargeDescription: 'Congestion Surcharge 1',
    chargeAmount: 1000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 90,
    sgst: 90,
    igst: 0,
    total: 1180
  },
  {
    hsnSacCode: '998399',
    chargeCode: 'ADM CHG',
    chargeName: 'IMPORT ADMIN CHARGE',
    printName: '-',
    chargeDescription: 'Import Admin Charge',
    chargeAmount: 1000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 90,
    sgst: 90,
    igst: 0,
    total: 1180
  },
   {
    hsnSacCode: '998399',
    chargeCode: 'ADM CHG',
    chargeName: 'IMPORT ADMIN CHARGE',
    printName: '-',
    chargeDescription: 'Import Admin Charge',
    chargeAmount: 2000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 180,
    sgst: 180,
    igst: 0,
    total: 2360
  },
  {
    hsnSacCode: '996719',
    chargeCode: 'SEALCUT',
    chargeName: 'CONTAINER SEAL CUTTING CHARGES',
    printName: '-',
    chargeDescription: 'Container Seal Cutting',
    chargeAmount: 50,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 4.5,
    sgst: 4.5,
    igst: 0,
    total: 59
  },
  {
    hsnSacCode: '8888',
    chargeCode: '8888',
    chargeName: 'Customs Examination / Reworking',
    printName: '-',
    chargeDescription: 'Customs Examination / Reworking',
    chargeAmount: 1475,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 132.75,
    sgst: 132.75,
    igst: 0,
    total: 1740.5
  },
  {
    hsnSacCode: '5421',
    chargeCode: '5433',
    chargeName: 'WEIGHMENT CHARGES',
    printName: '-',
    chargeDescription: 'Weighment Charges',
    chargeAmount: 350,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 31.5,
    sgst: 31.5,
    igst: 0,
    total: 413
  },
  {
    hsnSacCode: '1673',
    chargeCode: '16738',
    chargeName: 'FUEL & ENERGY  ADMINISTRATIVE CHARGES',
    printName: '-',
    chargeDescription: 'Fuel & Energy Administrative Charges',
    chargeAmount: 100,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 9,
    sgst: 9,
    igst: 0,
    total: 118
  },
  {
    hsnSacCode: '5435',
    chargeCode: '5432',
    chargeName: 'Documentation Charges Administrative Charges',
    printName: '-',
    chargeDescription: 'Documentation Charges Administrative Charges',
    chargeAmount: 500,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 45,
    sgst: 45,
    igst: 0,
    total: 590
  },
  {
    hsnSacCode: '6780',
    chargeCode: '7890',
    chargeName: 'Import HUB - Stuffing Charges',
    printName: '-',
    chargeDescription: 'Stuffing Charges',
    chargeAmount: 2000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 180,
    sgst: 180,
    igst: 0,
    total: 2360
  },
  {
    hsnSacCode: '12345',
    chargeCode: 'CLP-CHRG',
    chargeName: 'CLP CHARGES',
    printName: '-',
    chargeDescription: 'CLP Charges',
    chargeAmount: 100,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 9,
    sgst: 9,
    igst: 0,
    total: 118
  },
  {
    hsnSacCode: '6789',
    chargeCode: '677',
    chargeName: 'IMPORT HUB - FUEL SURCHARGE',
    printName: '-',
    chargeDescription: 'Import HUB - Fuel Surcharge',
    chargeAmount: 650,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 58.5,
    sgst: 58.5,
    igst: 0,
    total: 767
  },
  {
    hsnSacCode: '1645',
    chargeCode: '1256',
    chargeName: 'MONITORING (HIGH VALUE)',
    printName: '-',
    chargeDescription: 'Monitoring (High Value)',
    chargeAmount: 1000,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 90,
    sgst: 90,
    igst: 0,
    total: 1180
  },
  {
    hsnSacCode: '996519',
    chargeCode: 'STATUTORY',
    chargeName: 'HANDLING CHARGES',
    printName: '-',
    chargeDescription: 'Handling Charges',
    chargeAmount: 100,
    discountPercent: 0,
    discountedAmount: 0,
    cgst: 9,
    sgst: 9,
    igst: 0,
    total: 118
  }
];

/**
 * Get container data with POM-compatible field names and default values
 * @param overrides - Partial object with custom values to override defaults
 * @returns ContainerDetails object with POM-compatible field names
 */
export function getPomContainerData(overrides: Partial<ContainerDetails> = {}): ContainerDetails {
  const defaultData: ContainerDetails = {
    containerNumber: generateRandomAlphanumericWithFourLetterAndSevenDigit(),
    accountHolder: 'EMIRATES SHIPPING AGENCIES',
    shippingLine: 'EMIRATES SHIPPING AGENCIES',
    vessel: 'Huion',
    isoCode: '2010',
    size: '20',
    type: 'FCL',
    tareWeight: 2020,
    grossWeight: 20000,
    lineSealNo: 'LS' + generateRandomNumber(),
    physicalSeal: 'PS' + generateRandomNumber(),
    eirNo: 'EIR' + generateRandomNumber(),
    eirDate: getTodaysDay(),
    scanType: 'D',
    scanStatus: 'Cleared',
    condition: 'SOUND',
    hazardous: false,
    odc: false,
    dpd: false,
    reefrPluggedIn: false,
    fromLocation: 'loc test',
    imdgClass: 'IMDG1234',
    unNo: 'UN1234'
  };

  return {
    ...defaultData,
    ...overrides
  };
}

/**
 * Get trailer data with POM-compatible field names and default values
 * @param overrides - Partial object with custom values to override defaults
 * @returns TrailerDetails object with POM-compatible field names
 */
export function getPomTrailerData(overrides: Partial<TrailerDetails> = {}): TrailerDetails {
  const defaultData: TrailerDetails = {
    trailerNo: 'TRL' + generateRandomNumber(),
    transporter: 'MARITIME TRANSPORTATION AND',
    trailerType: 'final test',
    inspectionType: 'On Ground',
    driverName: 'Test Driver',
    driverLicense: 'DL' + generateRandomNumber()
  };

  return {
    ...defaultData,
    ...overrides
  };
}
