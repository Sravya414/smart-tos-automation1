/**
 * Item Filing Page Object Model
 * 
 * @file Defines the ItemFilingPage class for interacting with the Item Filing interface
 * @module tests/pages/itemFiling.page
 * 
 * @description
 * This page object model provides methods to interact with the Item Filing interface,
 * including form filling, container management, and form submission.
 * 
 * @version 2.0.0
 * @lastModified 2025-08-10
 */

import { expect, Page } from '@playwright/test';
import { IgmDetails, AccountHolderDetails, ItemDetails, ItemFilingData, ContainerData } from '../testdata/itemFiling.testdata';
import { BasePage } from './base.page';

/**
 * Page Object Model for the Item Filing interface
 */
export class ItemFilingPage extends BasePage {
  /**
   * Creates an instance of ItemFilingPage
   * @param page - Playwright Page object
   */
  constructor(page: Page) {
    super(page);
  }

  // ========== Public Methods ==========

  /**
   * Navigates to the Item Filing page
   */
  async navigateToItemFiling(): Promise<void> {
    // await this.navigateToSection('Docs', 'Item Filing');
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile
      buttonText: 'Import',
      linkText: 'Item Filing',
    });
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Starts a new item form
   */
  async startNewItem(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: /add\s*new\s*item/i }));
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fills in the IGM Details section
   * @param igmDetails - Object containing IGM details
   */
  async fillIgmDetails(igmDetails: IgmDetails): Promise<void> {
    // Required fields
    await this.fillInput('IGM No', igmDetails.igmNo, { fieldId: 'igmNo' });
    await this.fillInput('Item No', igmDetails.itemNo.toString(), { fieldId: 'itemNo' });
    await this.fillInput('Sub Item No', igmDetails.subItemNo.toString(), { fieldId: 'subItemNo' });

    // Optional fields
    if (igmDetails.igmDate) {
      await this.setCustomDate('IGM Date', igmDetails.igmDate);
    }

    if (igmDetails.vesselName) {
      // Special handling for Vessel Name to ensure exact match
      const vesselSearch = this.page.getByRole('searchbox', { name: 'Select Vessel' });
      await vesselSearch.click();
      await vesselSearch.fill(igmDetails.vesselName);
      await this.page.getByText(igmDetails.vesselName, { exact: true }).first().click();
    }

    if (igmDetails.mblNo) {
      await this.fillInput('MBL No', igmDetails.mblNo);
    }

    if (igmDetails.mblDate) {
      await this.setCustomDate('MBL Date', igmDetails.mblDate);
    }

    if (igmDetails.hblNo) {
      await this.fillInput('HBL No', igmDetails.hblNo);
    }

    if (igmDetails.hblDate) {
      await this.setCustomDate('HBL Date', igmDetails.hblDate);
    }
  }

  /**
   * Fills account holder details section with provided information
   * @param details - Account holder details to fill
   */
  async fillAccountHolderDetails(details: AccountHolderDetails): Promise<void> {
    console.log(details);
    // Wait for the section to be visible using a more flexible selector
    const sectionHeader = this.page.locator('.account_holder_details_form .section_title', {
      hasText: 'Account Holder Details'
    });

    await sectionHeader.scrollIntoViewIfNeeded();
    await expect(sectionHeader).toBeVisible();
console.log("details",details.accountHolder)
    // Required fields using selectAutocomplete with proper placeholders
    if (details.accountHolder) {
      await this.selectAutocomplete('Account Holder', details.accountHolder, 'Enter Account Holder', 'accountHolderId');
    }

    if (details.cha) {
      await this.selectAutocomplete('CHA', details.cha, 'Enter CHA', 'chaId');
    }

    if (details.consignee) {
      await this.selectAutocomplete('Consignee', details.consignee, 'Enter Consignee', 'consigneeId');
    }

    if (details.notifyParty) {
      await this.selectAutocomplete('Notify Party', details.notifyParty, 'Enter Notify Party', 'notifyPartyId');
    }

    // Optional fields with address information
    if (details.importerFromIgm) {
      await this.fillInput('Importer from IGM', details.importerFromIgm, { 
        fieldId: 'importerFromIgm'
      });
    }
    
    if (details.importerAddressFromIgm) {
      await this.fillInput('Importer Address from IGM', details.importerAddressFromIgm, {
        fieldId: 'importerAddressFromIgm'
      });
    }
    
    // For multi-select fields
    if (details.consigneeAddress) {
      await this.selectAntdFieldForCustomComponent('consigneeAddressId', details.consigneeAddress);
    }
    
    if (details.notifyPartyAddress) {
      await this.selectAntdFieldForCustomComponent('notifyPartyAddressId', details.notifyPartyAddress);
    }
  }

  /**
   * Fills item details section
   * @param details - Item details to fill
   */
  async fillItemDetails(details: ItemDetails, nop?: number, deliveryModeFromDO?: string): Promise<void> {
    const sectionHeader = this.page.locator('.item_details_form .section_title', {
      hasText: 'Item Details'
    });

    await sectionHeader.scrollIntoViewIfNeeded();
    await expect(sectionHeader).toBeVisible();
    if (details.boeNo) {  
    await this.fillInput('BOE No', details.boeNo, { fieldId: 'boeNo' });
    }
    if (details.boeDate) {
    await this.setCustomDate('BOE Date', details.boeDate);
    }

    // Optional fields
    if (details.packageType) {
      await this.selectAutocomplete('Package Type', details.packageType, 'Enter Package Type', 'packageTypeId');
    }

    if (details.smtpMovement) {
      await this.toggleSwitch('SMTP', details.smtpMovement);
    }

    if (nop !== undefined) {
      await this.fillInput('Total NOP', nop.toString(), { fieldId: 'numberOfPackages' });
    }

    if (details.hazardous) {
      await this.toggleSwitch('Hazardous', details.hazardous);
    }

    if (details.volume) {
      await this.fillInput('Volume (In CBM)', details.volume.toString(), { fieldId: 'grossVolume' });
    }

    if (details.grossWeight) {
      await this.fillInput('Gross Weight (In MT)', details.grossWeight.toString(), { fieldId: 'grossWeight' });
    }

    if (details.dpd) {
      await this.toggleSwitch('DPD', details.dpd);
    }

    if (details.importType) {
      await this.selectAntdFieldForCustomComponent('importType', details.importType);
    }
    

    if (details.assessableValue) {
      await this.fillInput('Assessable Value', details.assessableValue.toString(), { fieldId: 'assessableValue' });
    }

    if (details.dutyValue) {
      await this.fillInput('Duty Value', details.dutyValue.toString(), { fieldId: 'dutyValue' });
    }

    if (details.goodsDescription !== undefined) {
      await this.fillInput('Cargo Description', details.goodsDescription, { fieldId: 'goodsDescription' });
    }

    if (details.commodity) {
    await this.selectAutocomplete('Commodity', details.commodity, 'Enter Commodity Name', 'commodityId');
  }

  // Handle examination type if provided
  if (details.examinationType) {
    await this.page.getByText('Examination type').click();
    await this.page.getByText('RMS').click();
    await this.page.getByText(details.examinationType).click();
  }  
  
  // Handle Delivery Mode from DO if provided via container overrides
  if (deliveryModeFromDO) {
    // Map various override values to UI options
    const mode = deliveryModeFromDO.toLowerCase();
    const option = mode.includes('loaded') ? 'Loaded Delivery' : 'Destuff Delivery';

    // Open the Delivery Mode from DO control and select the mapped option
    await this.page.getByText('Delivery Mode from DO').click();
    await this.page.locator('#deliveryModeFromDO').getByRole('textbox').click();
    await this.page.getByText(option, { exact: true }).first().click();
  }
  }

  
  /**
 * Searches for a container in the container search field
 * @param containerNumber - The container number to search for
 */
