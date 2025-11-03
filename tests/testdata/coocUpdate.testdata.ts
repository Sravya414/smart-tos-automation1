/**
 * Testdata: COOC Update
 */
export interface CoocUpdateData {
  documentNo: string;
  coocNo: string;
  coocDateDay: string; 
}

export const defaultCoocUpdateData: CoocUpdateData = {
  documentNo: 'BOE379887',
  coocNo: '10',
  coocDateDay: new Date().getDate().toString(),
};
