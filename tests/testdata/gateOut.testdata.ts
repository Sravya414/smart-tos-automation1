/**
 * Test data for Gate Out > Container flow
 */

export interface GateOutContainerData {
  trailerNo: string;
  mode: string; // e.g., 'Loaded Delivery (Import)'
  driverName: string;
  driverLicenseNo: string;
}

export const gateOutData: GateOutContainerData = {
  trailerNo: 'TRL855190',
  mode: 'Loaded Delivery (Import)',
  driverName: 'Test Driver',
  driverLicenseNo: 'DL552922',
};

