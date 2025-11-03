export interface InBondingJobOrderData {
  boeNo: string;
  warehouse: string;
  servicePick: string;
  vendor: string;
  equipment: string;
  cargoDisplay: string; // Full cargo label shown in dropdown
}

export const defaultInBondingJobOrderData: InBondingJobOrderData = {
  // Use a BOE that exists in your environment
  boeNo: 'BOE089940',
  warehouse: 'WARM HOUSE',
  servicePick: 'LCL_DESTUFF',
  vendor: 'ALLCARGO TERMINALS PVT LTD',
  equipment: 'FORKLIFTS',
  cargoDisplay: 'BOE089940 (Container: KYQW3775940)'
};
