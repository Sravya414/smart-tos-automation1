// Test data for Item Filing module

import { getTodaysDay } from "./utils";
import { generateRandomAlphanumeric, generateRandomNumber } from "./utils";

// IGM Details Section
export interface IgmDetails {
  igmNo: string;
  itemNo: number;
  subItemNo: number;
  igmDate?: string;
  mblNo?: string;
  mblDate?: string;
  hblNo?: string;
  hblDate?: string;
  vesselName: string;
  viaNo?: string;
  portOfLoading?: string;
  shippingLine?: string;
}

// Account Holder Details Section
export interface AccountHolderDetails {
  accountHolder?: string;
  cha: string;
  importerFromIgm?: string;
  importerAddressFromIgm?: string;
  consignee?: string;
  consigneeAddress?: string;
  notifyParty?: string;
  notifyPartyAddress?: string;
}

// Item Details Section
export interface ItemDetails {
  goodsDescription?: string;
  boeNo?: string;
  boeDate?: string;
  smtpMovement?: boolean;
  totalNop?: string;
  packageType?: string;
  grossWeight?: number;
  saidToContainQuantity?: number;
  volume?: number;
  dpd?: boolean;
  hazardous?: boolean;
  importType?: string;
  assessableValue?: number;
  dutyValue?: number;
  commodity?: string;
  examinationType?: string;
  examinationPercentage?: number;
}

// Container Details Section
export interface ContainerData {
  containerNumber: string;
  isHazardous: boolean;
  imdgClass?: string;
  unNo?: string;
  deliveryMode?: string;
  emptyDropYard?: string;
  size?: string;
  type?: string;
  importType?: string;
  arrivalDate?: string;
  nop?: number;
  cargoWeight?: number;
  tareWeight?: number;
  grossWeight?: number;
  scanType?: string;
  scanStatus?: string;
}

// Complete form data
export interface ItemFilingData {
  igmDetails: IgmDetails;
  accountHolderDetails: AccountHolderDetails;
  itemDetails: ItemDetails;
  containerData: ContainerData[];
}

// Sample test data
export const sampleItemFilingData: ItemFilingData = {
  igmDetails: {
    igmNo: "IGM123456",
    itemNo: 1,
    subItemNo: 1,
    igmDate: "2025-08-08",
    mblNo: "MBL123456",
    mblDate: "2025-08-31",
    hblNo: "HBL123456",
    hblDate: "2025-08-31",
    vesselName: "ESAEMIRATES",
    viaNo: "VIA123",
    portOfLoading: "MAF10COL",
    shippingLine: "EVERGREEN SHIPPING AGENCY PVT"
  },
  accountHolderDetails: {
    accountHolder: "EMIRATES SHIPPING AGENCIES IND",
    cha: "EMU LINES PVT LTD",
    consignee: "EMIRATES SHIPPING AGENCIES IND",
    consigneeAddress: "NMSEZ Commercial Complex,\"D\" Wing, 6th Floor,, Office No - 612, Opposite JNPT Township, Uran, Navi Mumbai - 400707.",
    notifyParty: "EMU LINES PVT LTD",
    notifyPartyAddress: "NMSEZ Commercial Complex,\"D\" Wing, 6th Floor,, Office No - 612, Opposite JNPT Township, Uran, Navi Mumbai - 400707."
  },
  itemDetails: {
  
    boeNo: "BOE123456",
    boeDate: "2025-08-31",
    smtpMovement: false,
    totalNop: "100",
    packageType: "CARTON",
    grossWeight: 5000,
    volume: 20,
    dpd: false,
    hazardous: true,
    importType: "FCL",
    assessableValue: 10000,
    dutyValue: 500,
    commodity: "TEST COMMODITY"
    

  },
  containerData: [
    {
      containerNumber: "TCLU1234567",
      isHazardous: false,
      imdgClass: "",
      unNo: "",
      deliveryMode: "CY",
      emptyDropYard: "YARD1",
      size: "20FT",
      type: "DC",
      importType: "FCL",
      arrivalDate: "2025-09-15",
      nop: 50,
      cargoWeight: 10000,
      tareWeight: 2200,
      grossWeight: 12200,
      scanType: "FULL",
      scanStatus: "COMPLETED"
    }
  ]

};

// Required field test cases
export const requiredFields = {
  igmDetails: ['igmNo', 'itemNo', 'subItemNo', 'vesselName'],
  accountHolderDetails: ['accountHolder', 'cha', 'consignee', 'notifyParty'],
  itemDetails: ['boeNo', 'boeDate', 'totalNop', 'grossWeight']
};

// Field validation patterns
export const fieldPatterns = {
  igmNo: /^[A-Z0-9]{3,20}$/,
  itemNo: /^\d{1,5}$/,
  subItemNo: /^\d{1,5}$/,
  mblNo: /^[A-Z0-9]{3,20}$/,
  hblNo: /^[A-Z0-9]{3,20}$/,
  boeNo: /^[A-Z0-9]{3,20}$/,
  grossWeight: /^\d+(\.\d{1,2})?$/
};

