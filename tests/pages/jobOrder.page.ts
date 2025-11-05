import { Page, Locator, expect } from '@playwright/test';
import { ImportTestData } from '../testdata/import.testdata';
import { BasePage } from './base.page';

export interface ExaminationJobData {
  itemNumber: string;
  examinationPercentage: number;
}

/**
 * Page Object Model for the Job Order interface
 */
export class JobOrderPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    // ========== Navigation Locators ==========
    private get operationsMenu(): Locator {
        return this.page.locator('.menu_text', { hasText: /^Operations\s*$/ })
            .or(this.page.getByRole('button', { name: /^Operations\s*$/i }));
    }

    private get importSubMenu(): Locator {
        return this.page.getByRole('link', { name: /import/i, exact: true }).first();
    }

    private get createJobOrderButton(): Locator {
        return this.page.getByRole('button', { name: /create\s*job\s*order/i });
    }

    // ========== Form Field Locators ==========
    private get expiryDateInput(): Locator {
        return this.page.locator('#expiryDate').getByRole('textbox');
    }

    private get expiryDateSetButton(): Locator {
        return this.page.getByRole('button', { name: /set/i });
    }

    private get destuffToDropdown(): Locator {
        return this.page.locator('#destuffTo').getByRole('textbox');
    }

    private get numberOfTrucksInput(): Locator {
        return this.page.getByRole('spinbutton', { name: /no\.?\s*of\s*trucks\s*\*/i });
    }

    private get transporterSearch(): Locator {
        return this.page.getByRole('searchbox', { name: /transporter\s*\*/i });
    }

    private get truckNumberInput(): Locator {
        return this.page.getByRole('textbox', { name: /type\s*truck\s*no\s*and\s*hit\s*enter/i });
    }

    private get itemSearch(): Locator {
        return this.page.getByRole('searchbox', { name: /search\s*item/i });
    }

    private get addItemButton(): Locator {
        return this.page.getByRole('button', { name: /add/i });
    }

    private get saveButton(): Locator {
        return this.page.getByRole('button', { name: /save/i });
    }

    private get successMessage(): Locator {
        return this.page.getByText(/successfully\s*created\s*the\s*job/i);
    }

    private get containerDetailsTab(): Locator {
        return this.page.getByText('Container Details');
    }

    private get trailerNoTextbox(): Locator {
        return this.page.getByRole('textbox', { name: /enter\s*trailer\s*no/i });
    }

    private get destuffDeliveryOption(): Locator {
        return this.page.getByRole('listitem').filter({ hasText: /destuff\s*delivery/i });
    }

    private get truckOption(): Locator {
        return this.page.getByText(/truck/i);
    }

    private get loadedDeliveryOption(): Locator {
        return this.page.getByRole('listitem').filter({ hasText: /loaded\s*delivery/i });
    }

    // ========== Navigation Methods ==========
    /**
     * Navigate to the Import section
     */
    async navigateToImport(): Promise<void> {
        await this.navigateToSection('Operations', 'Import');
    }

    // ========== Job Order Methods ==========
    /**
     * Start creating a new job order
     */
    async startNewJobOrder(): Promise<void> {
        await this.clickElement(this.createJobOrderButton);
    }

    /**
     * Select job type as Destuff Delivery
     */
    async selectDestuffDelivery(): Promise<void> {
        await this.clickElement(this.destuffDeliveryOption);
    }

    /**
     * Select job type as Loaded Delivery
     */
    async selectLoadedDelivery(): Promise<void> {
        await this.clickElement(this.loadedDeliveryOption);
    }

    async openExpiryDatePicker(): Promise<void> {
        await this.clickElement(
            this.page.locator('#expiryDate').getByRole('textbox', { name: /select\s*date/i })
        );
    }

    async setExpiryDatePlusDays(days: number): Promise<void> {
        const d = new Date();
        d.setDate(d.getDate() + days);
        const dayStr = d.getDate().toString();
        await this.pickCurrentMonthDayAndSet(dayStr);
    }

    async fillTransporterSearch(searchText: string): Promise<void> {
        await this.fillSearchbox(/Transporter\s*\*/i, searchText, false);
        const overlay = this.page.locator('.cdk-overlay-container').last();
        await overlay.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
        const escaped = searchText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const exact = new RegExp(`^\\s*${escaped}\\s*$`, 'i');
        const option = overlay.getByText(exact).first().or(this.page.getByText(exact).first());
        await this.clickElement(option);
    }

    /**
     * Add a document to the Job Order by IGM number using the 'Search document' field
     */
    async addDocumentByIgmNumber(igmNumber: string): Promise<void> {
        await this.fillSearchbox(/Search\s*document/i, igmNumber, false);
        await this.page.waitForTimeout(2000);

        // Prefer selecting the full IGM number; fallback to suffix if needed
        const escaped = igmNumber.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const resultFull = this.page.getByText(new RegExp(`^\\s*${escaped}\\s*$`));
        const parts = igmNumber.split('/');
        const suffix = parts.length >= 3 ? `/${parts[1]}/${parts[2]}` : '';
        const resultSuffix = suffix ? this.page.getByText(suffix) : null;
        if (await resultFull.first().isVisible().catch(() => false)) {
            await resultFull.first().click();
        } else if (resultSuffix && await resultSuffix.first().isVisible().catch(() => false)) {
            await resultSuffix.first().click();
        }
        await this.page.waitForTimeout(2000);
        await this.clickElement(this.addItemButton);
        await this.page.waitForTimeout(2000);
    }

    /**
     * Set the expiry date for the job order
     * @param day - Day of the month (e.g., '8')
     */
    async setExpiryDate(day: string): Promise<void> {
        await this.clickElement(this.expiryDateInput);
        await this.page.getByText(day, { exact: true }).click();
        await this.page.waitForTimeout(500);
        await this.clickElement(this.expiryDateSetButton);
    }

    /**
     * Set destuff to Truck
     */
    async setDestuffToTruck(): Promise<void> {
        await this.clickElement(this.destuffToDropdown);
        await this.clickElement(this.truckOption);
    }

    /**
     * Set number of trucks
     * @param count - Number of trucks
     */
    async setNumberOfTrucks(count: number): Promise<void> {
        await this.fillInput('No. Of Trucks *', count.toString());
    }

    /**
     * Search and select transporter
     * @param searchText - Text to search for
     * @param transporterName - Exact name of the transporter to select
     */
    async searchAndSelectTransporter(searchText: string, transporterName: string): Promise<void> {
        // Keep original implementation as it has specific behavior
        await this.transporterSearch.fill(searchText);
        await this.page.getByText(transporterName).click();
    }

    /**
     * Set truck number
     * @param truckNumber - Truck registration number
     */
    async setTruckNumber(truckNumber: string): Promise<void> {
        await this.truckNumberInput.fill(truckNumber);
    }

    /**
     * Search and select item
     * @param searchText - Text to search for
     * @param itemNumber - Exact item number to select
     */
    async searchAndSelectItem(searchText: string, itemNumber: string): Promise<void> {
        // Keep original implementation as it has specific behavior
        await this.page.getByText('Item Details').click();
        await this.page.waitForLoadState('networkidle');
        await this.itemSearch.fill(searchText);
        await this.page.getByText(itemNumber).click();
        await this.addItemButton.click();
        await this.page.waitForTimeout(1000);
    }

    /**
     * Save the job order
     */
    /**
   * Creates a new Seal Cut & Examination job order
   * @param jobData - The test data for creating the examination job order
   */
  async createSealCutExaminationJob(jobData: ExaminationJobData): Promise<void> {
    // 1. Navigate to Operations > Import
    await this.navigateCollapsedMenu({
        sectionText: 'Operations',
        sectionNth: 3, // 4th tile in collapsed sidebar
        buttonText: 'Job Orders',
        linkText: 'Import',
      });
    
    // 2. Start new job order
    await this.page.getByRole('button', { name: 'Create Job Order' }).click();
    
    // 3. Select job type
    await this.page.getByRole('listitem').filter({ hasText: 'Seal Cut & Examination' }).click();
    
    // 4. Set expiry date (current day + 1)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowDay = tomorrow.getDate().toString();
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthName = monthNames[tomorrow.getMonth()];
    
    await this.page.locator('#expiryDate').getByRole('textbox', { name: 'Select Date' }).click();
    await this.page.getByLabel(`${monthName} ${tomorrowDay},`).getByText(tomorrowDay, { exact: true }).click();
    await this.page.getByRole('button', { name: 'Set' }).click();
    
    // 5. Add item details
    await this.page.getByText('Item detailsA few details').click();
    await this.page.getByRole('searchbox', { name: 'Search item' }).click();
    await this.page.getByRole('searchbox', { name: 'Search item' }).fill(jobData.itemNumber);
    await this.page.getByText(jobData.itemNumber).click();
    await this.page.getByRole('button', { name: 'Add' }).click();
    
    // 6. Set expected examination percentage
    await this.page.getByText('Expected Examination (%)').click();
    await this.page.getByRole('spinbutton', { name: 'Expected Examination (%) *' }).fill(jobData.examinationPercentage.toString());
    
    // Wait for 2 seconds to ensure the percentage is processed
    await this.page.waitForTimeout(2000);
    
    // 7. Save the job order
    await this.page.getByRole('button', { name: 'Save' }).click();
  }

  /**
   * Verifies that the job order was created successfully
   */
  async verifyJobOrderCreated(): Promise<void> {
    await expect(this.page.getByText('Successfully created the job')).toBeVisible();
  }

  async saveJobOrder(): Promise<void> {
        await this.saveButton.click();
        await expect(this.successMessage).toBeVisible();
    }

    async openContainerDetails(): Promise<void> {
        await this.clickElement(this.containerDetailsTab);
    }

    async setTrailerNumber(trailerNo: string): Promise<void> {
        
        // First try to find the trailer input
        const trailerInput = this.page.getByRole('textbox', { name: 'Enter Trailer No' });
        await this.page.waitForTimeout(3000);
        
        // Now fill the input with retry
        await this.fillInput('Enter Trailer No', trailerNo);
        await this.page.waitForTimeout(1000);
        
    }

    async saveAndConfirm(): Promise<void> {
        await this.clickElement(this.saveButton);
        // await this.clickElement(this.saveButton);
        await expect(this.successMessage).toBeVisible();
        await this.page.waitForTimeout(2000);
    }

    async openFactoryDelivery(): Promise<void> {
        await this.clickElement(this.page.getByText('Factory Delivery').first());
    }

    async markAsCompleted(): Promise<void> {
        await this.clickElement(this.page.locator('.mat-mdc-menu-trigger').first());
        await this.clickElement(this.page.getByRole('menuitem', { name: /Mark as Completed/i }));
    }

    /**
     * Creates a new Destuff Delivery job order
     * @param orderData - The test data for creating the job order
     */
    async createDestuffDeliveryJob(orderData: ImportTestData): Promise<void> {
        // 1. Start the job order
        await this.startNewJobOrder();
        
        // 2. Select job type
        await this.selectDestuffDelivery();
        
        // 3. Fill basic job details
        await this.expiryDateInput.click();
        await this.page.getByText(orderData.expiryDay, { exact: true }).click();
        await this.page.waitForTimeout(500);
        await this.expiryDateSetButton.click();
        await this.selectAntdFieldForCustomComponent('destuffTo', 'Truck', 'id');
        await this.fillInput('Enter truck count', orderData.numberOfTrucks.toString());
        
        // 4. Fill transporter and truck details
        await this.selectAutocomplete('Transporter', orderData.transporter, 'Select transporter');
        await this.fillInput('Type truck no and hit enter', orderData.truckNumber);
        
        // 5. Add items
        await this.page.getByText('Item Details').click();
        await this.page.waitForLoadState('networkidle');
        await this.fillInput('Search Item', orderData.itemSearchText);
        await this.page.getByText(orderData.itemNumber).click();
        await this.addItemButton.click();
        await this.page.waitForTimeout(2000);
    }

    /**
     * Navigate to Operations > Job Orders > Import using collapsed menu pattern
     */
    async navigateToJobOrdersImport(): Promise<void> {
        await this.navigateCollapsedMenu({
            sectionText: 'Operations',
            sectionNth: 3,
            buttonText: 'Job Orders',
            linkText: 'Import',
        });
    }
}
