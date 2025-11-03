import { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object: Ex-BOE Filing (Docs > Bond > Ex-BOE Filing)
 *
 * Follows project POM standards (see SpaceCertificatePage for reference).
 */
export class ExBoeFilingPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to Docs > Bond > Ex-BOE Filing using the collapsed menu helper
   */
  async navigateToExBoeFiling(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile, consistent with Bond navigation
      buttonText: 'Bond',
      linkText: 'Ex-BOE Filing',
    });
  }

  /**
   * Clicks on Add New Item to start a fresh Ex-BOE filing
   */
  async startNewItem(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Add New Item' }));
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Select a BOE from the global searchbox overlay using BasePage helpers
   */
  async selectBoe(boeNo: string): Promise<void> {
    await this.fillSearchbox(/Select BOE/i, boeNo);
    await this.selectFromOverlayByCellText(new RegExp(`^${boeNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
  }

  /**
   * Fill Ex-BOE document details: Ex-BOE No and Ex BOE Date
   */
  async fillDocumentDetails(details: { exBoeNo: string; exBoeDateDay: string }): Promise<void> {
    // Ex-BOE No: click label then fill role=textbox by accessible name
    await this.clickElement(this.page.getByText('Ex-BOE No', { exact: false }).first());
    const exBoeInput = this.page.getByRole('textbox', { name: /Ex-BOE No\s*\*/i }).first();
    await this.clickElement(exBoeInput);
    await exBoeInput.fill(details.exBoeNo);

    // Ex BOE Date (auto-closing calendar): use setCustomDate helper (no explicit 'Set' click)
    await this.setCustomDate('Select Ex BOE Date', details.exBoeDateDay, 'role');
  }

  /**
   * Fill cargo/valuation numeric details
   */
  async fillCargoDetails(details: {
    nop: string;
    cargoWeightMt: string;
    grossVolCbm: string;
    assessableValue: string;
    dutyValue: string;
  }): Promise<void> {
    const { nop, cargoWeightMt, grossVolCbm, assessableValue, dutyValue } = details;

    await this.fillSpinbutton('NOP *', nop);
    await this.fillSpinbutton('Cargo Wt (In MT) *', cargoWeightMt);
    await this.fillSpinbutton('Gross Vol (In CBM) *', grossVolCbm);
    await this.fillSpinbutton('Assessable Value *', assessableValue);
    await this.fillSpinbutton('Duty Value *', dutyValue);
  }

  /**
   * Click Save and verify success toast appears, then dismiss it
   */
  async saveAndVerifyDocumentAdded(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Save' }));
    await this.waitForToastByText('Document has been added');
    await this.page.waitForLoadState('networkidle');
  }
}
