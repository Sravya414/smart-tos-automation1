import { generateRandomNumber } from './utils';
export interface BondPermissionDetails {
  boeNo: string;
  permissionNo: string;
}

export const defaultBondPermissionDetails: BondPermissionDetails = {
  boeNo: 'BOE135696',
  permissionNo: generateRandomNumber(),
};
