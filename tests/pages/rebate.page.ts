/**
 * Rebate Page Object Model
 * 
 * @file Handles rebate management functionality
 * @module tests/pages/rebate.page
 * 
 * @description
 * Provides methods to interact with the rebate management page including:
 * - Creating and managing flat rebates
 * - Filling rebate forms
 * - Validating form fields
 * - Submitting and verifying rebate creation
 * 
 * @version 1.1.0
 * @lastModified 2025-08-16
 */

import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { FlatRebateData } from '../testdata/rebate.testdata';

export class RebatePage extends BasePage {
    // Navigation elements
    private readonly rebateLink = this.page.getByRole('link', { name: 'Rebate' });
    private readonly flatRebateButton = this.page.getByRole('button', { name: 'Flat Rebate' });

    // Form fields
    private readonly form = {
        accountHolder: {
            label: 'Account Holder',
            type: 'autocomplete',
            selector: 'accountHolderId'
        },
        cycle: {
            label: 'Cycle',
            type: 'multiselect',
            selector: 'cycle'
        },
        agreement: {
            label: 'Agreement',
            type: 'autocomplete',
            selector: 'agreementId'
        },
        agreementConfiguration: {
            label: 'Agreement Configuration',
            type: 'autocomplete',
            selector: 'agreementConfiguration'
        },
        charge: {
            label: 'Charge',
            type: 'autocomplete',
            selector: 'charge'
        }
    };

    // Buttons
    private readonly addButton = this.page.getByRole('button', { name: 'Add' });

    constructor(page: Page) {
        super(page);
    }

    // ========== Navigation Methods ==========

    /**
     * Navigate to the rebate management page
     */
    async navigateToRebate(): Promise<void> {
        await this.navigateToSection('Finance', 'Rebate');
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Start creating a new flat rebate
     */
    async startNewFlatRebate(): Promise<void> {
        await this.flatRebateButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    // ========== Form Interaction Methods ==========

    /**
     * Fill the account holder field
     * @param accountHolder - The account holder name to select
     */
    private async fillAccountHolder(accountHolder: string): Promise<void> {
        await this.selectAutocomplete(
            this.form.accountHolder.label,
            accountHolder,
            'Select',
            this.form.accountHolder.selector
        );
    }

    /**
     * Select the trade type (Import/Export)
     * @param tradeType - The trade type to select (default: 'Import')
     */
    private async selectTradeType(tradeType: string = 'Import'): Promise<void> {
        await this.selectAntdFieldForCustomComponent(
            this.form.cycle.selector,
            tradeType
        );
    }

    /**
     * Fill the agreement field
     * @param agreement - The agreement name to select
     */
    private async fillAgreement(agreement: string): Promise<void> {
        await this.selectAutocomplete(
            this.form.agreement.label,
            agreement,
            'Select',
            this.form.agreement.selector
        );
    }

    /**
     * Fill the agreement configuration field
     * @param config - The configuration name to select
     */
    private async fillAgreementConfiguration(config: string): Promise<void> {
        await this.selectAutocomplete(
            this.form.agreementConfiguration.label,
            config,
            'Select',
            this.form.agreementConfiguration.selector
        );
    }

    /**
     * Fill the charge field
     * @param charge - The charge name to select
     */
    private async fillCharge(charge: string): Promise<void> {
        await this.selectAutocomplete(
            this.form.charge.label,
            charge,
            'Search Charge',
            this.form.charge.selector
        );
    }



    // ========== High-level Form Methods ==========

    /**
     * Fill the complete flat rebate form
     * @param rebateData - The rebate data to fill
     */
    async fillFlatRebateForm(rebateData: FlatRebateData): Promise<void> {
        await this.fillAccountHolder(rebateData.accountHolder.name);
        await this.selectTradeType(rebateData.cycle || 'Import');
        await this.fillAgreement(rebateData.agreement.name);
        await this.fillAgreementConfiguration(rebateData.agreementConfiguration.name);
        await this.fillCharge(rebateData.charge.name);
    }

    // ========== Form Actions ==========

    /**
     * Submit the rebate form
     */
    async submitRebateForm(): Promise<void> {
        await this.addButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    // ========== Verification Methods ==========
    /**
    * Verify that a rebate with the specified charge name exists in the grid
    * @param chargeName - The charge name to verify in the grid
    */
    async verifyRebateInGrid(chargeName: string): Promise<void> {
        const grid = this.page.getByRole('grid');
        await expect(grid, 'Rebate grid should be visible').toBeVisible();
        
        // Wait for the grid to load data rows
        await this.page.waitForSelector('.ag-center-cols-container .ag-row', { timeout: 10000 });
        
        // Use a more reliable approach: find the row containing the charge name
        // then verify it's in the correct column
        const targetRow = grid
            .locator('.ag-center-cols-container .ag-row')
            .filter({ hasText: chargeName });
        
        await expect(
            targetRow,
            `Should find row containing charge "${chargeName}"`
        ).toBeVisible({ timeout: 10000 });
        
        // Verify the charge is specifically in the charge column
        const chargeCell = targetRow.locator('.ag-cell[col-id="charge.name"]');
        
        await expect(
            chargeCell,
            `Should find charge cell for "${chargeName}"`
        ).toBeVisible();
        
        // Verify the cell contains the expected charge name
        await expect(
            chargeCell,
            `Charge cell should contain "${chargeName}"`
        ).toContainText(chargeName);
    }

    /**
     * Verify required fields validation
     */
    async verifyRequiredFields(): Promise<void> {
        const requiredFields = [
            this.form.accountHolder,
            this.form.cycle,
            this.form.agreement,
            this.form.agreementConfiguration,
            this.form.charge
        ];

        for (const field of requiredFields) {
            const fieldElement = this.page.locator(field.selector);
            await expect(fieldElement).toHaveClass(/ng-invalid/);
        }
    }
}