// Helper function to generate test data for container gate-in test
export function generateContainerGateInTestData(
  containerNumber: string,
  overrides: Partial<ItemFilingData> = {}
): ItemFilingData {
  const today = getTodaysDay();
  
  // Start with sampleItemFilingData as base and deep clone it
  const baseData = JSON.parse(JSON.stringify(sampleItemFilingData));
  
  // Apply overrides after the base data
  const result: ItemFilingData = {
    ...baseData,
    ...overrides,
    igmDetails: {
      ...baseData.igmDetails,
      igmNo: generateRandomAlphanumeric("IGM", 6),
      igmDate: today,
      itemNo: generateRandomNumber(),
      subItemNo: generateRandomNumber(),
      mblNo: generateRandomAlphanumeric("MBL", 6),
      mblDate: today,
      hblNo: generateRandomAlphanumeric("HBL", 6),
      hblDate: today,
      shippingLine: "EMIRATES SHIPPING AGENCIES",
      ...overrides.igmDetails
    },
    accountHolderDetails: {
      ...baseData.accountHolderDetails,
      accountHolder: "EMIRATES SHIPPING AGENCIES",
      consignee: "EMIRATES SHIPPING AGENCIES",
      notifyParty: "EMIRATES SHIPPING AGENCIES",
      ...overrides.accountHolderDetails
    },
    itemDetails: {
      ...baseData.itemDetails,
      boeNo: generateRandomAlphanumeric("BOE", 6),
      boeDate: today,
      totalNop: "2",
      grossWeight: 20,
      ...overrides.itemDetails
    },
    containerData: [
      {
        ...baseData.containerData,
        containerNumber: containerNumber,
        isHazardous: true,
        deliveryMode: "Destuff Delivery",
        scanType: "FULL",
        scanStatus: "COMPLETED",
        ...(overrides.containerData?.[0] || {})
      },
      ...(overrides.containerData?.slice(1) || [])
    ]
  };

  return result;
}

/**
 * Get item filing data with POM-compatible field names and default values
 * @param containerNumber - The container number to associate with this item filing
 * @param overrides - Partial object with custom values to override defaults
 * @returns ItemFilingData object with POM-compatible field names
 */
export function getPomItemFilingData(
  containerNumber: string,
  overrides: Partial<ItemFilingData> = {}
): ItemFilingData {
  const timestamp = new Date().getTime();
  const igmNo = `IGM${timestamp.toString().slice(-6)}`;
  
  const defaultData: ItemFilingData = {
    igmDetails: {
      igmNo,
      itemNo: Number(generateRandomNumber()),
      subItemNo: Number(generateRandomNumber()),
      igmDate: getTodaysDay(),
      mblNo: `MBL${timestamp.toString().slice(-8)}`,
      mblDate: getTodaysDay(),
      hblNo: `HBL${timestamp.toString().slice(-8)}`,
      hblDate: getTodaysDay(),
      vesselName: 'Huion',
      viaNo: `VIA${timestamp.toString().slice(-4)}`,
      portOfLoading: 'INNSA',
      shippingLine: 'COSCO SHIPPING'
    },
    accountHolderDetails: {
      accountHolder: 'COSCO SHIPPING',
      cha: 'CHECK',
      consignee: "INABATA INDIA PRIVATE LIMITED",
      consigneeAddress: "KHASRA NO . 34/1/1/1/2 , JAMALPUR PANCHGAON ROAD",
      notifyParty: "EMU LINES PVT LTD",
      notifyPartyAddress: "410-413, 4TH FLOOR, MONARCH PLAZA, SECTOR 11, PLOT NO.56, CBD BELAPUR, NAVI MUMBAI, Thane, Maharashtra, 400614"  
    },
    itemDetails: {
      goodsDescription: 'TEST GOODS DESCRIPTION',
      boeNo: `BOE${timestamp.toString().slice(-6)}`,
      boeDate: getTodaysDay(),
      smtpMovement: false,
      totalNop: '1',
      packageType: 'CARTON',
      grossWeight: 1000,
      volume: 1.5,
      dpd: false,
      hazardous: false,
      importType: 'FCL',
      assessableValue: 10000,
      dutyValue: 1000,
      commodity: 'TEST COMMODITY'
    },
    containerData: [{
      containerNumber,
      isHazardous: false,
      imdgClass: '',
      unNo: '',
      deliveryMode: 'FCL',
      emptyDropYard: 'TEST YARD',
      size: '20',
      type: 'FCL',
      importType: 'Import',
      arrivalDate: getTodaysDay(),
      nop: 1,
      cargoWeight: 18000,
      tareWeight: 2200,
      grossWeight: 20200,
      scanType: 'F',
      scanStatus: 'CLEARED'
    }]
  };

  // Deep merge the overrides
  return deepMerge(defaultData, overrides);
}

/**
 * Deep merge two objects
 * @param target - Target object
 * @param source - Source object to merge into target
 * @returns Merged object
 */
function deepMerge<T>(target: T, source: Partial<T>): T {
  const output = { ...target };
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach(key => {
      const sourceKey = key as keyof T;
      const targetValue = target[sourceKey];
      const sourceValue = source[sourceKey];
      
      if (isObject(sourceValue) && targetValue && isObject(targetValue)) {
        // @ts-ignore - TypeScript can't infer the types here
        output[sourceKey] = deepMerge(targetValue, sourceValue);
      } else if (sourceValue !== undefined) {
        // @ts-ignore - TypeScript can't infer the types here
        output[sourceKey] = sourceValue;
      }
    });
  }
  
  return output;
}

/**
 * Type guard to check if a value is an object
 */
function isObject(item: any): item is Record<string, any> {
  return item && typeof item === 'object' && !Array.isArray(item);
}
