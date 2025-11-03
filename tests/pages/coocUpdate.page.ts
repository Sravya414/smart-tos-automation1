import { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object: COOC Update (Docs > Bond > COOC Update)
 */
export class CoocUpdatePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to Docs > Bond > COOC Update using collapsed menu helper
   */
  async navigateToCoocUpdate(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile, consistent with Bond nav
      buttonText: 'Bond',
      linkText: 'COOC Update',
    });
  }

  /**
   * Search and select a document by number from the overlay
   */
  async selectDocument(documentNo: string): Promise<void> {
    await this.fillSearchbox(/Select Document/i, documentNo);
    await this.selectFromOverlayByCellText(new RegExp(`^${documentNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'));
  }

  /**
   * Click Add to proceed after selecting a document
   */
  async clickAdd(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Add' }));
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill COOC details: COOC No and COOC Date (auto-closing calendar supported)
   */
  async fillCoocDetails(details: { coocNo: string; coocDateDay: string }): Promise<void> {
    await this.fillInput('Enter COOC No.', details.coocNo);
    // Click NOP label to ensure the date field is in view/focused as per user flow
    await this.clickElement(this.page.getByText('NOP', { exact: true }).first());
    await this.clickElement(this.page.getByRole('textbox', { name: 'Select COOC Date.' }));
    await this.pickCurrentMonthDayAndSet(details.coocDateDay);
    await this.page.waitForTimeout(2000);
  }

  /**
   * Click Update and verify success toast
   */
  async updateAndVerify(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Update' }));
    await this.waitForToastByText('COOC updated successfully');
    await this.page.waitForLoadState('networkidle');
  }
}
