import { Page } from '@playwright/test';
import { BasePage } from './base.page';

export interface TallyCartingData {
  jobOrderNo: string; // e.g., SB467418
  truckNo: string; // e.g., TR354645
  warehouseName: string; // e.g., WARM HOUSE
  area: string; // e.g., '10'
}

export interface TallyStuffingData {
  shippingBillNo: string;
  containerNo: string;
  location: string; // e.g., ICTPL
  lineSealNo: string; // e.g., '9771921'
  containerSealNo: string; // e.g., '12345'
  // Add optional fields here later as needs evolve
}

// Minimal input for In-Bond Tally
export interface InBondTallyInput {
  shippingBillNo: string;
  containerNo: string;
}

export class TallyPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Clicks Save and confirms the standard success toast for Tally flows.
   */
  private async saveTallyAndConfirmSuccess(timeout: number = 15000): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: /^save$/i }));
    const successToast = this.page.getByText('Tally saved successfully').first();
    await successToast.waitFor({ state: 'visible', timeout });
    await successToast.click().catch(() => {});
  }

  // Perform Add Tally for In-Bond (Stuffing) up to the Activity End Time label
  async addInBondTally(data: InBondTallyInput): Promise<void> {
    // Click Add Tally
    await this.clickElement(this.page.getByRole('button', { name: /add\s*tally/i }));

    // Search by SB number in JO No/IGM Item No field using common helper
    await this.clickElement(this.page.getByText(/JO\s*No\/IGM\s*item\s*No/i));
    await this.searchAndPickFromOverlayGrid(
      /Enter Job Order No\/IGM Item No/i,
      data.shippingBillNo,
      /document/i
    );

    // Select Container
    await this.selectAntdFieldForCustomComponent('Select Container', data.containerNo, 'placeholder');

    // Run Search
    await this.clickElement(this.page.getByRole('button', { name: /search/i }));

    // Activity End Time block using BasePage helpers
    await this.clickElement(this.page.getByText('Activity End Time', { exact: true }));
    const endTimeTextbox = this.page.locator('#endTime').getByRole('textbox', { name: /select a date/i });
    await this.clickElement(endTimeTextbox);
    const today = new Date();
    await this.pickCurrentMonthDayAndSet(today.getDate().toString());

    // Enter Area
    await this.page.getByPlaceholder('Enter Area').click();
    await this.page.getByPlaceholder('Enter Area').fill('10');
    await this.page.waitForTimeout(2000);
    await this.saveTallyAndConfirmSuccess();
  }

  // Navigate: Operations > Tally > Import
  async navigateToTally(): Promise<void> {
    await this.navigateToSection('Operations', 'Tally');
    // Click the Import tab/link (second occurrence as per codegen), with a safer first() if only one
    // const importLink = this.page.getByRole('link', { name: /^Import$/i }).nth(1);
    // const exists = await importLink.count().catch(() => 0);
    // await this.clickElement(exists ? importLink : this.page.getByRole('link', { name: /^Import$/i }).first());
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Minimal: Clicks Add Tally and selects a JO/IGM Item No by value, focusing the 'Container' column first.
   * Mirrors the requested steps but uses project helpers for reliability.
   */
  async addTallySelectJoOrIgm(joOrIgmNo: string): Promise<void> {
    // Click Add Tally
    await this.clickElement(this.page.getByRole('button', { name: /add\s*tally/i }));

    // First type into the searchbox name
    await this.fillSearchbox(/Enter Job Order No\/IGM Item No/i, joOrIgmNo);

    await this.clickElement(this.page.getByText(joOrIgmNo).first());
    await this.page.waitForTimeout(2000);
  }

  /**
   * Complete Import Tally details after selecting JO/IGM
   * - Checks the first "Select item" checkbox
   * - Sets Seal Cut Date, Start Time, End Time using date picker helper
   * - Fills numeric fields (Examination %, NOP Examined, Weight Examined, Volume Examined %)
   * - Selects Condition
   * - Fills Remarks and saves
   */
  async completeImportTallyDetails(data: {
    day: string; // e.g., '19'
    examinationPct: string;
    nopExamined: string;
    weightExamined: string;
    volumeExaminedPct: string;
    condition: string; // e.g., 'Sound'
    remarks: string;
  }): Promise<void> {
    // Check the "Select item" checkbox
    await this.page.getByRole('checkbox', { name: /select item/i }).check();

    // Seal Cut Date
    const sealCutTextbox = this.page.locator('#sealCutDate').getByRole('textbox', { name: /select/i });
    await this.clickElement(sealCutTextbox);
    await this.pickCurrentMonthDayAndSet(data.day);

    // Start Time
    const startTimeTextbox = this.page.locator('#startTime').getByRole('textbox', { name: /select/i });
    await this.clickElement(startTimeTextbox);
    await this.pickCurrentMonthDayAndSet(data.day);

    // End Time
    const endTimeTextbox = this.page.locator('#endTime').getByRole('textbox', { name: /select/i });
    await this.clickElement(endTimeTextbox);
    await this.page.waitForLoadState('networkidle');
    await this.pickCurrentMonthDayAndSet(data.day);

    // Numeric fields
    await this.fillInput('Examination (%)', data.examinationPct);
    await this.fillInput('NOP Examined', data.nopExamined);
    await this.fillInput('Weight Examined', data.weightExamined);
    await this.fillInput('Volume Examined %', data.volumeExaminedPct);

    const conditionBox = this.page.locator('#condition').getByRole('textbox').first();
    await this.clickElement(conditionBox);
    await this.clickElement(this.page.getByText(data.condition).first());

    // Remarks
    await this.fillInput('Remarks', data.remarks);
    await this.saveTallyAndConfirmSuccess();
  }

  // Perform Add Tally flow for Carting Job Order (full flow)
  async addTallyCarting(data: TallyCartingData): Promise<void> {
    // Click Add Tally
    await this.clickElement(this.page.getByRole('button', { name: /add\s*tally/i }));

    // JO No/IGM item No selection via common helper
    await this.clickElement(this.page.getByText(/JO\s*No\/IGM\s*item\s*No/i));
    await this.searchAndPickFromOverlayGrid(
      /Enter Job Order No\/IGM Item No/i,
      data.jobOrderNo,
      /document/i
    );

    // Select Truck
    await this.selectFromAntdNzSelectNoBackdrop(/Select Truck/i, data.truckNo, 10000);

    // Search
    await this.clickElement(this.page.getByRole('button', { name: /search/i }));

    // Activity End Time -> open date/time picker, pick day and Set via BasePage helper
    await this.clickElement(this.page.getByText('Activity End Time', { exact: true }));
    const endTimeTextbox = this.page.locator('#endTime').getByRole('textbox', { name: /select a date/i });
    await endTimeTextbox.click();
    const today = new Date();
    await this.pickCurrentMonthDayAndSet(today.getDate().toString());
    await this.page.waitForTimeout(2000);

    // Warehouse selection (via common search+grid helper)
    await this.clickElement(this.page.getByText('Warehouse', { exact: true }));
    await this.searchAndPickFromOverlayGrid(
      /select warehouse/i,
      data.warehouseName,
      /name/i,
      new RegExp(`^${data.warehouseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    );

    // Area (use BasePage helper similar to ShippingBillPage NOP handling)
    await this.fillInput('Area', data.area);
    await this.page.waitForTimeout(2000);
    await this.saveTallyAndConfirmSuccess();
    await this.page.waitForTimeout(2000);
  }

  // Perform Add Tally flow for Stuffing Job Order (only Shipping Bill No required)
  async addTallyStuffing(data: TallyStuffingData): Promise<void> {
    // Click Add Tally
    await this.clickElement(this.page.getByRole('button', { name: /add\s*tally/i }));

    // Search by SB number in JO No/IGM Item No field using common helper
    await this.clickElement(this.page.getByText(/JO\s*No\/IGM\s*item\s*No/i));
    await this.searchAndPickFromOverlayGrid(
      /Enter Job Order No\/IGM Item No/i,
      data.shippingBillNo,
      /Document/i
    );

    // Select Container
    await this.selectFromAntdNzSelectNoBackdrop(/Select Container/i, data.containerNo, 10000);


    // Run Search
    await this.clickElement(this.page.getByRole('button', { name: /search/i }));
    
    // Activity End Time block (click the label inside the validation container)
    const endTimeLabel = this.page
      .locator('div')
      .filter({ hasText: /^Activity Start TimeActivity End Time is required$/ })
      .locator('label');
    await this.clickElement(endTimeLabel);
    const endTimeTextbox = this.page.locator('#endTime').getByRole('textbox', { name: /select a date/i });
    await endTimeTextbox.click();
    const today = new Date();
    await this.pickCurrentMonthDayAndSet(today.getDate().toString());
    await this.page.waitForTimeout(2000);

    // Location via generic 'Select' searchbox (use BasePage.fillSearchbox)
    await this.fillSearchbox(/^select$/i, data.location);
    await this.clickElement(this.page.getByText(new RegExp(`^${data.location.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')).first());

    // Line Seal No.
    await this.clickElement(this.page.getByText('Line Seal No.', { exact: true }));
    const lineSealBox = this.page.getByRole('textbox', { name: /Line\s*Seal\s*No\.\s*\*/i }).first();
    await lineSealBox.click();
    await lineSealBox.fill(data.lineSealNo);
    
    // Container Seal No.
    await this.clickElement(this.page.getByText('Container Seal No.', { exact: true }));
    const containerSealBox = this.page.getByRole('textbox', { name: /Container\s*Seal\s*No\.\s*\*/i }).first();
    await containerSealBox.click();
    await containerSealBox.fill(data.containerSealNo);
    
    await this.saveTallyAndConfirmSuccess();
  }
}
