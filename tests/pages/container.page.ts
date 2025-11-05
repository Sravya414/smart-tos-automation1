/**
 * Container Management Page Object Model
 * 
 * @file Handles container management functionality
 * @module tests/pages/container.page
 * 
 * @description
 * Provides methods to interact with the container management page including:
 * - Viewing and editing container details
 * - Managing container attributes and status
 * - Handling form submissions and validations
 * - Container gate-in operations
 * 
 * @version 1.1.0
 * @lastModified 2025-08-08
 */

import { Page, expect, Locator } from '@playwright/test';
import { ContainerDetails } from '../testdata/container.testdata';
import { BasePage } from './base.page';
import { getTodaysDay } from '../testdata/utils';

export class ContainerPage extends BasePage {
  // Form fields
  private readonly containerNumber: Locator;
  private readonly shippingLine: Locator;
  private readonly isoCode: Locator;
  private readonly size: Locator;
  private readonly type: Locator;
  private readonly vessel: Locator;
  private readonly primaryCustomer: Locator;
  private readonly secondaryCustomer: Locator;
  private readonly tareWeight: Locator;
  private readonly nop: Locator;
  private readonly cargoWeight: Locator;
  private readonly reefrPluggedIn: Locator;
  private readonly odc: Locator;
  private readonly dpd: Locator;
  private readonly hazardous: Locator;
  private readonly imdgClass: Locator;
  private readonly unNo: Locator;
  private readonly lineSealNo: Locator;
  private readonly scanType: Locator;
  private readonly importType: Locator;
  private readonly deliveryMode: Locator;
  private readonly condition: Locator;

  // Action buttons
  private readonly cancelButton: Locator;
  private readonly updateButton: Locator;

  // Gate-in specific locators
  private readonly operationsMenu: Locator;
  private readonly gateInMenu: Locator;
  private readonly containersOption: Locator;
  private readonly gateInModeSelect: Locator;
  private readonly cycleSelect: Locator;
  private readonly trailerNoInput: Locator;
  private readonly submitButton: Locator;
  private readonly confirmButton: Locator;
  private readonly sectionTitle: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize form field locators
    this.containerNumber = this.getFormField('containerNumber');
    this.shippingLine = this.getFormField('shippingLine');
    this.isoCode = this.getFormField('isoCode');
    this.size = this.getFormField('size');
    this.type = this.getFormField('type');
    this.vessel = this.getFormField('vessel');
    this.primaryCustomer = this.getFormField('primaryCustomer');
    this.secondaryCustomer = this.getFormField('secondaryCustomer');
    this.tareWeight = this.getFormField('tareWeight');
    this.nop = this.getFormField('nop');
    this.cargoWeight = this.getFormField('cargoWeight');
    this.reefrPluggedIn = this.page.locator('input[formcontrolname="reefrPluggedIn"]');
    this.odc = this.page.locator('input[formcontrolname="odc"]');
    this.dpd = this.page.locator('input[formcontrolname="dpd"]');
    this.hazardous = this.page.locator('input[formcontrolname="hazardous"]');
    this.imdgClass = this.page.locator('input[formcontrolname="imdgClass"]');
    this.unNo = this.page.locator('input[formcontrolname="unNo"]');
    this.lineSealNo = this.page.locator('input[formcontrolname="lineSealNo"]');
    this.scanType = this.page.locator('select[formcontrolname="scanType"]');
    this.importType = this.page.locator('select[formcontrolname="importType"]');
    this.deliveryMode = this.page.locator('select[formcontrolname="deliveryMode"]');
    this.condition = this.page.locator('select[formcontrolname="condition"]');

    // Action buttons
    this.cancelButton = this.page.getByRole('button', { name: /cancel/i });
    this.updateButton = this.page.getByRole('button', { name: /update/i });

