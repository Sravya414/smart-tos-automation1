// Test data for Export Job Order (Carting)

export interface ExportJobOrderData {
  jobType: string;
  warehouseName: string;
  shippingBillNo: string;
  truckNo: string;
  nop: number;
  grossWeight: number;
  serviceName: string;
  vendorName: string;
  equipment: string; 
  cargoDisplay: string; // e.g., 'SB073412 (Truck: 182)'
}

export const exportJobOrderData: ExportJobOrderData = {
  jobType: 'Carting',
  warehouseName: 'WARM HOUSE',
  shippingBillNo: 'SB801585', // If you change shippingBillNo, also update cargoDisplay to match and in exportGateIn testdata, this created in shipping bill test
  truckNo: 'TR14434', // If you change truckNo, also update cargoDisplay to match and in exportGateIn testdata
  nop: 3,
  grossWeight: 22,
  serviceName: 'Carting',
  vendorName: 'TEAM GLOBAL LOGISTICS PVT LTD-SCR',
  equipment: 'FORKLIFTS',
  cargoDisplay: 'SB801585 (Truck: TR14434)', // Derived from shippingBillNo and truckNo; update if either changes
};

// Stuffing-specific data
export interface ExportJobOrderStuffingData {
  jobType: 'Stuffing';
  expiryDay: string; // day number to click in date picker, e.g. '10'
  accountHolder: string;
  shippingBillNo: string;
  containerNo: string;
  vendorText: string; // e.g., 'TRANSTAR HANDLING AND'
  equipmentText: string; // e.g., '5MT FORKLIFT'
}

// Helper to compute next day's day-of-month as string (e.g., '10')
function getNextDayOfMonthString(): string {
  const now = new Date();
  const next = new Date(now);
  next.setDate(now.getDate() + 1);
  return String(next.getDate());
}

export const exportJobOrderStuffingData: ExportJobOrderStuffingData = {
  jobType: 'Stuffing',
  expiryDay: getNextDayOfMonthString(),
  accountHolder: 'EMU LINES PVT LTD',
  shippingBillNo: 'SB222830',
  containerNo: 'YRPF',
  vendorText: 'TRANSTAR HANDLING AND WAREHOUSING',
  equipmentText: '5MT FORKLIFT',
};
