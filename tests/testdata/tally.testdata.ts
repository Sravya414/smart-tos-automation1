// Test data for Tally

// Carting (full data required)
export interface TallyCartingTestData {
  jobOrderNo: string; // e.g., SB467418
  truckNo: string; // e.g., TR354645
  warehouseName: string; // e.g., WARM HOUSE
  area: string; // e.g., '10'
}

export const defaultTallyCartingData: TallyCartingTestData = {
  jobOrderNo: 'SB358780',
  truckNo: 'TR825770',
  warehouseName: 'WARM HOUSE',
  area: '10',
};

// Stuffing (only Shipping Bill No is required)
export interface TallyStuffingTestData {
  shippingBillNo: string;
  containerNo: string;
  location: string; // e.g., ICTPL
  lineSealNo: string; // e.g., '9771921'
  containerSealNo: string; // e.g., '12345'
}

export const defaultTallyStuffingData: TallyStuffingTestData = {
  shippingBillNo: 'SB058761',
  containerNo: 'CJZT2529010',
  location: 'ICTPL',
  lineSealNo: '9771921',
  containerSealNo: '12345',
};

// In-Bond Tally minimal input (only SB and Container)
export interface InBondTallyTestData {
  shippingBillNo: string;
  containerNo: string;
}

export const defaultInBondTallyData: InBondTallyTestData = {
  shippingBillNo: 'BOE861838',
  containerNo: 'FJEC8993776',
};
