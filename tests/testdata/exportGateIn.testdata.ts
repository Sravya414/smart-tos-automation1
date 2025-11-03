// Test data for Export Gate In (Truck)

export interface ExportGateInTestData {
  cycle: string; 
  gateInMode: string; 
  truckNo: string;
  transporter: string;
  truckType: string;
  driverName: string;
  driverLicenseNo: string;
  jobOrderNo?: string;
}

export const exportGateInData: ExportGateInTestData = {
  cycle: 'EXPORT',
  gateInMode: 'Export Carting',
  truckNo: 'TR14434', // If you change truckNo when creating job order, also update to match
  transporter: 'ALLCARGO TERMINALS PVT LTD',
  truckType: 'TESTING',
  driverName: 'Bhagt',
  driverLicenseNo: 'MPO9',
  jobOrderNo: 'SB801585', // If you change jobOrderNo when creating job order, also update to match 
};
