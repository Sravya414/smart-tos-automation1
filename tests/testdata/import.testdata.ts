/**
 * Test data for Import functionality
 * 
 * @file Contains test data for Import tests
 * @module tests/testdata/import.testdata
 */

import { getTodaysDay, getTomorrowsDay } from "./utils";

/**
 * Interface for Import test data
 */
export interface ImportTestData {
  expiryDay: string;
  numberOfTrucks: number;
  transporter: string;
  truckNumber: string;
  itemSearchText: string;
  itemNumber: string;
}

/**
 * Sample Import data for testing Destuff Delivery
 */
export const sampleImportData: ImportTestData = {
  expiryDay: getTomorrowsDay(),
  numberOfTrucks: 1,
  transporter: 'ALLCARGO TERMINALS PVT LTD',
  truckNumber: 'DL8L Q 2912',
  itemSearchText: 'IGM0',
  itemNumber: 'IGM023197/185875/'
};

/**
 * Get Import test data with custom overrides
 * @param overrides - Partial object with custom values to override defaults
 * @returns Import test data with custom overrides
 */
export function getImportTestData(
  overrides: Partial<ImportTestData> = {}
): ImportTestData {
  return {
    ...sampleImportData,
    ...overrides
  };
}
