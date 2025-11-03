import { generateRandomAlphanumeric, generateRandomNumber, getTodaysDay } from './utils';
export interface BondIgmDetails {
  igmNo: string;
  itemNo: string;
  subItemNo: string;
  igmDateDay: string; // e.g., '10'
  mblNo: string;
  mblDateDay: string; // e.g., '10'
  hblNo: string;
  hblDateDay: string; // e.g., '10'
  vesselName: string;
  pol: string; // e.g., 'ICTPL'
  shippingLine: string; // e.g., 'MAERSK LINE'
}

export const defaultBondIgmDetails: BondIgmDetails = {
  igmNo: '1147510',
  itemNo: generateRandomNumber(),
  subItemNo: generateRandomNumber(),
  igmDateDay: getTodaysDay(),
  mblNo: generateRandomAlphanumeric('MBL', 6),
  mblDateDay: getTodaysDay(),
  hblNo: generateRandomAlphanumeric('HBL', 6),
  hblDateDay: getTodaysDay(),
  vesselName: 'YM MOBILITY',
  pol: 'ICTPL',
  shippingLine: 'MAERSK LINE',
};

export interface BondAccountHolderDetails {
  accountHolder: string;
  cha: string;
  consignee: string;
  consigneeAddress: string;
  notifyParty: string;
  notifyPartyAddress: string;
}

export const defaultAccountHolderDetails: BondAccountHolderDetails = {
  accountHolder: 'COSCO SHIPPING',
  cha: 'EXPRESS GLOBAL LOGISTICS PVT',
  consignee: 'CMA CGM AGENCY PVT LTD',
  consigneeAddress: 'MUMBAI, MAHARASHTRA',
  notifyParty: 'EVERGREEN SHIPPING AGENCY',
  notifyPartyAddress: "MARATHON NEXTGEN INNOVA, 'A'",
};

export interface BondItemDetails {
  boeNo: string;
  boeDateDay: string;
  totalNop: string;
  grossWeightMt: string;
  importType: string;
  assessableValue: string;
  dutyValue: string;
  cargoDescription: string;
  commoditySearch: string;
  commodityPick: string;
  doNo: string;
  doDateDay: string;
  deliveryModeFromDo: string;
  packageType: string;
  grossVolCbm: string;
}

// Container data for Bond Item (separated to keep responsibilities clear)
export interface BondContainerDetails {
  containerNo: string;
  allocationNop: string;
  allocationCargoWeight: string;
}

export const defaultBondItemDetails: BondItemDetails = {
  boeNo: generateRandomAlphanumeric('BOE', 6),
  boeDateDay: getTodaysDay(),
  totalNop: '10',
  grossWeightMt: '20',
  importType: 'LCL',
  assessableValue: '1000',
  dutyValue: '1000',
  cargoDescription: 'TEST GOODS DESCRIPTION',
  commoditySearch: 'test commodity',
  commodityPick: 'test commodity',
  doNo: '4',
  doDateDay: getTodaysDay(),
  deliveryModeFromDo: 'Loaded Delivery',
  packageType: 'ICE BOX',
  grossVolCbm:'10'

};

export const defaultBondContainerDetails: BondContainerDetails = {
  containerNo: 'APRM6086179',
  allocationNop: '10',
  allocationCargoWeight: '20',
};
