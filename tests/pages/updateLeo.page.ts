import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface UpdateLeoData {
  shippingBillNo: string;
  leoNo: string; // e.g., '12'
}

export class UpdateLeoPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Navigate: Docs > Shipping Bill
  async navigateToShippingBill(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3,
      buttonText: 'Export',
      linkText: 'Shipping Bill',
    });
  }

  // Run Update LEO flow per provided script
  async updateLeo(data: UpdateLeoData): Promise<void> {
    // Click Update Leo
    await this.clickElement(this.page.getByRole('button', { name: /update\s*leo/i }));

    // Search and add shipping bill (type in searchbox then click matching cell in overlay)
    await this.fillSearchbox(/search and add shipping bills/i, data.shippingBillNo);
    await this.selectFromOverlayByCellText(new RegExp(`^${data.shippingBillNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));
    await this.clickElement(this.page.getByRole('button', { name: /^add$/i }));

    // Fill LEO No in the row
    const rowBySB = this.page.getByRole('row', { name: new RegExp(`${data.shippingBillNo}.*`, 'i') });
    await this.clickElement(rowBySB.getByPlaceholder('Enter Leo No'));
    await rowBySB.getByPlaceholder('Enter Leo No').fill(data.leoNo);

    // Enter Date -> open date picker, pick day and Set via BasePage helper
    await this.clickElement(rowBySB.getByPlaceholder('Enter Date'));
    const today = new Date();
    await this.pickCurrentMonthDayAndSet(today.getDate().toString());
    await this.page.waitForTimeout(2000);
    // Save and toast
    await this.clickElement(this.page.getByRole('button', { name: /^save$/i }));
    const successToast = this.page.getByText('LEO updated successfully').first();
    await successToast.waitFor({ state: 'visible', timeout: 15000 });
    await successToast.click().catch(() => {});
  }
}
