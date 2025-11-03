import { Page, expect } from '@playwright/test';
import { BasePage } from './base.page';

/**
 * Gate Out Page Object Model
 *
 * Provides helpers to navigate to and interact with Operations > Gate Out > Container
 */
export class GateOutPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Navigate via collapsed sidebar to Operations > Gate Out > Container
   */
  async navigateToGateOutContainer(): Promise<void> {
    // Use explicit selectors per working script
    await this.page
      .locator('app-sidebar-new-collapsed div')
      .filter({ hasText: 'Operations' })
      .nth(3)
      .click();

    await this.page.getByRole('button', { name: 'Gate Out' }).click();
    await this.page.getByRole('link', { name: 'Container' }).nth(1).click();
  }

  /**
   * Fill the Gate Out Container form fields
   * - Trailer No (searchbox + pick exact)
   * - Mode (AntD select "Select Mode")
   * - Driver Name (textbox)
   * - Driver License No (textbox)
   */
  async fillGateOutContainerForm(data: {
    trailerNo: string;
    mode: string;
    driverName: string;
    driverLicenseNo: string;
  }): Promise<void> {
    // Trailer No (role=searchbox)
    await this.fillSearchbox(/Trailer No \*/i, data.trailerNo);
    const exactTrailer = new RegExp(`^\\s*${data.trailerNo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');
    await this.clickElement(this.page.getByText(exactTrailer).first());

    // Mode via AntD select (Select Mode)
    await this.selectFromAntdNzSelectNoBackdrop('Select Mode', data.mode, 10000);

    // Driver fields
    await this.fillInput('Driver Name', data.driverName);
    await this.fillInput('Driver License No', data.driverLicenseNo);
  }
}
