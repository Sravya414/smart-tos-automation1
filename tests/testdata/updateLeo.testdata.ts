// Test data for Update LEO

export interface UpdateLeoTestData {
  shippingBillNo: string;
  leoNo: string;
}

export const defaultUpdateLeoData: UpdateLeoTestData = {
  // NOTE: Replace with a real Shipping Bill created in your run, or override in spec.
  shippingBillNo: 'SB337111',
  leoNo: '12',
};

export function getUpdateLeoData(overrides: Partial<UpdateLeoTestData> = {}): UpdateLeoTestData {
  return { ...defaultUpdateLeoData, ...overrides } as UpdateLeoTestData;
}