    // Initialize gate-in specific locators
    this.operationsMenu = this.page.locator('.nav .menu_text', { hasText: 'Operations' });
    this.gateInMenu = this.page.getByText('Gate In').first();
    this.containersOption = this.page.getByText('Container').first();
    this.gateInModeSelect = this.page.locator('select[formcontrolname="gateInMode"]');
    this.cycleSelect = this.page.getByLabel('Cycle*', { exact: true });
    this.trailerNoInput = this.page.getByRole('textbox', { name: 'Trailer No*' });
    this.submitButton = this.page.getByRole('button', { name: /save/i });
    this.confirmButton = this.page.getByRole('button', { name: 'Confirm' });
    this.sectionTitle = this.page.locator('.header-content .header-text .section-title');
  }

  /**
   * Navigate to container edit page
   * @param containerId - The ID of the container to edit
   */
  async navigateTo(containerId: string): Promise<void> {
    await this.navigateToPath(`/manage-inventory/containers/edit/${containerId}`);
    await this.verifyPageLoaded();
  }

  /**
   * Verify the container page is loaded
   */
  async verifyPageLoaded(): Promise<void> {
    await expect(this.page).toHaveTitle(/Edit Container/);
    await expect(this.containerNumber).toBeVisible();
    await expect(this.updateButton).toBeVisible();
  }

  /**
   * Fill trailer details section
   * @param details - Trailer details object
   */
  async fillTrailerDetails(details: {
    inspectionType: string;
    trailerNo: string;
    transporter: string;
    trailerType: string;
    driverName: string;
    driverLicense: string;
  }): Promise<void> {
    console.log(details);
    // Fill trailer number
    console.log("Trailer No=======>>>>>>> ", details.trailerNo);
    await this.fillInput('Trailer No', details.trailerNo);

    // Select transporter
    await this.selectAutocomplete('Transporter', details.transporter);

    // Select trailer type
    await this.selectAutocomplete('Trailer Type', details.trailerType);

    // Select inspection type
    await this.clickElement(this.page.getByText('Inspection Type*', { exact: true }));
      // Use shared helper that does not click backdrop after selecting
      await this.selectFromAntdNzSelectNoBackdrop(/Select Inspection Type|On Ground/i, details.inspectionType, 10000);

    // Fill driver details
    await this.fillInput('Driver Name', details.driverName);
    await this.fillInput('Driver License No', details.driverLicense);
  }

  /**
   * Fill container details form with provided data
   * @param containerData - Container details to fill
   */
  async fillContainerDetails(containerData: ContainerDetails): Promise<void> {
    
      // Handle container number
      if (containerData.containerNumber) {
        await this.selectAutocomplete('Container No', containerData.containerNumber);
      }

      // Handle account holder
      if (containerData.accountHolder) {
        await this.selectAutocomplete('Account Holder', containerData.accountHolder);
      }

      // Handle shipping line
      if (containerData.shippingLine) {
        await this.selectAutocomplete('Shipping Line', containerData.shippingLine);
      }

      // Handle vessel
      if (containerData.vessel) {
        await this.selectAutocomplete('Vessel', containerData.vessel);
      }

      // Handle ISO Code
      if (containerData.isoCode) {
        await this.selectAutocomplete('ISO Code', containerData.isoCode, 'Select', 'isoCode');
      }

      // // Handle size and type
      // if (containerData.size) {
      //   await this.selectOption('Size', containerData.size);
      // }
      // if (containerData.type) {
      //   await this.selectOption('Type', containerData.type);
      // }

      // Handle customers
      if (containerData.primaryCustomer) {
        await this.selectAutocomplete('Primary Customer', containerData.primaryCustomer);
      }
      if (containerData.secondaryCustomer) {
        await this.selectAutocomplete('Secondary Customer', containerData.secondaryCustomer);
      }

      // Handle weights
      if (containerData.tareWeight) {
        await this.fillInput('Tare Weight', containerData.tareWeight.toString());
      }
      // if (containerData.cargoWeight) {
      //   await this.fillInput('Cargo Weight', containerData.cargoWeight.toString());
      // }
      // if (containerData.grossWeight) {
      //   await this.fillInput('Gross Weight', containerData.grossWeight.toString());
      // }

      // Handle seals
      if (containerData.lineSealNo) {
        await this.fillInput('Line Seal No', containerData.lineSealNo);
      }
      if (containerData.physicalSeal) {
        await this.fillInput('Physical Seal', containerData.physicalSeal);
      }

      // Handle EIR details
      if (containerData.eirNo) {
        await this.fillInput('EIR No', containerData.eirNo);
      }
      if (containerData.eirDate) {
        const eirDateInput = this.page.getByRole('textbox', { name: /EIR Date/i }).first();
        await this.clickElement(eirDateInput);
        await this.pickCurrentMonthDayAndSet(containerData.eirDate);
      }

      // Handle scan type and status
      if (containerData.scanType) {
        await this.clickElement(this.page.getByText('Scan Type*', { exact: true }));
        await this.selectFromAntdNzSelectNoBackdrop('Select Scan Type', containerData.scanType, 10000);
      }
      if (containerData.scanStatus) {
        await this.clickElement(this.page.getByText('Scan Status*', { exact: true }));
        await this.selectFromAntdNzSelectNoBackdrop('Select Scan Status', containerData.scanStatus, 10000);
      }

      // Handle import type and delivery mode
      if (containerData.importType) {
        await this.selectOption('Import Type', containerData.importType);
      }
      // if (containerData.deliveryMode) {
      //   await this.selectOption('Delivery Mode', containerData.deliveryMode);
      // }

      // Handle condition (AntD select)
      if (containerData.condition) {
        await this.clickElement(this.page.getByText('Condition*', { exact: true }));
        await this.selectFromAntdNzSelectNoBackdrop('Select Condition', containerData.condition, 10000);
      }

      // Handle boolean toggles
      if (containerData.hazardous) await this.toggleSwitch('Hazardous', containerData.hazardous || false);
      if (containerData.odc) await this.toggleSwitch('ODC', containerData.odc || false);
      
      // Handle temperature fields for Reefer containers using more specific selectors
      if (containerData.setTemperature) {
        // Use getByRole with exact name match for Set Temperature
        await this.page.getByRole('textbox', { name: 'Set Temperature*', exact: true }).fill(containerData.setTemperature);
      }
      if (containerData.temperature) {
        // Use getByRole with exact name match for Temperature
        await this.page.getByRole('textbox', { name: 'Temperature*', exact: true }).fill(containerData.temperature);
      }
      if (containerData.dpd) await this.toggleSwitch('DPD', containerData.dpd || false);
      if (containerData.reefrPluggedIn) await this.toggleSwitch('Reefer Plugged In', containerData.reefrPluggedIn || false);

      // Handle hazardous details if applicable
      // if (containerData.hazardous) {
      //   if (containerData.unNo) {
      //     await this.fillInput('UN No', containerData.unNo);
      //   }
      //   if (containerData.imdgClass) {
      //     await this.fillInput('IMDG Class', containerData.imdgClass);
      //   }
      // }

      // Handle NOP (Number of Packages)
      if (containerData.nop) {
        await this.fillInput('NOP', containerData.nop.toString());
      }

      // Handle from location
      if (containerData.fromLocation) {
        await this.selectAutocomplete('From Location', containerData.fromLocation);
      }
  }

  /**
   * Set the gate-in mode
   * @param mode - The gate-in mode (e.g., 'IMPORT_LOADED_CONTAINER')
   */
  async setGateInMode(mode: string): Promise<void> {
    await this.clickElement(this.page.getByText('Gate-In Mode*', { exact: true }));
    await this.selectFromAntdNzSelectNoBackdrop('Select GateIn Mode', mode, 10000);
  }

  /**
   * Set the Cycle
   */
  async setCycle(cycle: string): Promise<void> {
    // Cycle via AntD select
    await this.clickElement(this.page.getByText('Cycle*', { exact: true }));
    await this.selectFromAntdNzSelectNoBackdrop(/Select Cycle|Import/i, cycle, 10000);
  }

  /**
   * Fill the Container No field. Handles both plain textbox.
   */
  async fillContainerNumber(containerNumber: string): Promise<void> {
    console.log("containerNumber===", containerNumber);
      await this.fillInput('Container No', containerNumber);
  }

  /**
   * Submit the gate-in form
   */
  async submitGateInForm(): Promise<void> {
    await this.submitButton.click();
    await this.confirmButton.click();
    await expect(this.page.getByText('Gate-In was successful')).toBeVisible();
  }

  /**
   * Navigate to the container gate-in page
   */
  async navigateToGateIn(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Operations',
      sectionNth: 3, // 4th tile in collapsed sidebar
      buttonText: 'Gate In',
      linkText: 'Container',
    });
  }

  /**
   * Navigate to Inventory > Container list (collapsed sidebar)
   */
  async openInventoryContainersList(): Promise<void> {
    await this.clickElement(
      this.page
        .locator('app-sidebar-new-collapsed div')
        .filter({ hasText: 'Inventory' })
        .nth(3)
    );
    await this.clickElement(this.page.getByRole('link', { name: 'Container' }));
    await this.page.waitForLoadState('networkidle');
    
  }

  /**
   * Search a container by number in the list and open edit via row actions
   */
  async searchAndOpenEdit(containerNumber: string): Promise<void> {
    const search = this.page.getByRole('textbox', { name: 'Search Container Number' });
    await this.clickElement(search);
    await search.fill(containerNumber);
    await this.page.waitForTimeout(3000);
    await search.press('Enter');
    await this.page.waitForTimeout(3000);
    await this.clickElement(this.page.getByText(containerNumber));
    await this.page.waitForTimeout(3000);
    await this.clickElement(this.page.getByRole('grid').getByRole('button'));
    await this.clickElement(this.page.getByRole('menuitem', { name: 'Edit' }));
  }

  /**
   * Change delivery mode on edit form and save
   */
  async changeDeliveryModeAndSave(mode: string): Promise<void> {
    await this.clickElement(this.page.locator('#deliveryMode').getByRole('textbox'));
    await this.clickElement(this.page.getByText(mode));
    await this.clickElement(this.updateButton);
    await this.waitForToastByText('Container has been updated');
  }

  /**
   * Full flow: open Inventory list, find container, edit and update delivery mode
   */
  async updateDeliveryModeViaInventory(containerNumber: string, mode: string): Promise<void> {
    await this.openInventoryContainersList();
    await this.searchAndOpenEdit(containerNumber);
    await this.changeDeliveryModeAndSave(mode);
  }

  /**
   * Select a container from the global search overlay (no additional actions).
   */
  async selectContainerFromGlobalSearch(containerNumber: string): Promise<void> {
    await this.fillSearchbox(/^Select Container$/i, containerNumber);
    const exact = new RegExp(`^${containerNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    await this.selectFromOverlayByCellText(exact);
    await this.page.waitForTimeout(3000);
  }

  /**
   * Review activity log by clicking key entries, if present.
   */
  async reviewActivityLog(): Promise<void> {
    await this.clickElement(this.page.getByText('DOCUMENT_FILING').first());
    await this.clickElement(this.page.getByText('GATE_IN').first());
    await this.clickElement(this.page.getByText('HOLD_PLACED').first());
    await this.clickElement(this.page.getByText('HOLD_PLACED').nth(1));
  }

  /**
   * Verify hazardous toggle area is visible and click it to focus/expand if needed.
   */
  async verifyAndClickHazardousToggle(): Promise<void> {
    const hazardousElement = this.page.getByText('HazardousYes').first();
    await expect(hazardousElement).toBeVisible();
    await this.clickElement(hazardousElement);
    await expect(this.page.getByText('Yes').first()).toBeVisible({ timeout: 5000 });
  }

  /**
   * Get current container data from the form
   */
  async getContainerData(): Promise<Partial<ContainerDetails>> {
    return {
      containerNumber: await this.containerNumber.inputValue(),
      shippingLine: await this.shippingLine.inputValue(),
      isoCode: await this.isoCode.inputValue(),
      size: await this.size.inputValue(),
      type: await this.type.inputValue(),
      vessel: await this.vessel.inputValue(),
      primaryCustomer: await this.primaryCustomer.inputValue(),
      secondaryCustomer: await this.secondaryCustomer.inputValue() || undefined,
      tareWeight: parseFloat(await this.tareWeight.inputValue() || '0'),
      nop: parseInt(await this.nop.inputValue() || '0'),
      cargoWeight: parseFloat(await this.cargoWeight.inputValue() || '0'),
      reefrPluggedIn: await this.reefrPluggedIn.isChecked(),
      odc: await this.odc.isChecked(),
      dpd: await this.dpd.isChecked(),
      hazardous: await this.hazardous.isChecked(),
      imdgClass: await this.imdgClass.inputValue() || undefined,
      unNo: await this.unNo.inputValue() || undefined,
      lineSealNo: await this.lineSealNo.inputValue() || undefined,
      scanType: await this.scanType.inputValue(),
      importType: await this.importType.inputValue() as 'FCL' | 'LCL' | 'AIR',
      deliveryMode: await this.deliveryMode.inputValue() as 'Destuff Delivery' | 'CY Delivery' | 'Other',
      condition: await this.condition.inputValue() as 'Sound' | 'Damaged' | 'Other'
    };
  }

  /**
   * Save the container form
   */
  async save(): Promise<void> {
    await this.updateButton.click();
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.getByText(/container (updated|saved) successfully/i)).toBeVisible();
  }

  /**
   * Cancel editing and go back
   */
  async cancel(): Promise<void> {
    await this.cancelButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify validation errors for required fields
   */
  async verifyRequiredFields(): Promise<void> {
    // Clear required fields
    await this.containerNumber.clear();
    await this.shippingLine.clear();
    await this.size.clear();
    await this.type.clear();
    await this.vessel.clear();
    await this.primaryCustomer.clear();
    await this.tareWeight.clear();
    await this.cargoWeight.clear();

    // Try to save
    await this.save();

    // Verify error messages
    const requiredFields = [
      'containerNumber',
      'shippingLine',
      'size',
      'type',
      'vessel',
      'primaryCustomer',
      'tareWeight',
      'cargoWeight'
    ];

    for (const field of requiredFields) {
      const fieldElement = this.page.locator(`[formcontrolname="${field}"]`);
      await expect(fieldElement).toHaveClass(/ng-invalid/);
    }
  }
}