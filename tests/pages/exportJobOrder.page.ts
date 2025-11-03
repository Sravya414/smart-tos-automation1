import { Page, Locator } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Page Object Model for Export Job Orders
 */
export class ExportJobOrderPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /** Configure service (e.g., Destuff Delivery) and apply it for a specific container, then save. */
  async configureDestuffDeliveryForContainer(options: {
    serviceName?: string;
    vendorText: string;
    equipmentText: string;
    containerMatch: string;
  }): Promise<void> {
    const serviceName = options.serviceName ?? 'Destuff Delivery';
    const vendorText = options.vendorText;
    const equipmentText = options.equipmentText;
    const containerMatch = options.containerMatch;

    // Service
    await this.clickElement(this.page.getByText('Service', { exact: true }));
    // Use BasePage.fillInput to target the service field
    await this.fillInput('Select service', serviceName);
    await this.clickElement(this.page.getByRole('cell', { name: new RegExp(`\\b${serviceName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i') }).first());
    await this.page.waitForTimeout(2000);

    // Vendor
    await this.clickElement(this.page.getByText('Vendor', { exact: true }));
    await this.selectAntdFieldForCustomComponent('vendorId', vendorText, 'id');

    // Equipment
    await this.clickElement(this.page.getByText('Equipment', { exact: true }));
    await this.selectFromAntdNzSelect(/Select Equipments/i, equipmentText, 10000);


    // Apply for Container (use BasePage AntD custom component helper)
    await this.clickElement(this.page.getByText('Apply for Container'));
    // await this.selectAntdFieldForCustomComponent('Select Containers', containerMatch, 'placeholder');
    await this.selectFromAntdNzSelect(/Select Containers/i, containerMatch, 10000);


    // Save
    await this.clickElement(this.page.locator('app-right-panel').getByRole('button', { name: /save/i }).first());
    
  }


  // ========== Stuffing-specific helpers ==========
  /** Set Expiry Date using the shared date helper. Pass a day string like '10'. */
  async setExpiryDate(day: string): Promise<void> {
    // Open the date picker explicitly
    await this.page.getByText('Expiry Date', { exact: true }).click();
    // Try focusing the input if present (best effort)
    await this.page
      .locator('#expiryDate')
      .getByRole('textbox', { name: /enter\s*date/i })
      .click({ timeout: 2000 })
      .catch(() => {});
    // Select tomorrow's date in the current month and confirm
    const today = new Date();
    const tomorrow = String(today.getDate() + 1);
    await this.pickCurrentMonthDayAndSet(tomorrow);
    await this.page.waitForTimeout(2000);
  }

  /** Select Account Holder via autocomplete */
  async selectAccountHolder(name: string): Promise<void> {
    // Click the label/text first to ensure focus
    await this.page.getByText('Account Holder').click();

    // Use BasePage helper to fill the Account Holder searchbox
    await this.fillSearchbox(/Account Holder \*/i, name);

    // Wait for dropdown and click the exact matching option
    const optionExact = this.page.getByText(name, { exact: true }).first();
    await optionExact.waitFor({ state: 'visible', timeout: 10000 });
    await this.clickElement(optionExact);
  }

  /** Open the Containers section */
  async openContainersSection(): Promise<void> {
    await this.clickElement(this.page.getByText('Containers', { exact: true }));
  }

  /** Add a container by number from the search overlay and add to the grid */
  async addContainer(containerNo: string): Promise<void> {
    // Click the searchbox and fill (via BasePage helper)
    await this.fillSearchbox(/Search container/i, containerNo);

    // Use BasePage helper to select from overlay results grid
    await this.selectFromOverlayGrid(/Container\s*No/i, new RegExp(containerNo, 'i'));

    // Click Add (the second Add button per the script)
    await this.page.getByRole('button', { name: /^add$/i }).nth(1).click();

    // Focus the selected container row in the main table
    await this.clickElement(this.page.getByText('Container No'));
    await this.clickElement(this.page.getByText(containerNo));
  }

  // ========== Locators ==========
  private get createJobOrderButton(): Locator {
    return this.page.getByRole('button', { name: /create\s*job\s*order/i });
  }

  // ========== Actions ==========
  async navigateToExportJobOrders(): Promise<void> {
    await this.navigateCollapsedMenu({
      sectionText: 'Operations',
      sectionNth: 3, // 4th tile in collapsed sidebar
      buttonText: 'Job Orders',
      linkText: 'Export',
    });
  }

  async startNewJobOrder(): Promise<void> {
    await this.clickElement(this.createJobOrderButton);
    await this.page.waitForLoadState('networkidle');
  }

  async selectJobType(type: string = 'Carting'): Promise<void> {
    // Straightforward contains match, routed through BasePage click helper
    const option = this.page.getByRole('listitem').filter({ hasText: new RegExp(type, 'i') }).first();
    await this.clickElement(option);
    await this.page.waitForLoadState('networkidle');
  }

  async selectWarehouse(name: string): Promise<void> {
    // Use BasePage autocomplete helper similar to ShippingBill page usage
    await this.selectAutocomplete('Warehouse', name, 'Warehouse');
  }

  /**
   * Full flow: Create a Carting job order and select a warehouse
   */
  async createCartingJobOrder(warehouseName: string): Promise<void> {
    await this.navigateToExportJobOrders();
    await this.startNewJobOrder();
    await this.selectJobType('Carting');
    await this.selectWarehouse(warehouseName);
  }

  // ========== Shipping Bill Selection ==========
  async openShippingBillSelection(): Promise<void> {
    await this.clickElement(this.page.getByText('Shipping Bill Selection'));
    await this.page.waitForLoadState('networkidle');
  }

  async addShippingBill(shippingBillNo: string): Promise<void> {
    // Search and add shipping bill
    await this.fillInput('Search Item', shippingBillNo);
    await this.clickElement(this.page.getByText(shippingBillNo, { exact: true }).first());
    await this.clickElement(this.page.getByRole('button', { name: 'Add', exact: true }).first());

    // Focus editable table area and ensure column focus
    const editableTable = this.page.locator('app-editable-table div').filter({ hasText: /SL\s*No\.?\s*Shipping\s*Bill/i }).first();
    await this.clickElement(editableTable);
    await this.clickElement(this.page.getByRole('cell', { name: /Shipping Bill No/i }).first());
    await this.clickElement(this.page.getByText(shippingBillNo, { exact: true }).first());
  }

  // ========== Truck and JO Details ==========
  async fillTruckAndJobDetails(truckNo: string, nop: string | number, grossWeight: string | number): Promise<void> {
    // Truck no (use BasePage helpers)
    await this.clickElement(this.page.getByText('Truck No.'));
    await this.fillInput('Enter Truck No', String(truckNo));

    // JO section focus
    await this.clickElement(this.page.getByRole('cell', { name: /JO\s*NOP/i }).first());

    // NOP and Weight using BasePage fillInput
    await this.fillInput('Enter NOP', String(nop));
    await this.fillInput('Enter Weight', String(grossWeight));
  }

  async addServices(): Promise<void> {
    await this.clickElement(this.page.getByRole('button', { name: /add\s*services/i }));
  }

  /**
   * Configure service details in the right panel and save
   */
  async configureService(options: {
    serviceName: string;
    vendorName: string;
    equipment: string;
    cargoDisplay: string;
  }): Promise<void> {
    const { serviceName, vendorName, equipment, cargoDisplay } = options;
    await this.clickElement(this.page.getByText('Add Service', { exact: true }));

    // Ensure the service cell is set to the desired service
    await this.clickElement(this.page.getByText('Service', { exact: true }));
    await this.fillInput('Select service', serviceName);
    await this.clickElement(this.page.getByRole('cell', { name: new RegExp(`^\\s*${serviceName}\\s*$`, 'i') }));
    await this.page.waitForTimeout(2000);

    // Select Vendor (prefer BasePage AntD helper for consistency)
    await this.selectAntdFieldForCustomComponent('vendorId', vendorName, 'id');

    // Select Equipment via reusable AntD helper
    await this.selectFromAntdNzSelect(/Select Equipments/i, equipment, 10000);

    // Select Cargo via reusable AntD helper
    await this.selectFromAntdNzSelect(/Select Cargos/i, cargoDisplay, 10000);

    // Save
    await this.clickElement(this.page.locator('app-right-panel').getByRole('button', { name: /save/i }));
  }

  /**
   * Clicks Save on the Job Order and verifies success notification
   */
  async saveJobOrder(): Promise<void> {
    const saveBtn = this.page.getByRole('button', { name: /^save$/i }).first();
    await saveBtn.waitFor({ state: 'visible', timeout: 10000 });
    await saveBtn.click();

    const successToast = this.page.getByText('Successfully created the job').first();
    await successToast.waitFor({ state: 'visible', timeout: 10000 });
    await successToast.click().catch(() => {});
  }
}
