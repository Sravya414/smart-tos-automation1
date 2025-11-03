import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

export interface ExportGateInData {
  cycle: string; 
  gateInMode: string; 
  truckNo: string;
  transporter: string; 
  truckType: string; 
  driverName: string; 
  driverLicenseNo: string; 
  jobOrderNo?: string; // e.g., SB792708
}

export class ExportGateInPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // Navigation to Operations > Gate In > Truck
  async navigateToGateInTruck(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Operations',
      sectionNth: 3, // 4th tile in collapsed sidebar
      buttonText: 'Gate In',
      linkText: 'Truck',
    });
  }

  // Fill Gate In (Truck) form using project helpers
  async fillGateInTruckForm(data: ExportGateInData): Promise<void> {
    // Cycle via reusable AntD nz-select helper
    await this.clickElement(this.page.getByText('Cycle*', { exact: true }));
    await this.selectFromAntdNzSelectNoBackdrop(/Select Cycle|Import|Export/i, data.cycle, 10000);

    // Gate-In Mode 
    await this.clickElement(this.page.getByText('Gate-In Mode*', { exact: true }));
    await this.selectFromAntdNzSelectNoBackdrop(/Select GateIn Mode/i, data.gateInMode, 10000);
    

    // Truck No
    await this.fillInput('Truck No*', data.truckNo);

    // Transporter
    await this.fillSearchbox(/select transporter/i, data.transporter);
    await this.clickElement(
      this.page.getByText(new RegExp(`^\\s*${data.transporter.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i')).first()
    );
    
    // Truck Type
    await this.fillSearchbox(/select truck type/i, data.truckType);
    await this.clickElement(
      this.page.getByText(new RegExp(`^\\s*${data.truckType.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i')).first()
    );

    // Driver Name
    await this.fillInput('Driver Name*', data.driverName);

    // Driver License No
    await this.fillInput('Driver License No*', data.driverLicenseNo);

    // Select Job Order using common search+grid helper
    await this.clickElement(this.page.getByText('Job Order No'));
    if (data.jobOrderNo) {
      await this.searchAndPickFromOverlayGrid(
        /select job order/i,
        data.jobOrderNo,
        /document/i,
        new RegExp(`^\\s*${data.jobOrderNo.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i')
      );
    }
    await this.page.waitForTimeout(2000);
  }

  /**
   * Submits the Gate In form, confirms the dialog, verifies success, and saves again.
   */
  async submitAndSaveGateIn(): Promise<void> {
    // Click primary Save
    await this.clickElement(this.page.getByRole('button', { name: /^save$/i }));

    // Confirm dialog
    const confirmDialogText = this.page.getByText(/Gate-In Confirmation/i).first();
    await confirmDialogText.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    await this.clickElement(this.page.getByRole('button', { name: /confirm/i }));

    // Success toast
    const successToast = this.page.locator('div').filter({ hasText: /Gate-in was successful/i }).nth(0);
    await successToast.waitFor({ state: 'visible', timeout: 15000 });
    await successToast.click().catch(() => {});
    // Some UIs show duplicated toasts; attempt second click non-blocking
    await this.page.locator('div').filter({ hasText: /Gate-in was successful/i }).nth(1).click().catch(() => {});
  }
}