async searchContainer(containerNumber: string): Promise<void> {
  try {
    // NOTE: The following block is an alternative legacy flow for searching/adding a container.
    // It is intentionally kept (commented out) for potential reuse or fallback in the future.
    // If the current overlay-based selection becomes unstable, consider enabling and adapting this flow.
    // // Search for container
    //  const searchInput = this.page.getByPlaceholder('Search Containers');
    //  await searchInput.fill(containerNumber);
    //  await this.page.waitForTimeout(1000); // Increased timeout for search results
     
    //  // Wait for and click the container in search results
    //  const containerCell = this.page.getByRole('cell', { name: containerNumber }).first();
    //  await containerCell.waitFor({ state: 'visible', timeout: 10000 });
    //  await containerCell.click();
     
    //  // Click Add New button
    //  const addNewButton = this.page.getByRole('button', { name: '+ Add New' }).first();
    //  await addNewButton.waitFor({ state: 'visible', timeout: 10000 });
    //  await addNewButton.click();
    //  await this.page.waitForTimeout(1000);
   
    await this.clickElement(this.page.getByText('Add Container').first());
    await this.dblclickElement('.containerNo_td');
    await this.fillSearchbox(/^Select$/i, containerNumber);
    const exact = new RegExp(`^${containerNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    await this.selectFromOverlayByCellText(exact);
  } catch (error) {
    console.error(`[ERROR] Error in searchContainer: ${error.message}`);
    throw error;
  }
}  

  /**
   * Updates the container details in the item filing form
   * @param containerNumber - The container number to update
   * @param nop - Number of packages
   * @param cargoWeight - Cargo weight in MT
   * @param imdgClass - IMDG class for hazardous materials
   * @param unNo - UN number for hazardous materials
   */
  async updateContainerDetails(containerNumber: string, nop: number, cargoWeight: number, imdgClass: string, unNo: string): Promise<void> {
    try {
      
      // First, ensure the container is selected in the grid
      const containerCell = this.page.getByRole('gridcell', { name: containerNumber, exact: true }).first();
      await containerCell.waitFor({ state: 'visible', timeout: 15000 });
      await containerCell.click();
      
      // Wait a moment for the row to be fully selected
      await this.page.waitForTimeout(1000);
      
      // Get the row using the container number
      const containerRow = this.page.locator('.ag-center-cols-container .ag-row')
        .filter({ has: containerCell });
      
      // Click the container number to ensure the row is focused
      await containerCell.click();
      
      // Update IMDG Class
      await this.page.getByRole('columnheader', { name: 'IMDG Class' }).locator('div').nth(3).click();
      const imdgCell = containerRow.locator('.imdgClass_td').first();
      await imdgCell.dblclick();
      const imdgInput = this.page.getByRole('textbox', { name: 'Enter value' }).first();
      await imdgInput.fill(imdgClass);
      await imdgInput.press('Enter');
      await this.page.waitForTimeout(500);

      // Update UN No
      await this.page.getByRole('columnheader', { name: 'UN No' }).locator('div').nth(3).click();
      await this.page.getByRole('columnheader', { name: 'UN No' }).click();
      const unNoCell = containerRow.locator('.unNo_td > app-tos-table-td > .cell > .content').first();
      await unNoCell.dblclick();
      const unNoInput = this.page.getByRole('textbox', { name: 'Enter value' }).first();
      await unNoInput.fill(unNo);
      await unNoInput.press('Enter');
      await this.page.waitForTimeout(500);

      await containerCell.click();
      
      const gridViewport = this.page.locator('.ag-center-cols-viewport');
      await gridViewport.evaluate(el => {
        el.scrollLeft = el.scrollWidth; // jump to max right
      });
      // Wait for the NOP cell to be ready
      const nopCell = containerRow.locator('.packageAllocation\\.nop_td').first();
      await nopCell.waitFor({ state: 'visible', timeout: 10000 });
      
      // Double click to edit NOP
      await nopCell.dblclick();
      
      // Wait for the input field to appear and fill it
      const nopInput = this.page.getByPlaceholder('Enter value').first();
      await nopInput.waitFor({ state: 'visible', timeout: 10000 });
      await nopInput.fill(nop.toString());
      
      // Press Enter to save NOP
      await nopInput.press('Enter');
      
      // Wait for the NOP update to complete
      await this.page.waitForTimeout(500);
      
      
      // Update Cargo Weight using the successful sequence
      
      // Click on Cargo Weight header to ensure focus
      await this.page.getByRole('columnheader', { name: 'Item Weight' }).locator('div').nth(3).click();
      await this.page.getByText('Item Weight').click();
      
      // Get the weight cell and perform the click sequence
      const weightCell = this.page.locator('.packageAllocation\\.weight_td > app-tos-table-td > .cell > .content');
      await weightCell.waitFor({ state: 'visible', timeout: 10000 });
      
      // Click sequence to ensure proper focus
      await weightCell.click();
      await weightCell.click();
      await weightCell.dblclick();
      
      // Fill the weight input
      const weightInput = this.page.getByRole('spinbutton', { name: 'Input Editor' }).first();
      await weightInput.waitFor({ state: 'visible', timeout: 10000 });
      await weightInput.fill(cargoWeight.toString());
      
      
      // Press Enter to save weight
      await weightInput.press('Enter');
      
      await this.page.waitForTimeout(1000); // Small delay for UI to update
    } catch (error) {
      throw error;
    }
  }

  /**
   * Saves the item form
   */
  async saveItem(): Promise<void> {
    await this.page.getByRole('button', { name: /save/i }).click();
    // try {
    //   await this.page.getByRole('button', { name: /confirm/i }).click({ timeout: 1000 });
    // } catch (error) {
    //   console.error('Failed to confirm save:', error);
    // }

  }

  /**
   * Verifies that the save was successful by checking for a success message and closes the toast
   */
  async verifySuccessMessage(): Promise<void> {
    await expect(this.page.getByText(/item has been added successfully!/i)).toBeVisible();
    // Close the success toast
    await this.page.locator('app-toaster app-svg-icon').nth(1).click();
  }
}
