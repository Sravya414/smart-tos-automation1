import { Page } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object: Space Certificate (Docs > Bond > Space Certificate)
 *
 * Aligns with project POM standards used by other pages (e.g., LoginPage, BondPage).
 */
export class SpaceCertificatePage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate to Docs > Bond > Space Certificate using the collapsed menu helper
   */
  async navigateToSpaceCertificate(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile, consistent with Bond Filing navigation
      buttonText: 'Bond',
      linkText: 'Space Certificate',
    });
  }

  /**
   * Fill Space Certificate basic details: BOE No, Expected Bonding Date, Delivery Type
   */
  async fillSpaceCertificateDetails(info: {
    boeNo: string;
    expectedBondingDay: string; // e.g., '11'
    deliveryType: string; // e.g., 'Section 49'
    remarks: string;
  }): Promise<void> {
    // BOE No selection via searchbox (role-based) and direct text click
    await this.fillSearchbox(/BOE No\. \*/i, info.boeNo);
    await this.clickElement(this.page.getByText(new RegExp(`^${info.boeNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')).first());

    // Expected Bonding Date using helper that clicks day and then 'Set' (role-based)
    await this.clickElement(this.page.getByRole('textbox', { name: 'Select Expected Bonding Date' }));
    await this.pickCurrentMonthDayAndSet(info.expectedBondingDay);

    // Delivery Type (AntD select backed custom component with id="deliveryType")
    await this.selectAntdFieldForCustomComponent('deliveryType', info.deliveryType, 'id');

    // Remarks (use common fillInput helper; label-based locator)
    await this.fillInput('Remarks', info.remarks);
  }

  /**
   * Clicks Create and verifies the NOC success toast appears.
   */
  async createAndVerifyNocIssued(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Create', exact: true }));
    await this.waitForToastByText('Successfully issued NOC for');
    await this.page.waitForLoadState('networkidle');
  }
}
