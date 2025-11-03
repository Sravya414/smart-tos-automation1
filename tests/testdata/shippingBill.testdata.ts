// Test data for Export Shipping Bill

import { getTodaysDay, generateRandomAlphanumeric } from './utils';

// Customer Information
export interface ShippingBillCustomerInfo {
  shippingBillNo?: string;
  shippingBillDate?: string;
  freightForwarder?: string;
  chaLicenseHolder?: string;
  exporter?: string;
}

export const sampleCustomerInfo: ShippingBillCustomerInfo = {
  shippingBillNo: generateRandomAlphanumeric('SB', 6),
  shippingBillDate: getTodaysDay(),
  freightForwarder: 'EMU LINES PVT LTD',
  chaLicenseHolder: 'EMU LINES PVT LTD',
  exporter: 'CHECK'
};

// Vessel Information
export interface ShippingBillVesselInfo {
  portOfLoading?: string;
  portOfDestination?: string;
  finalPortOfDestination?: string;
}

export const sampleVesselInfo: ShippingBillVesselInfo = {
  portOfLoading: 'ICTPL',
  portOfDestination: 'TESTING',
  finalPortOfDestination: 'ICTPL'
};

// Cargo Information
export interface ShippingBillCargoInfo {
  commodity?: string;
  packageType?: string;
  noOfPackages?: number | string;
  grossWeightKg?: number | string;
  fobValueRs?: number | string;
  shippingBillType?: string; 
  stuffingType?: string; 
  pcinNumber?: string;
  cargoDescription?: string;
  cartingCommunication?: boolean;
  hazardous: boolean;
  unNo?: string;
  imoCode?: string;
}

export const sampleCargoInfo: ShippingBillCargoInfo = {
  commodity: 'test commodity',
  packageType: 'Thermo plastic',
  noOfPackages: 3,
  grossWeightKg: 22,
  fobValueRs: 1000,
  shippingBillType: 'Dock',
  stuffingType: 'Cargo With Container',
  pcinNumber: '25',
  hazardous: false
};
