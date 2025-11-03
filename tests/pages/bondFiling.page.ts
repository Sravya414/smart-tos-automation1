import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

export class BondPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async navigateToBondFiling(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile, per recorded flow
      buttonText: 'Bond',
      linkText: 'Bond Filing',
      // waitForURL could be added if there is a known route
    });
  }

  async clickAddNewItem(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Add New Item' }));
  }


  // ========== IGM Details ==========
  /**
   * Fills the IGM Details section
   */
  async fillIgmDetails(info: {
    igmNo: string;
    itemNo: string;
    subItemNo: string;
    igmDateDay: string; // e.g., '10'
    mblNo: string;
    mblDateDay: string; // e.g., '10'
    hblNo: string;
    hblDateDay: string; // e.g., '10'
    vesselName: string;
    pol: string; // e.g., 'ICTPL'
    shippingLine: string; // e.g., 'MAERSK LINE'
  }): Promise<void> {
    // Open/Focus IGM Details section
    const sectionHeader = this.page.getByText('IGM Details', { exact: false }).first();
    if (await sectionHeader.isVisible().catch(() => false)) {
      await sectionHeader.click();
    }

    // IGM No, Item No, Sub Item No
    await this.fillInput('IGM No', info.igmNo);
    // Use field IDs to avoid strict mode conflicts between Item and Sub Item inputs
    await this.fillInput('Item No', info.itemNo, { fieldId: 'itemNo' });
    await this.fillInput('Sub Item No', info.subItemNo, { fieldId: 'subItemNo' });

    // IGM Date (use placeholder textbox name as per app)
    await this.setCustomDate('Enter IGM Date', info.igmDateDay, 'role');

    // MBL No and Date
    await this.fillInput('MBL No', info.mblNo);
    await this.setCustomDate('Select MBL Date', info.mblDateDay, 'placeholder');

    // HBL No and Date
    await this.fillInput('HBL No', info.hblNo);
    await this.setCustomDate('Select HBL Date', info.hblDateDay, 'placeholder');

    // Vessel Name (searchbox select)
    await this.fillSearchbox(/Select Vessel/i, "??");
    await this.clickElement(this.page.getByText(new RegExp(`^\\s*${info.vesselName.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i')).first());

    // POL (type and select from overlay grid by header 'Location Name')
    await this.fillSearchbox(/Enter POL/i, info.pol);
    await this.selectFromOverlayGrid(/Location Name/i, new RegExp(`^\\s*${info.pol.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i'));

    // Shipping Line (type and select using overlay grid by header 'Customer Name')
    await this.fillSearchbox(/Select Shipping Line/i, info.shippingLine);
    await this.selectFromOverlayGrid(/Customer Name/i, new RegExp(`^\\s*${info.shippingLine.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i'));

    await this.page.waitForLoadState('networkidle');
  }

  // ========== Account Holder Details ==========
  /**
   * Fills the Account Holder Details section
   */
  async fillAccountHolderDetails(info: {
    accountHolder: string;
    cha: string;
    consignee: string;
    consigneeAddress: string;
    notifyParty: string;
    notifyPartyAddress: string;
  }): Promise<void> {
    // Open/Focus section
    const sectionHeader = this.page.getByText('Account Holder Details', { exact: false }).first();
    if (await sectionHeader.isVisible().catch(() => false)) {
      await sectionHeader.click();
    }

    // Account Holder
    await this.fillSearchbox(/Enter Account Holder/i, info.accountHolder);
    await this.selectFromOverlayGrid(/Name/i, new RegExp(`^\\s*${info.accountHolder.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i'));

    // CHA
    await this.fillSearchbox(/Enter CHA/i, info.cha);
    await this.selectFromOverlayGrid(/Name/i, new RegExp(info.cha.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&'), 'i'));

    // Consignee
    await this.fillSearchbox(/Enter Consignee/i, info.consignee);
    await this.selectFromOverlayGrid(/Name/i, new RegExp(`^\\s*${info.consignee.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i'));

    // Consignee Address (direct address dropdown under #consigneeAddressId)
    await this.page.locator('#consigneeAddressId').getByRole('textbox').click();
    await this.clickElement(this.page.getByText(info.consigneeAddress, { exact: false }).first());

    // Notify Party
    await this.fillSearchbox(/Enter Notify Party/i, info.notifyParty);
    await this.selectFromOverlayGrid(/Name/i, new RegExp(info.notifyParty.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&'), 'i'));

    // Notify Party Address
    await this.page.locator('#notifyPartyAddressId').getByRole('textbox').click();
    await this.clickElement(this.page.getByText(info.notifyPartyAddress, { exact: false }).first());

    await this.page.waitForLoadState('networkidle');
  }

  // ========== Item Details ==========
  /**
   * Fills the Item Details section
   */
  async fillItemDetails(info: {
    boeNo: string;
    boeDateDay: string; // e.g., '10'
    totalNop: string;
    grossWeightMt: string;
    grossVolCbm: string;
    importType: string; // e.g., 'LCL'
    assessableValue: string;
    dutyValue: string;
    cargoDescription: string;
    commoditySearch: string;
    commodityPick: string;
    packageType: string; // e.g., 'ICE BOX'
    doNo: string;
    doDateDay: string;
    deliveryModeFromDo: string; // e.g., 'Loaded Delivery'
  }): Promise<void> {
    // Open/Focus Item Details section
    await this.page.locator('#itemDetailsSection').getByText('Item Details', { exact: false }).click();
    console.log("Item Details BOE No======>>>>>>",info.boeNo);
    // BOE No and Date
    await this.fillInput('BOE No', info.boeNo, { exactLabel: true });
    await this.setCustomDate('Select BOE Date', info.boeDateDay, 'placeholder');

    // Totals - using common spinbutton helper
    await this.fillSpinbutton('Total NOP *', info.totalNop);
    // Gross Weight (In MT)
    await this.fillSpinbutton('Gross Weight (In MT) *', info.grossWeightMt);

    // Volume (In CBM)
    await this.fillSpinbutton('Volume (In CBM)', info.grossVolCbm);

    // Import Type (AntD select)
    await this.page.locator('nz-select-top-control').filter({ hasText: 'Select Import Type' }).click();
    await this.page.getByText(info.importType, { exact: true }).click();

    // Values
    // Assessable Value
    await this.fillSpinbutton('Assessable Value *', info.assessableValue);

    // Duty Value
    await this.fillSpinbutton('Duty Value *', info.dutyValue);

    // Cargo Description
    await this.fillInput('Cargo Description', info.cargoDescription);

    // Commodity selection via searchbox and list
    await this.fillSearchbox(/Enter Commodity Name/i, info.commoditySearch);
    await this.clickElement(this.page.getByText(new RegExp(`^\\s*${info.commodityPick.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&')}\\s*$`, 'i')).first());

    // Package Type selection
    await this.page.getByText('Package Type', { exact: true }).click();
    const packageTypeInput = this.page.getByRole('searchbox', { name: 'Enter Package Type' });
    await packageTypeInput.click();
    await packageTypeInput.fill(info.packageType);
    await this.page.getByText(info.packageType, { exact: true }).click();

    // DO No & DO Date
    await this.fillInput('DO NO', info.doNo);
    await this.setCustomDate('Select DO Date', info.doDateDay, 'placeholder');

    // Delivery Mode from DO (AntD select)
    await this.page.getByText('Delivery Mode from DO', { exact: false }).click();
    await this.page.locator('nz-select-top-control').filter({ hasText: 'Select Delivery Mode' }).click();
    await this.page.getByText(info.deliveryModeFromDo, { exact: true }).click();
  }

  /**
   * Adds a container to the item and performs allocation edits, then saves and verifies success.
   */
  async addContainerAndAllocate(info: {
    containerNo: string;
    allocationNop: string;
    allocationCargoWeight: string;
  }): Promise<void> {
    // Container search and select
    await this.fillInput('Search Containers', info.containerNo).catch(async () => {
      await this.page.getByRole('textbox', { name: 'Search Containers' }).fill(info.containerNo);
    });
    await this.clickElement(this.page.getByText(info.containerNo, { exact: true }).first());

    // Add New allocation row
    await this.page.getByRole('button', { name: '+ Add New' }).click();

    // Allocation table edits (best-effort selectors)
    const gridViewport = this.page.locator('.ag-center-cols-viewport');
    await gridViewport.evaluate(el => {
      el.scrollLeft = el.scrollWidth; // jump to max right
    });
    // Edit NOP cell
    await this.page.locator('.packageAllocation\\.nop_td .cell .content').dblclick().catch(() => {});
    const nopInput = this.page.getByPlaceholder('Enter value');
    await nopInput.fill(info.allocationNop);
    await nopInput.press('Enter');

    // Edit Cargo Weight cell
    await this.page.getByText('Cargo Weight').click();
    await this.page.getByRole('rowgroup').filter({ hasText: 'No20DV' }).first().click();
    await this.page.getByText('0', { exact: true }).first().dblclick();
    await this.page.getByRole('spinbutton', { name: 'Input Editor' }).fill(info.allocationCargoWeight);
  }

  /**
   * Clicks Save and verifies the "Item has been added" success message.
   */
  async saveAndVerifyItemAdded(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: 'Save' }));
    await this.waitForToastByText('Item has been added');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Updates Bonding Permission for a given BOE and verifies success toast.
   */
  async updateBondPermission(info: { boeNo: string; permissionNo: string }): Promise<void> {
    // Open Permission dialog
    await this.clickElement(this.page.getByRole('button', { name: 'Permission' }));
    // Search BOE using role=searchbox 'Select' (explicit exact locator)
    await this.fillSearchbox(/^Select$/i, info.boeNo);

    const exactBoePattern = new RegExp(`^${info.boeNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    await this.selectFromOverlayByCellText(exactBoePattern);

    // Enter Permission No.
    await this.fillInput('Enter Bonding Permission No.', info.permissionNo);

    // Save and verify success toast using Base helpers
    await this.clickElement(this.page.getByRole('button', { name: 'Save' }));
    await this.waitForToastByText('Successfully Updated bonding');
    await this.page.waitForLoadState('networkidle');
  }
}
