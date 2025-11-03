import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface InBondingJobOrderData {
  boeNo: string;
  warehouse: string;
}

export class BondJobOrderPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigateToBondJobOrders(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Operations',
      sectionNth: 3,
      buttonText: 'Job Orders',
      linkText: 'Bond',
    });
  }

  async startInBondingJobOrder(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Create Job Order' }));
    await this.clickElement(this.page.getByRole('listitem').filter({ hasText: 'In Bonding' }));
  }

  async startExBondingJobOrder(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Create Job Order' }));
    await this.clickElement(this.page.getByRole('listitem').filter({ hasText: 'Ex Bonding' }));
  }

  /**
   * Fill Ex Bonding details: select expected date and choose EXBOE for a given BOE No
   */
  async fillExBondingDetails(data: { expectedDateDay: string; boeNo: string }): Promise<void> {
    // Date
    const dateBox = this.page.locator('#expectedDate').getByRole('textbox', { name: 'Select Date' });
    await this.clickElement(dateBox);
    await this.pickCurrentMonthDayAndSet(data.expectedDateDay);

    // BOE No -> select EXBOE
    await this.fillSearchbox(/BOE No \*/i, data.boeNo);
    const exBoeText = `EX${data.boeNo}`; // e.g., BOE584883 -> EXBOE584883
    const exBoePattern = new RegExp(`^${exBoeText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    await this.clickElement(this.page.getByText(exBoePattern).first());
  }

  async fillBoeAndWarehouse(data: InBondingJobOrderData): Promise<void> {
    // BOE No
    await this.fillSearchbox(/BOE No \*/i, data.boeNo);
    const exactBoePattern = new RegExp(`^${data.boeNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    await this.selectFromOverlayByCellText(exactBoePattern);

    // Warehouse
    await this.fillSearchbox(/Warehouse \*/i, data.warehouse);
    await this.clickElement(
      this.page
        .getByText(
          new RegExp(`^\\s*${data.warehouse.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i')
        )
        .first()
    );
  }

  /**
   * Adds a service and configures vendor, equipment, and cargo for In Bonding JO
   */
  async addServicesForInBonding(options: {
    servicePick: string; // e.g., 'LCL_DESTUFF'
    vendor: string; // e.g., 'ALLCARGO TERMINALS PVT LTD'
    equipment: string; // e.g., 'FORKLIFTS'
    boeNo: string; // used to pick cargo like 'BOE123 (Container: ...'
  }): Promise<void> {
    const { servicePick, vendor, equipment, boeNo, } = options;

    // Add Services
    await this.clickElement(this.page.getByRole('button', { name: 'Add Services' }));

    // Select service
    await this.fillSearchbox(/Select service/i, servicePick);
    await this.clickElement(
      this.page.getByText(new RegExp(`^${servicePick.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')).first()
    );
    await this.page.waitForTimeout(2000);
    // Vendor selection
    await this.selectAntdFieldForCustomComponent('vendorId', vendor, 'id');

    // Equipment selection
    await this.selectAntdFieldForCustomComponent('Select Equipments', equipment, 'placeholder');

    // Cargo selection (open dropdown)
    await this.clickElement(
      this.page.locator('nz-select-top-control').filter({ hasText: 'Select Cargos' })
    );

    // Expect a full cargo display label (e.g., "BOE089940 (Container: KYQW3775940)") and match exactly
    const cargoPattern = new RegExp(`^\\s*${boeNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');

    // Prefer selecting from the overlay container for reliability
    const overlay = this.page.locator('.cdk-overlay-container').last();
    await overlay.getByText(cargoPattern).first().click();

    // Dismiss the visible overlay backdrop first (target the 'showing' one)
    const visibleBackdrop = this.page.locator('.cdk-overlay-backdrop.cdk-overlay-backdrop-showing').first();
    await visibleBackdrop.waitFor({ state: 'visible', timeout: 10000 });
    await visibleBackdrop.click();
    await this.page.locator('app-right-panel').getByRole('button', { name: 'Save' }).click();
  }

  /**
   * Clicks the main Save button and verifies the success toast "Successfully created".
   */
  async saveJobOrderAndVerifyCreated(): Promise<void> {
    // Click the main (footer) Save button, not the right-panel Save
    const mainSave = this.page.locator('button.btn.primary_button').filter({ hasText: 'Save' }).first();
    await this.clickElement(mainSave);
    await this.waitForToastByText('Successfully created');
    await this.page.waitForLoadState('networkidle');
  }
}
