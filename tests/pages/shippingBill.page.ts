/**
 * Shipping Bill Page Object Model
 *
 * @file Defines the ShippingBillPage class for interacting with the Export Shipping Bill interface
 * @module tests/pages/shippingBill.page
 *
 * @description
 * This page object provides methods to navigate to the Shipping Bill module and
 * fill the Customer Information section as per project standards (POM) using BasePage utilities.
 */

import { expect, Page } from '@playwright/test';
import { BasePage } from './base.page';
import { ShippingBillCustomerInfo } from '../testdata/shippingBill.testdata';

export class ShippingBillPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  // ========== Navigation ==========

  /**
   * Navigates to the Shipping Bill page using the app sidebar menu
   * Uses BasePage.navigateToSection for consistent navigation.
   */
  async navigateToShippingBill(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Docs',
      sectionNth: 3, // 4th tile
      buttonText: 'Export',
      linkText: 'Shipping Bill',
    });
    await this.page.waitForTimeout(2000);
  }

  /**
   * Starts a new Shipping Bill entry
   */
  async startNewShippingBill(): Promise<void> {
    // Try common button variants used across the app
    await this.clickElement(this.page.getByRole('button', { name: 'Add New' }).first());
    await this.page.waitForTimeout(2000);
  }

  // ========== Customer Information ==========
  /**
   * Fills the Customer Information section for Shipping Bill
   * @param info - Customer information details
   */
  async fillCustomerInformation(info: ShippingBillCustomerInfo): Promise<void> {
    // Navigate to section/tab header
    const sectionHeader = this.page.getByText('Customer Information', { exact: false }).first();
    if (await sectionHeader.isVisible().catch(() => false)) {
      await sectionHeader.click();
    }

    // Shipping Bill No
    if (info.shippingBillNo) {
      console.log("shippingBillNo===", info.shippingBillNo)
      await this.fillInput('Shipping Bill No', info.shippingBillNo);
    }

    // Shipping Bill Date - uses BasePage date picker util with day-of-month
    if (info.shippingBillDate) {
      await this.setCustomDate('Shipping Bill Date', info.shippingBillDate);
    }

    // Freight Forwarder
    if (info.freightForwarder) {
      await this.selectAutocomplete('Freight Forwarder', info.freightForwarder, 'Freight Forwarder');
    }

    // CHA License Holder
    if (info.chaLicenseHolder) {
      await this.selectAutocomplete('CHA License Holder', info.chaLicenseHolder, 'CHA License Holder');
    }

    // Exporter
    if (info.exporter) {
      await this.selectAutocomplete('Exporter', info.exporter, 'Exporter');
    }

    // Small wait to allow any dependent fields to resolve
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fills the Vessel Information section for Shipping Bill
   * @param info - Vessel information details
   */
  async fillVesselInformation(info: {
    portOfLoading?: string;
    portOfDestination?: string;
    finalPortOfDestination?: string;
  }): Promise<void> {
    // Open/Focus section
    const sectionHeader = this.page.getByText('Vessel Information', { exact: false }).first();
    if (await sectionHeader.isVisible().catch(() => false)) {
      await sectionHeader.click();
    }

    // Port of Loading
    if (info.portOfLoading) {
      await this.selectAutocomplete('Port of Loading', info.portOfLoading, 'Port of Loading');
    }

    // Port of Destination
    if (info.portOfDestination) {
      await this.selectAutocomplete('Port of Destination', info.portOfDestination, 'Port of Destination');
    }

    // Final Port of Destination
    if (info.finalPortOfDestination) {
      await this.selectAutocomplete('Final Port of Destination', info.finalPortOfDestination, 'Final Port of Destination');
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fills the Cargo Information section for Shipping Bill
   */
  async fillCargoInformation(info: {
    commodity?: string;
    packageType?: string;
    noOfPackages?: number | string;
    grossWeightKg?: number | string;
    fobValueRs?: number | string;
    shippingBillType?: string;
    stuffingType?: string;
    pcinNumber?: string;
    cargoDescription?: string;
    hazardous?: boolean;
    unNo?: string;
    imoCode?: string;
    cartingCommunication?: boolean;
  }): Promise<void> {
    // Open/Focus Cargo Information section
    const sectionHeader = this.page.getByText('Cargo Information', { exact: false }).first();
    if (await sectionHeader.isVisible().catch(() => false)) {
      await sectionHeader.click();
    }

    // Commodity
    if (info.commodity) {
      await this.selectAutocomplete('Commodity', info.commodity, 'Commodity');
    }

    // Package Type
    if (info.packageType) {
      await this.selectAutocomplete('Package Type', info.packageType, 'Package Type');
    }

    // No. of Packages
    if (info.noOfPackages !== undefined) {
      await this.fillInput('No. of Packages', String(info.noOfPackages));
    }

    // Gross Weight (in KG)
    if (info.grossWeightKg !== undefined) {
      await this.fillInput('Gross Weight (in KG)', String(info.grossWeightKg));
    }

    // FOB Value (in Rs.)
    if (info.fobValueRs !== undefined) {
      await this.fillInput('FOB Value (in Rs.)', String(info.fobValueRs));
    }

    // Shipping Bill Type (project standard: AntD custom component)
    if (info.shippingBillType) {
      await this.selectAntdFieldForCustomComponent('shippingBillType', info.shippingBillType, 'id');
    }

    // Stuffing Type (project standard: AntD custom component)
    if (info.stuffingType) {
      await this.selectAntdFieldForCustomComponent('stuffingType', info.stuffingType, 'id');
    }

    // PCIN Number
    if (info.pcinNumber) {
      await this.fillInput('PCIN Number', info.pcinNumber);
    }
      
    if (info.hazardous) await this.toggleSwitch('Hazardous', info.hazardous || false);
    if (info.hazardous) {
      if (info.unNo) {
        await this.fillInput('UN No', info.unNo);
      }
      if (info.imoCode) {
        await this.fillInput('IMO Code', info.imoCode);
      }
    }

    // Carting Communication (toggle similar to Hazardous)
    if (info.cartingCommunication) {
      await this.toggleSwitch('Carting Communication', info.cartingCommunication || false);
    }

    // Cargo Description (free text)
    if (info.cargoDescription) {
      await this.fillInput('Cargo Description', info.cargoDescription);
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Clicks Save and verifies success notification for Shipping Bill
   */
  async saveShippingBill(): Promise<void> {
    // Click Save button
    const saveBtn = this.page.getByRole('button', { name: /^save$/i }).first();
    await saveBtn.waitFor({ state: 'visible', timeout: 10000 });
    await saveBtn.click();

    const successToast = this.page.getByText('Shipping Bill saved successfully').first();
    await successToast.waitFor({ state: 'visible', timeout: 10000 });
    await successToast.click().catch(() => {});
  }
}
