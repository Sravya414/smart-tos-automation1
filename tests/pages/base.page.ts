import { Page, Locator, expect } from '@playwright/test';
import { ContainerDetails } from '../testdata/container.testdata';
import { log } from 'console';

/**
 * Base Page Object Model
 * 
 * @file Contains common page object functionality
 * @module tests/pages/base.page
 * 
 * @description
 * Provides common functionality that can be inherited by all page objects:
 * - Common selectors and locators
 * - Reusable interaction methods
 * - Common assertions and validations
 * - Helper methods for test automation
 * 
 * @version 1.0.0
 * @lastModified 2025-08-08
 */

export abstract class BasePage {
  protected readonly page: Page;
  protected readonly baseUrl: string;

  constructor(page: Page) {
    this.page = page;
    this.baseUrl = process.env.BASE_URL || 'http://localhost:4200';
  }

  /**
   * Fills a numeric spinbutton by its accessible name.
   * Uses robust interaction: wait visible, click via BasePage helper, then fill.
   */
  protected async fillSpinbutton(
    name: string | RegExp,
    value: string
  ): Promise<void> {
    const spin = this.page.getByRole('spinbutton', { name }).first();
    await spin.waitFor({ state: 'visible' });
    await this.clickElement(spin);
    await spin.fill(value);
    // Optional verification
    try {
      const actual = await spin.inputValue();
      if (actual !== value) {
        console.warn(`Spinbutton value mismatch for '${name}': expected '${value}', got '${actual}'`);
      }
    } catch {
      // ignore verification issues
    }
  }

  /**
   * Fill a role=searchbox by its accessible name (string or RegExp) and optionally press Enter.
   */
  protected async fillSearchbox(name: string | RegExp, value: string, pressEnter: boolean = false): Promise<void> {
    const searchbox = this.page.getByRole('searchbox', { name }).first();
    await searchbox.click();
    await searchbox.fill(value);
    if (pressEnter) {
      await searchbox.press('Enter').catch(() => {});
    }
  }

  /**
   * Convenience: type into a searchbox and then pick from the overlay grid
   */
  protected async searchAndPickFromOverlayGrid(
    searchboxName: string | RegExp,
    valueToType: string,
    headerToFocus: string | RegExp,
    rowMatcher?: string | RegExp,
    pressEnter: boolean = false
  ): Promise<void> {
    await this.fillSearchbox(searchboxName, valueToType, pressEnter);
    const matcher = rowMatcher ?? new RegExp(`^${valueToType.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    await this.selectFromOverlayGrid(headerToFocus, matcher);
  }

  /**
   * Selects an item from a CDK overlay grid by first focusing a header cell and then clicking a row cell that matches.
   * Useful for searchable overlays that render results in a table/grid.
   *
   * @param headerName - The header cell text to focus (string or RegExp)
   * @param rowCellMatcher - The row cell text to click (string or RegExp)
   */
  protected async selectFromOverlayGrid(headerName: string | RegExp, rowCellMatcher: string | RegExp): Promise<void> {
    const overlay = this.page.locator('.cdk-overlay-container').first();
    // Focus grid/header to ensure keyboard/context focus is correct
    const headerCell = overlay.getByRole('cell', { name: headerName }).first();
    await this.clickElement(headerCell);

    // Click the row/cell that matches the desired value
    const matcher = typeof rowCellMatcher === 'string' ? new RegExp(rowCellMatcher, 'i') : rowCellMatcher;
    const rowCell = overlay.getByRole('cell', { name: matcher }).first();
    await this.clickElement(rowCell);
  }

  /**
   * Selects an item from a CDK overlay by directly clicking a matching cell text.
   * Useful when there is no reliable header cell to focus first.
   */
  protected async selectFromOverlayByCellText(rowCellMatcher: string | RegExp): Promise<void> {
    const overlay = this.page.locator('.cdk-overlay-container').first();
    const matcher = typeof rowCellMatcher === 'string' ? new RegExp(rowCellMatcher, 'i') : rowCellMatcher;
    const rowCell = overlay.getByRole('cell', { name: matcher }).first();
    await this.clickElement(rowCell);
  }

  /**
   * Clicks an AntD nz-select top-control (by its visible text) and selects an option from the overlay
   * by matching option content text. Scopes search to the currently visible overlay for reliability.
   *
   * @param controlHasText - Text or RegExp expected in the nz-select-top-control (e.g., 'Select Cargos')
   * @param value - The visible text of the option to select
   * @param timeout - Optional timeout for waits (default 10000ms)
   */
  protected async selectFromAntdNzSelect(controlHasText: string | RegExp, value: string, timeout: number = 10000): Promise<void> {
    // Click the select control
    await this.page
      .locator('nz-select-top-control')
      .filter({ hasText: controlHasText })
      .first()
      .click({ timeout });

    // Wait for the overlay
    const overlay = this.page
      .locator('.cdk-overlay-pane')
      .filter({ has: this.page.locator('.ant-select-dropdown') })
      .last();
    await overlay.waitFor({ state: 'visible', timeout });

    // Escape special regex chars in the value
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    // Click the option content within overlay
    await overlay
      .locator('.ant-select-item-option-content')
      .filter({ hasText: new RegExp(escaped, 'i') })
      .first()
      .click({ timeout });

    // Close if backdrop exists (best-effort)
    await this.page.locator('.cdk-overlay-backdrop').first().click().catch(() => {});
  }

  /**
   * Clicks an AntD nz-select top-control (by its visible text) and selects an option from the overlay,
   * WITHOUT clicking the backdrop afterwards. Use when the overlay should auto-close or must remain open.
   *
   * @param controlHasText - Text or RegExp expected in the nz-select-top-control (e.g., 'Select Inspection Type')
   * @param value - The visible text of the option to select
   * @param timeout - Optional timeout for waits (default 10000ms)
   */
  protected async selectFromAntdNzSelectNoBackdrop(controlHasText: string | RegExp, value: string, timeout: number = 10000): Promise<void> {
    await this.page
      .locator('nz-select-top-control')
      .filter({ hasText: controlHasText })
      .first()
      .click({ timeout });

    const overlay = this.page
      .locator('.cdk-overlay-pane')
      .filter({ has: this.page.locator('.ant-select-dropdown') })
      .last();
    await overlay.waitFor({ state: 'visible', timeout });

    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const optionExact = new RegExp(`^\\s*${escaped}\\s*$`, 'i');
    await overlay.getByText(optionExact).first().click({ timeout });
    // Intentionally NOT clicking backdrop here
  }

  /**
   * With a date picker already opened, select the given day (defaults to 10th of current month)
   * and press Set. Works with aria-label pattern like "September 10, ...".
   *
   * @param day - Day of month to pick (default: '10')
   */
  protected async pickCurrentMonthDayAndSet(day: string = '10'): Promise<void> {
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const now = new Date();
    const monthName = monthNames[now.getMonth()];
    const dayCell = this.page.getByLabel(new RegExp(`${monthName}\\s+${day}\\s*,`, 'i')).getByText(day).first();
    await dayCell.click();
    await this.page.waitForTimeout(2000);
    await this.page.getByRole('button', { name: /^set$/i }).click();
  }

  /**
   * Opens a date picker, shifts the visible month by a number of months, then selects the given day.
   * Use this when the required date is not in the currently displayed month (e.g., EOM rollover).
   *
   * @param identifier - The label/identifier for the date input (same as setCustomDate)
   * @param day - Day of month to select (e.g., '1')
   * @param shiftMonths - Number of months to shift. Positive for next months, negative for previous.
   * @param identifierType - Locator strategy
   * @param containerSelector - Optional container scoping selector
   */
  protected async setCustomDateWithMonthShift(
    identifier: string,
    day: string,
    shiftMonths: number,
    identifierType: 'role' | 'label' | 'placeholder' | 'testId' | 'css' = 'role',
    containerSelector?: string
  ): Promise<void> {
    // Open the picker using the same logic as setCustomDate up to showing the calendar
    const baseLocator = containerSelector ? this.page.locator(containerSelector) : this.page;
    let dateInput: Locator;

    switch (identifierType) {
      case 'role': {
        const cleanIdentifier = identifier.replace(/\s*\*?\s*$/, '').trim();
        dateInput = baseLocator
          .getByRole('textbox', { name: new RegExp(cleanIdentifier, 'i') })
          .or(baseLocator.getByLabel(cleanIdentifier, { exact: false }))
          .or(baseLocator.locator(`label:has-text("${identifier}") ~ * input`))
          .or(baseLocator.locator(`label:has-text("${identifier}")`).locator('xpath=following::*//input').first())
          .first();
        break;
      }
      case 'label': {
        const labelIdentifier = identifier.replace(/\s*\*?\s*$/, '').trim();
        dateInput = baseLocator
          .getByLabel(labelIdentifier, { exact: false })
          .or(baseLocator.getByLabel(labelIdentifier, { exact: true }))
          .or(baseLocator.locator(`label:has-text("${identifier}")`).locator('xpath=following::*//input').first())
          .first();
        break;
      }
      case 'placeholder':
        dateInput = baseLocator.getByPlaceholder(identifier);
        break;
      case 'testId':
        dateInput = baseLocator
          .getByTestId(identifier)
          .or(baseLocator.locator(`[data-testid="${identifier}"] input`))
          .first();
        break;
      case 'css':
        dateInput = baseLocator.locator(identifier);
        break;
      default:
        throw new Error(`Unsupported identifier type: ${identifierType}`);
    }

    await dateInput.waitFor({ state: 'visible', timeout: 10000 });
    await dateInput.click();

    const calendar = this.page.locator('.owl-dt-container, .owl-dt-popup-container, [role="dialog"]');
    await calendar.waitFor({ state: 'visible', timeout: 5000 });

    // Shift months if needed
    if (shiftMonths !== 0) {
      const nextSelectors = [
        calendar.locator('[aria-label*="Next" i]'),
        calendar.locator('.owl-dt-control-arrow-button').last(),
      ];
      const prevSelectors = [
        calendar.locator('[aria-label*="Previous" i]'),
        calendar.locator('.owl-dt-control-arrow-button').first(),
      ];

      const clickSafely = async (btn: Locator) => {
        await btn.first().waitFor({ timeout: 2000 }).catch(() => {});
        await btn.first().click({ timeout: 2000 }).catch(() => {});
        await this.page.waitForTimeout(150); // allow calendar to re-render
      };

      const goNext = async () => {
        for (const sel of nextSelectors) {
          if (await sel.first().isVisible().catch(() => false)) {
            await clickSafely(sel);
            return true;
          }
        }
        return false;
      };

      const goPrev = async () => {
        for (const sel of prevSelectors) {
          if (await sel.first().isVisible().catch(() => false)) {
            await clickSafely(sel);
            return true;
          }
        }
        return false;
      };

      const steps = Math.abs(shiftMonths);
      for (let i = 0; i < steps; i++) {
        const moved = shiftMonths > 0 ? await goNext() : await goPrev();
        if (!moved) {
          console.warn('Could not locate month navigation controls in date picker');
          break;
        }
      }
    }

    // Now select the desired day in the (possibly) shifted month
    const normalizedDay = parseInt(day, 10).toString();
    const dayButton = calendar
      .locator('.owl-dt-calendar-cell-content')
      .filter({ hasText: new RegExp(`^\\s*${normalizedDay}\\s*$`) })
      .and(calendar.locator(':not(.owl-dt-calendar-cell-out)'))
      .first();

    await dayButton.waitFor({ state: 'visible', timeout: 5000 });
    await this.page.waitForTimeout(300);
    await dayButton.click();

    // Wait for calendar to close as in setCustomDate
    await this.page.waitForTimeout(100);
    await calendar.waitFor({ state: 'hidden', timeout: 1500 }).catch(async () => {
      // Fallback: click outside
      await this.page.click('body', { position: { x: 10, y: 10 } }).catch(() => {});
      await this.page.waitForTimeout(300);
    });
  }

  /**
   * Navigate to a specific URL path
   * @param path - The path to navigate to (e.g., '/manage-inventory/containers')
   * @param options - Additional navigation options
   */
  protected async navigateToPath(
    path: string,
    options: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' } = {}
  ): Promise<void> {
    const url = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
    await this.page.goto(url, {
      waitUntil: options.waitUntil || 'networkidle',
    });
  }

  /**
 * Navigate to a section in the application using the main navigation
 * 
 * @param section - The name of the main section (e.g., 'Operations')
 * @param options - Navigation options
 * @param options.subsection - Optional subsection name
 * @param options.item - Optional item name under subsection
 * @param options.waitForURL - URL pattern to wait for after navigation
 * @param options.waitForElement - Optional locator to wait for after navigation
 * 
 * @example
 * // Basic navigation
 * await navigateToSection('Operations');
 * 
 * // With subsection and item
 * await navigateToSection('Operations', {
 *   subsection: 'Gate In',
 *   item: 'Container',
 *   waitForURL: /container-gate-in/
 * });
 */
  async navigateToSection(
    section: string,
    subsection?: string,
    item?: string,
    waitForURL?: string | RegExp
  ): Promise<void> {
    
    // Main section click
    const sectionLocator = this.page.locator('.nav .menu_text', { 
      hasText: section 
    });
    await sectionLocator.click();
    
    // Subsection handling
    if (subsection) {
      const subsectionLocator = this.page.getByText(subsection).first();
      
      if (item) {
        await subsectionLocator.hover();
        await this.page.waitForTimeout(300);
        const itemLocator = this.page.getByText(item).first();
        await itemLocator.click();
      } else {
        await subsectionLocator.click();
      }
    }
    
    // Optional URL wait
    if (waitForURL) {
      await this.page.waitForURL(waitForURL);
    }
    
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate via collapsed sidebar pattern: section tile -> mid-level button -> final link
   *
   * @param options.sectionText Visible text of the section tile (e.g., 'Docs', 'Operations')
   * @param options.sectionNth Zero-based index for the tile if there are multiple matches (e.g., 3 for the 4th)
   * @param options.buttonText Mid-level button text to click (e.g., 'Export', 'Job Orders')
   * @param options.linkText Final link text to click (e.g., 'Shipping Bill', 'Export')
   * @param options.waitForURL Optional URL to await after navigation
   */
  protected async navigateCollapsedMenu(options: {
    sectionText: string;
    sectionNth: number;
    buttonText: string | RegExp;
    linkText: string | RegExp;
    linkHrefIncludes?: string; // Optional href substring to disambiguate similar link names
    waitForURL?: string | RegExp;
  }): Promise<void> {
    const { sectionText, sectionNth, buttonText, linkText, linkHrefIncludes, waitForURL } = options;

    // Click the section tile in collapsed sidebar
    const sectionLocator = this.page
      .locator('app-sidebar-new-collapsed div')
      .filter({ hasText: sectionText })
      .nth(sectionNth);

    await this.clickElement(sectionLocator);

    // Click the intermediate button
    await this.clickElement(this.page.getByRole('button', { name: buttonText }));

    // Click the final link (with optional href filter to avoid strict mode violations)
    let link = this.page.getByRole('link', { name: linkText });
    if (linkHrefIncludes) {
      link = link.filter({ has: this.page.locator(`a[href*="${linkHrefIncludes}"]`) });
    }
    await this.clickElement(link.first());

    // Optional URL wait
    if (waitForURL) {
      await this.page.waitForURL(waitForURL);
    }

    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify the current page URL matches the expected pattern
   * @param urlPattern - The URL pattern to match (string or RegExp)
   */
  protected async verifyUrl(urlPattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(urlPattern);
  }

  /**
   * Verify a page element is visible and contains the expected text
   * @param element - The element locator
   * @param expectedText - The expected text (string or RegExp)
   */
  protected async verifyElementText(
    element: Locator,
    expectedText: string | RegExp
  ): Promise<void> {
    await expect(element).toBeVisible();
    await expect(element).toContainText(expectedText);
  }

  /**
   * Selects an option from a dropdown field with improved reliability
   * 
   * @param fieldName - The label or form control name of the field
   * @param value - The value to select from the dropdown
   * @param fieldId - Optional ID for more precise targeting
   * @returns A promise that resolves when the option is selected
   * @throws Error if the field cannot be found or the selection fails
   * 
   * @example
   * // Basic usage
   * await selectOption('Country', 'United States');
   * 
   * // With field ID
   * await selectOption('Country', 'United States', 'country-select');
   */
  async selectOption(fieldName: string, value: string, fieldId?: string): Promise<void> {
    // Input validation
    if (!fieldName?.trim()) {
      throw new Error('fieldName is required and cannot be empty');
    }
    if (!value?.trim()) {
      throw new Error('value is required and cannot be empty');
    }

    try {
      let dropdown: Locator;

      // Strategy 1: Use ID if provided
      if (fieldId) {
        dropdown = this.page.locator(`#${fieldId}`).first();

        if (await dropdown.count() === 0) {
          throw new Error(`Element with ID "${fieldId}" not found`);
        }
      } else {
        // Strategy 2: Try multiple fallback approaches
        dropdown = await this.findDropdownByName(fieldName);
      }

      // Wait for element to be ready
      await dropdown.waitFor({ state: 'visible' });

      // Determine dropdown type before interaction
      const elementInfo = await dropdown.evaluate(el => ({
        tagName: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        type: el.getAttribute('type')
      }));

      // Handle selection based on dropdown type
      await this.selectByType(dropdown, value, elementInfo);

    } catch (error) {
      const context = `fieldName: "${fieldName}", value: "${value}"${fieldId ? `, fieldId: "${fieldId}"` : ''}`;
      const errorMsg = `Failed to select dropdown option (${context})`;
      console.error(errorMsg, error);
      throw new Error(`${errorMsg}. ${error.message}`);
    }
  }

  /**
   * Locates a dropdown element using multiple strategies
   * 
   * @param fieldName - The name or label of the dropdown field to find
   * @returns A Playwright Locator for the found dropdown
   * @throws Error if no matching dropdown is found
   * 
   * @remarks
   * Tries multiple strategies in order:
   * 1. Form control name
   * 2. Label association
   * 3. Text-based parent search
   * 4. Aria-label attribute
   */
  protected async findDropdownByName(fieldName: string): Promise<Locator> {
    console.log(`Finding dropdown by name: ${fieldName}`);
    const strategies = [
      // Strategy 1: Form control name
      () => this.page.locator(`select[formcontrolname="${fieldName}"]`),

      // Strategy 2: Label association
      () => this.page.getByLabel(fieldName, { exact: false }),

      // Strategy 3: Text-based parent search
      () => this.page.locator('div')
        .filter({ hasText: new RegExp(`^${fieldName}`, 'i') })
        .locator('select')
        .or(this.page.locator('div')
          .filter({ hasText: new RegExp(`^${fieldName}`, 'i') })
          .locator('[role="combobox"]'))
        .or(this.page.locator('div')
          .filter({ hasText: new RegExp(`^${fieldName}`, 'i') })
          .locator('[role="listbox"]')),

      // Strategy 4: Aria-label attribute
      () => this.page.locator(`[aria-label*="${fieldName}" i]`)
        .locator('select')
        .or(this.page.locator(`[aria-label*="${fieldName}" i]`)
          .locator('[role="combobox"]'))
        .or(this.page.locator(`[aria-label*="${fieldName}" i]`)
          .locator('[role="listbox"]')),
    ];

    for (const [index, strategy] of strategies.entries()) {
      const locator = strategy().first();
      if (await locator.count() > 0) {
        console.log(`Found dropdown using strategy ${index + 1}`);
        return locator;
      }
    }

    throw new Error(`Dropdown with fieldName "${fieldName}" not found using any strategy`);
  }

  /**
   * Handles selection based on the type of dropdown element
   * 
   * @param dropdown - The dropdown locator
   * @param value - The value to select
   * @param elementInfo - Information about the dropdown element
   * @returns A promise that resolves when selection is complete
   * @throws Error if the selection fails
   * 
   * @remarks
   * Supports native HTML select, ARIA combobox, and custom dropdowns
   */
  protected async selectByType(dropdown: Locator, value: string, elementInfo: any): Promise<void> {
    const { tagName, role } = elementInfo;

    if (tagName === 'select') {
      // Native HTML select
      await dropdown.selectOption(value);

    } else if (role === 'combobox') {
      // ARIA combobox (could be editable or not)
      await dropdown.click();

      // Try direct selection first
      try {
        await dropdown.selectOption(value);
      } catch {
        // Fallback: type and select from options
        await dropdown.fill(value);
        await this.waitAndClickOption(value);
      }

    } else if (role === 'listbox') {
      // ARIA listbox
      await dropdown.click();
      await this.waitAndClickOption(value);

    } else {
      // Custom dropdown - try multiple approaches
      await dropdown.click();

      // Wait a bit for dropdown to open
      await this.page.waitForTimeout(100);

      // Try clicking option directly
      try {
        await this.waitAndClickOption(value);
      } catch {
        // Fallback: try typing then selecting
        await dropdown.fill(value);
        await this.waitAndClickOption(value, false); // Less strict matching
      }
    }
  }

  /**
   * Waits for and clicks a dropdown option with retry logic
   * 
   * @param value - The text of the option to select
   * @param exact - Whether to match the option text exactly
   * @returns A promise that resolves when the option is clicked
   * @throws Error if the option is not found or clickable
   * 
   * @remarks
   * Tries multiple selector strategies to find the option
   */
  protected async waitAndClickOption(value: string, exact: boolean = true): Promise<void> {
    const optionSelectors = [
      this.page.getByRole('option', { name: value, exact }),
      this.page.locator('[role="option"]').filter({ hasText: exact ? value : new RegExp(value, 'i') }),
      this.page.locator('li, .option, .dropdown-item').filter({ hasText: exact ? value : new RegExp(value, 'i') })
    ];

    for (const selector of optionSelectors) {
      try {
        await selector.first().waitFor({ timeout: 2000 });
        await selector.first().click();
        return;
      } catch {
        continue; // Try next selector
      }
    }

    throw new Error(`Option "${value}" not found or not clickable`);
  }

  /**
   * Selects an option from an Ant Design dropdown
   * 
   * @param formControlName - The form control name of the dropdown
   * @param value - The text of the option to select
   * @returns A promise that resolves when the selection is complete
   * 
   * @example
   * // Basic usage
   * await selectAntdField('country', 'United States');
   */
  async selectAntdField(formControlName: string, value: string): Promise<void> {
    const select = this.page.locator(`[formcontrolname="${formControlName}"]`);
    await select.locator('nz-select-top-control').click();
    await this.page.waitForTimeout(300);
    await this.page.getByText(value).click();
  }

  /**
   * Selects an option from a custom Ant Design dropdown component
   * 
   * @param identifier - The identifier to locate the dropdown
   * @param value - The text of the option to select
   * @param identifierType - The type of identifier to use (id, placeholder, testId, or name)
   * @param options - Additional options for the selection
   * @param options.timeout - Maximum time to wait in milliseconds
   * @param options.caseSensitive - Whether the value matching is case sensitive
   * @param options.scrollToOption - Whether to scroll to find the option
   * @returns A promise that resolves when the selection is complete
   * @throws Error if the dropdown cannot be found or the selection fails
   * 
   * @example
   * // Using ID
   * await selectAntdFieldForCustomComponent('country-select', 'United States', 'id');
   * 
   * // Using placeholder
   * await selectAntdFieldForCustomComponent('Select country', 'United States', 'placeholder');
   */
  async selectAntdFieldForCustomComponent(
    identifier: string,
    value: string,
    identifierType: 'id' | 'placeholder' | 'testId' | 'name' = 'id',
    options: {
      timeout?: number;
      caseSensitive?: boolean;
      scrollToOption?: boolean;
    } = {}
  ): Promise<void> {
    const { timeout = 10000, caseSensitive = false, scrollToOption = true } = options;
    let appMultiSelect: Locator;

    // Find the app-multi-select component
    switch (identifierType) {
      case 'id':
        appMultiSelect = this.page.locator(`app-multi-select[id="${identifier}"]`);
        break;
      case 'name':
        appMultiSelect = this.page.locator(`app-multi-select[ng-reflect-name="${identifier}"]`);
        break;
      case 'placeholder':
        appMultiSelect = this.page.locator(`app-multi-select[ng-reflect-placeholder="${identifier}"]`);
        break;
      case 'testId':
        appMultiSelect = this.page.locator(`app-multi-select[data-testid="${identifier}"]`);
        break;
      default:
        throw new Error(`Unsupported identifierType: ${identifierType}`);
    }

    // Verify element exists
    try {
      await appMultiSelect.waitFor({ state: 'visible', timeout });
    } catch {
      throw new Error(`Could not find app-multi-select with ${identifierType} "${identifier}" within ${timeout}ms`);
    }

    // Check if disabled
    const isDisabled = await appMultiSelect.getAttribute('ng-reflect-disable');
    if (isDisabled === 'true') {
      throw new Error(`Multi-select with ${identifierType} "${identifier}" is disabled`);
    }

    // Find and click the selector
    const nzSelect = appMultiSelect.locator('nz-select');
    const selector = nzSelect.locator('.ant-select-selector');

    // Add retry logic with overlay handling
    const maxAttempts = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        // Wait for any overlay backdrops to disappear
        await this.page.waitForSelector('.cdk-overlay-backdrop', { state: 'hidden', timeout: 5000 })
          .catch(() => console.log('No overlay backdrop found or it never disappeared'));

        // Try to click the selector
        await selector.click({ timeout: 10000 });
        lastError = null;
        break; // Success!
      } catch (error) {
        lastError = error as Error;
        console.log(`Attempt ${attempt} failed:`, error);
        
        if (attempt === maxAttempts) break;
        
        // Try to remove any blocking overlays
        await this.page.evaluate(() => {
          const backdrops = Array.from(document.querySelectorAll('.cdk-overlay-backdrop'));
          backdrops.forEach(backdrop => {
            if (backdrop && backdrop.parentNode) {
              (backdrop as HTMLElement).style.display = 'none';
            }
          });
        }).catch(() => {});
        
        // Wait a bit before retrying
        await this.page.waitForTimeout(1000);
      }
    }

    // If we still have an error after all attempts, rethrow it
    if (lastError) {
      throw lastError;
    }

    // Wait for the CDK overlay dropdown to appear
    const dropdown = this.page.locator('.cdk-overlay-container nz-option-container.ant-select-dropdown');
    await dropdown.waitFor({ state: 'visible', timeout });

    // Wait for virtual scroll viewport to be ready
    const virtualScrollViewport = dropdown.locator('cdk-virtual-scroll-viewport');
    await virtualScrollViewport.waitFor({ state: 'visible', timeout: 5000 });

    // Create regex pattern based on case sensitivity
    const pattern = caseSensitive
      ? new RegExp(`^\\s*${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`)
      : new RegExp(`^\\s*${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`, 'i');

    // Look for the option in nz-option-item elements
    let option = dropdown
      .locator('nz-option-item')
      .filter({ hasText: pattern })
      .first();

    // Check if option is immediately visible
    let optionVisible = await option.isVisible().catch(() => false);

    if (!optionVisible && scrollToOption) {
      // If not visible, try scrolling to find it
      // Get all available options first to see what we're working with
      const allOptions = await dropdown.locator('nz-option-item').allTextContents();
      console.log(`Available options: [${allOptions.map(opt => opt.trim()).join(', ')}]`);

      // Try scrolling down to find more options
      const scrollContainer = virtualScrollViewport;
      let scrollAttempts = 0;
      const maxScrollAttempts = 5;

      while (!optionVisible && scrollAttempts < maxScrollAttempts) {
        // Scroll down in the virtual scroll viewport
        await scrollContainer.evaluate((el) => {
          el.scrollTop += 100;
        });

        // Wait a bit for virtual scroll to update
        await this.page.waitForTimeout(200);

        // Check if our option is now visible
        option = dropdown
          .locator('nz-option-item')
          .filter({ hasText: pattern })
          .first();

        optionVisible = await option.isVisible().catch(() => false);
        scrollAttempts++;
      }
    }

    if (!optionVisible) {
      // Get final list of available options for error message
      const availableOptions = await dropdown
        .locator('nz-option-item')
        .allTextContents();

      throw new Error(
        `Could not find option "${value}" in select. Available options: [${availableOptions.map(opt => opt.trim()).join(', ')}]`
      );
    }

    // Click the option
    try {
      await option.waitFor({ state: 'visible', timeout: 3000 });
      await option.click();
    } catch (error) {
      // Try clicking the option content div instead
      const optionContent = option.locator('.ant-select-item-option-content');
      await optionContent.click();
    }

    // Check if this is a multi-select dropdown
    const isMultiSelect = await nzSelect.getAttribute('ng-reflect-nz-mode') === 'multiple';

    if (isMultiSelect) {
      // For multi-select: verify selection and optionally close manually
      await this.page.waitForTimeout(500);
      const selectedItems = await nzSelect.locator('.ant-select-selection-item');
      const isSelected = await selectedItems.getByText(value, { exact: false }).isVisible().catch(() => false);
      
      if (!isSelected) {
        throw new Error(`Option "${value}" was not successfully selected`);
      }
      
      // Close the dropdown
      await this.page.keyboard.press('Escape');
    } else {
      // For single-select: wait for dropdown to auto-close
      await dropdown.waitFor({ state: 'hidden', timeout: 5000 });
    }

    // Verify selection was successful
    try {
      const selectedText = await nzSelect.locator('.ant-select-selection-item').textContent();
      if (selectedText && selectedText.trim() !== value.trim()) {
        console.warn(`Expected "${value}" but selected "${selectedText.trim()}"`);
      }
    } catch {
      // Selection verification failed, but that's okay
      console.log('Could not verify selection, but click was successful');
    }
  }

  /**
   * Gets a form field locator with fallback strategies
   * 
   * @param fieldName - The name or label of the form field to find
   * @returns A Playwright Locator for the form field
   * 
   * @remarks
   * Tries to find the field by label first, then falls back to form control name
   */
  protected getFormField(fieldName: string): Locator {
    // First try to find by label text
    const labelLocator = this.page.getByLabel(fieldName, { exact: false });

    // Then try by form control name
    const inputLocator = this.page.locator(`[formcontrolname="${fieldName}"]`);

    // Return the first one that exists
    return labelLocator.or(inputLocator);
  }

  /**
   * Selects a specific day in a date picker input field using the ngx-owl-date-time component.
   * This version handles the single-select calendar that auto-closes after day selection.
   *
   * @param identifier - The identifier for the date picker input
   * @param day - The day of the month to select (e.g., "15" for the 15th)
   * @param identifierType - The locator strategy to use (defaults to 'role' for best accessibility)
   * @param containerSelector - Optional container to scope the search
   * @returns A promise that resolves when the day is selected and the calendar closes
   * @throws Error if the date input cannot be found or the day cannot be selected
   * 
   * @example
   * // Best practice: Using role (most accessible and reliable)
   * await setCustomDate('Valid Till', '15');
   * 
   * // Using accessible label (second best)
   * await setCustomDate('Valid Till', '15', 'label');
   * 
   * // Using placeholder (when no proper label exists)
   * await setCustomDate('Select Validity Date', '15', 'placeholder');
   */
protected async setCustomDate(
  identifier: string,
  day: string,
  identifierType: 'role' | 'label' | 'placeholder' | 'testId' | 'css' = 'role',
  containerSelector?: string
): Promise<void> {
  // Quick page check
  if (this.page.isClosed()) {
    throw new Error('Cannot interact with date picker: Page is closed');
  }

  const baseLocator = containerSelector ? this.page.locator(containerSelector) : this.page;
  let dateInput: Locator;

  // Simplified locator selection - no premature await calls
  switch (identifierType) {
    case 'role':
      // Try multiple role-based approaches in order of preference
      const cleanIdentifier = identifier.replace(/\s*\*?\s*$/, '').trim();

      dateInput = baseLocator
        .getByRole('textbox', { name: new RegExp(cleanIdentifier, 'i') })
        .or(baseLocator.getByLabel(cleanIdentifier, { exact: false }))
        .or(baseLocator.locator(`label:has-text("${identifier}") ~ * input`))
        .or(baseLocator.locator(`label:has-text("${identifier}")`)
          .locator('xpath=following::*//input').first())
        .first();
      break;

    case 'label':
      const labelIdentifier = identifier.replace(/\s*\*?\s*$/, '').trim();

      dateInput = baseLocator
        .getByLabel(labelIdentifier, { exact: false })
        .or(baseLocator.getByLabel(labelIdentifier, { exact: true }))
        .or(baseLocator.locator(`label:has-text("${identifier}")`)
          .locator('xpath=following::*//input').first())
        .first();
      break;

    case 'placeholder':
      dateInput = baseLocator.getByPlaceholder(identifier);
      break;

    case 'testId':
      dateInput = baseLocator
        .getByTestId(identifier)
        .or(baseLocator.locator(`[data-testid="${identifier}"] input`))
        .first();
      break;

    case 'css':
      dateInput = baseLocator.locator(identifier);
      break;

    default:
      throw new Error(`Unsupported identifier type: ${identifierType}`);
  }

  // Wait for the input to be ready - this is where we actually interact with the page
  try {
    await dateInput.waitFor({ state: 'visible', timeout: 10000 });
    await dateInput.click();
  } catch (error) {
    throw new Error(`Could not find or interact with date input using ${identifierType} strategy: "${identifier}". ${error.message}`);
  }

  // Wait for calendar to appear
  const calendar = this.page.locator('.owl-dt-container, .owl-dt-popup-container, [role="dialog"]');

  try {
    await calendar.waitFor({ state: 'visible', timeout: 5000 });
  } catch (error) {
    throw new Error(`Calendar did not appear after clicking date input: ${error.message}`);
  }

  // Select the day - this should auto-close the calendar
  const normalizedDay = parseInt(day, 10).toString();

  const dayButton = calendar
    .locator('.owl-dt-calendar-cell-content')
    .filter({ hasText: new RegExp(`^\\s*${normalizedDay}\\s*$`) })
    .and(calendar.locator(':not(.owl-dt-calendar-cell-out)')) // Exclude days from other months
    .first();

  try {
    await dayButton.waitFor({ state: 'visible', timeout: 5000 });
    
    // IMPORTANT: Wait for any Angular animations to complete before clicking
    // The calendar might still be animating in
    await this.page.waitForTimeout(300);
    
    await dayButton.click();
    
    console.log(`Clicked day ${day} in calendar`);
  } catch (error) {
    throw new Error(`Could not select day ${day} from calendar: ${error.message}`);
  }

  // Wait for Angular animations to complete and calendar to close
  // This is the critical part for ngx-owl-date-time
  try {
    // First, wait for the Angular animation to start (opacity/transform changes)
    await this.page.waitForTimeout(100);
    
    // Then wait for the calendar to be hidden
    // Increased timeout to handle Angular animations properly
    await calendar.waitFor({ 
      state: 'hidden', 
      timeout: 1000 // Longer timeout for Angular animations
    });
    
    console.log(`Calendar closed successfully after selecting day ${day}`);
  } catch (timeoutError) {
    // If calendar doesn't hide, check if it's in a closing animation state
    try {
      // Check if calendar is animating out (common Angular animation pattern)
      const calendarStyle = await calendar.getAttribute('style');
      const hasClosingAnimation = calendarStyle && (
        calendarStyle.includes('opacity: 0') || 
        calendarStyle.includes('transform: scale(0') ||
        calendarStyle.includes('visibility: hidden')
      );
      
      if (hasClosingAnimation) {
        // Wait a bit more for animation to complete
        await this.page.waitForTimeout(1000);
        console.log(`Calendar is animating out after selecting day ${day}`);
        return; // Consider this successful
      }
      
      // Check if date was actually selected by verifying input value
      const inputValue = await dateInput.inputValue().catch(() => '');
      const inputHasDate = inputValue && (
        inputValue.includes(normalizedDay) || 
        inputValue.length > 0 // Any value indicates selection
      );
      
      if (inputHasDate) {
        console.log(`Date selection successful despite calendar visibility. Input value: ${inputValue}`);
        
        // Try to force close by clicking outside one more time
        await this.page.click('body', { position: { x: 10, y: 10 } });
        await this.page.waitForTimeout(500);
        
        return; // Consider this successful since date was selected
      }
      
      // If we get here, something went wrong
      throw new Error(`Calendar did not close within 6 seconds and date selection could not be verified for day ${day}`);
      
    } catch (verificationError) {
      console.warn(`Calendar close verification failed: ${verificationError.message}`);
      
      // Final attempt: check if calendar is actually still visible
      const isStillVisible = await calendar.isVisible().catch(() => false);
      if (!isStillVisible) {
        console.log(`Calendar is actually hidden, selection appears successful`);
        return;
      }
      
      throw new Error(`Calendar remained open after selecting day ${day}. This might indicate an issue with the component or page state.`);
    }
  }
}

  /**
   * Utility method that tries multiple strategies automatically
   * More reliable for complex scenarios
   */
  protected async setDateWithFallback(labelText: string, day: string, containerSelector?: string): Promise<void> {
    const strategies: Array<{ type: 'role' | 'label' | 'placeholder', identifier: string }> = [
      { type: 'role', identifier: labelText },
      { type: 'label', identifier: labelText },
      { type: 'placeholder', identifier: 'Select Validity Date' }, // Common placeholder
      { type: 'placeholder', identifier: 'Select Date' },
    ];

    let lastError: Error | null = null;

    for (const { type, identifier } of strategies) {
      try {
        await this.setCustomDate(identifier, day, type, containerSelector);
        return; // Success
      } catch (error) {
        lastError = error as Error;
        console.log(`Strategy '${type}' with '${identifier}' failed, trying next...`);
      }
    }

    throw new Error(`All date picker strategies failed. Last error: ${lastError?.message}`);
  }

  /**
   * Fills an input field with the specified value
   * 
   * @param fieldName - The label, placeholder, or form control name of the field
   * @param value - The value to fill
   * @param options - Additional options
   * @param options.exactLabel - Whether to match the label exactly (default: false)
   * @param options.fieldId - Optional ID for more precise targeting
   * @param options.clear - Whether to clear the field before filling (default: true)
   * @returns A promise that resolves when the field is filled
   * @throws Error if the field cannot be found or the filling fails
   * 
   * @example
   * // Basic usage
   * await fillInput('Username', 'johnDoe');
   * 
   * // With field ID
   * await fillInput('Username', 'johnDoe', { fieldId: 'username-field' });
   * 
   * // Without clearing the field
   * await fillInput('Username', 'johnDoe', { clear: false });
   */
  async fillInput(
    fieldName: string,
    value: string,
    options: {
      exactLabel?: boolean;
      fieldId?: string;
      clear?: boolean;
    } = {}
  ): Promise<void> {
    const {
      exactLabel = false,
      fieldId,
      clear = true
    } = options;

    try {
      let field: Locator;

      // Strategy 1: Use ID if provided
      if (fieldId) {
        field = this.page.locator(`#${fieldId}`).first();
        if (await field.count() === 0) {
          throw new Error(`Input with ID "${fieldId}" not found`);
        }
      }
      // Strategy 2: Try to find by form control name
      else {
        field = this.page.locator(`[formcontrolname="${fieldName}"]`).first();

        // Strategy 3: Try to find by label if not found by form control
        if (await field.count() === 0) {
          field = this.page.getByLabel(fieldName, { exact: exactLabel });
        }

        // Strategy 4: Try to find by placeholder
        if (await field.count() === 0) {
          field = this.page.getByPlaceholder(fieldName, { exact: exactLabel });
        }
      }

      // Wait for field to be ready
      await field.waitFor({ state: 'visible' });

      // Clear the field if requested
      if (clear) {
        await field.clear();
        // Wait a brief moment after clearing
        await this.page.waitForTimeout(100);
      }

      // Fill the field
      await field.fill(value);

      // Verify the value was set correctly
      const actualValue = await field.inputValue();
      if (actualValue !== value) {
        throw new Error(`Failed to set value. Expected: "${value}", Actual: "${actualValue}"`);
      }

    } catch (error) {
      const context = `fieldName: "${fieldName}", value: "${value}"${fieldId ? `, fieldId: "${fieldId}"` : ''}`;
      console.error(`Error filling input field (${context}):`, error);
      throw new Error(`Failed to fill input field (${context}). ${error.message}`);
    }
  }

  /**
   * Selects an option from an autocomplete field
   * 
   * This function handles the common pattern of interacting with autocomplete/dropdown fields
   * by clicking the input, typing search text, and selecting a matching option from the results.
   * It uses a two-tier approach for element location: ID-based targeting (preferred) or 
   * text-based fallback targeting.
   * 
   * @async
   * @function selectAutocomplete
   * @param {string} fieldName - Display name of the field (used for logging and fallback locator)
   * @param {string} searchText - Text to search for and select from the dropdown options
   * @param {string} [placeholder="Select"] - Optional placeholder text of the input field for element identification
   * @param {string} [fieldId] - Optional HTML ID attribute of the input field for precise targeting
   * @returns {Promise<void>} Promise that resolves when the selection is complete
   * @throws {Error} Throws error if element cannot be found or interaction fails
   * 
   * @example
   * // Basic usage - select by field name
   * await selectAutocomplete("Country", "United States");
   * 
   * @example
   * // With custom placeholder
   * await selectAutocomplete("Location", "New York", "Choose location");
   * 
   * @example
   * // With field ID for precise targeting
   * await selectAutocomplete("Department", "Engineering", "Select department", "dept-selector");
   * 
   * @since 1.0.0
   * @author Kapil Jain
   * @version 1.0.0
   */
  async selectAutocomplete(fieldName: string, searchText: string, placeholder?: string, fieldId?: string, clickText: string = '', strictMatch: boolean = false): Promise<void> {
    try {
      let input;
      placeholder = placeholder || 'Select';
      if (fieldId) {
        // Use ID if provided for more precise targeting
        input = this.page.locator(`#${fieldId}[type="search"], #${fieldId}[placeholder="Select"], [id="${fieldId}"] input[type="search"]`).first();
      } else {
        input = this.page.getByText(fieldName)
          .locator('..') // Move to parent
          .locator(`input[type="search"][placeholder*="${placeholder}"]`)
          .first();
      }
      await input.click();
      await input.fill(searchText);
      if(clickText == '') {
        clickText = searchText;
      }
      await this.page.waitForTimeout(500); // Wait for dropdown to appear
      // Wait for dropdown
      await this.page.waitForSelector('.cdk-overlay-pane .suggestions-table', { 
        state: 'visible', 
        timeout: 5000 
      });

      // Click the row that contains your search text
      await this.page.locator('.cdk-overlay-pane .suggestions-table tbody tr')
        .filter({ hasText: searchText })
        .first()
        .click();

    } catch (error) {
      console.error(`Error in selectAutocomplete for ${fieldName}:`, error);
      throw error;
    }
  }

  /**
   * Toggles a switch/checkbox
   * 
   * @param fieldName - The form control name or label text
   * @param state - Whether to toggle on (true) or off (false)
   * @returns A promise that resolves when the toggle is complete
   * @throws Error if the toggle cannot be found or the interaction fails
   * 
   * @example
   * // Toggle on
   * await toggleSwitch('Enable notifications', true);
   * 
   * // Toggle off
   * await toggleSwitch('Enable notifications', false);
   */
  async toggleSwitch(fieldName: string, state: boolean): Promise<void> {
    try {
      // Find by label and use first() to handle multiple matches
      const toggleGroup = this.page.locator('.toggle-group')
        .filter({ has: this.page.locator('label.toggle-label', { hasText: fieldName }) })
        .first(); // Take the first match
      
      await toggleGroup.waitFor({ state: 'visible' });
  
      const switchButton = toggleGroup.locator('button.ant-switch');
      await switchButton.waitFor({ state: 'visible' });
  
      const buttonClasses = await switchButton.getAttribute('class');
      const isCurrentlyOn = buttonClasses?.includes('ant-switch-checked') || false;
  
      if (state !== isCurrentlyOn) {
        await switchButton.click();
      }
  
    } catch (error) {
      console.error(`Error toggling switch ${fieldName}:`, error);
      throw error;
    }
  }

  /**
   * Clicks an element with built-in waiting and error handling
   * 
   * @param locator - The Playwright locator for the element to click
   * @param options - Optional click options
   * @param options.timeout - Maximum time to wait in milliseconds
   * @returns A promise that resolves when the click is complete
   * @throws Error if the element cannot be found or the click fails
   * 
   * await clickElement(this.page.locator('button'));
   * 
   * // With custom timeout
   * await clickElement(this.page.locator('button'), { timeout: 5000 });
   */
  async clickElement(locator: Locator, options?: { timeout?: number }): Promise<void> {
    try {
      await locator.waitFor({ state: 'visible', timeout: options?.timeout || 10000 });
      await locator.click();
    } catch (error) {
      throw new Error(`Failed to click element: ${error.message}`);
    }
  }

  /**
   * Double-click a locator reliably by waiting for it to be visible first.
   *
   * @example
   * await dblclickElement(this.page.locator('.cell'));
   * await dblclickElement('.cell');
   * await dblclickElement(this.page.getByText('Name'), { timeout: 8000 });
   */
  async dblclickElement(locatorOrSelector: Locator | string, options?: { timeout?: number }): Promise<void> {
    try {
      const locator = typeof locatorOrSelector === 'string'
        ? this.page.locator(locatorOrSelector).first()
        : locatorOrSelector;
      await locator.waitFor({ state: 'visible', timeout: options?.timeout || 10000 });
      await locator.dblclick();
    } catch (error) {
      throw new Error(`Failed to double-click element: ${error.message}`);
    }
  }

  /**
   * Waits for a toast/notification containing the given text.
   * Prefers role-based locators (alert), falls back to overlay container text.
   */
  protected async waitForToastByText(text: string, timeout: number = 10000): Promise<void> {
    const pattern = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const toast = this.page
      .getByRole('alert', { name: pattern })
      .first()
      .or(this.page.locator('.cdk-overlay-container').getByText(pattern).first())
      .or(this.page.getByText(pattern).first());

    await toast.waitFor({ state: 'visible', timeout });
  }

/**
 * Handles a confirmation dialog if it appears
 * @param options - Configuration options
 * @param options.timeout - Time to wait for the dialog (default: 3000ms)
 * @param options.buttonText - Text to match for the confirmation button (default: /confirm|ok|yes/i)
 * @returns Promise that resolves to true if dialog was handled, false otherwise
 * 
 * @example
 * // Basic usage
 * await handleConfirmationDialog();
 * 
 * // With custom timeout and button text
 * await handleConfirmationDialog({ timeout: 5000, buttonText: /confirm/i });
 */
/**
 * Handles a confirmation dialog if it appears
 * @param options - Configuration options
 * @param options.timeout - Time to wait for the dialog (default: 3000ms)
 * @param options.buttonText - Text to match for the confirmation button (default: /confirm|ok|yes/i)
 * @returns Promise that resolves to true if dialog was handled, false otherwise
 * 
 * @example
 * // Basic usage
 * await handleConfirmationDialog();
 * 
 * // With custom timeout and button text
 * await handleConfirmationDialog({ timeout: 5000, buttonText: /confirm/i });
 * 
 * @note Uses visible text matching. Ideal for Angular modals with *ngIf or async rendering.
 */
protected async handleConfirmationDialog(options: {
  timeout?: number;
  buttonText?: string | RegExp;
} = {}): Promise<boolean> {
  const { timeout = 3000, buttonText = /confirm|ok|yes/i } = options;

  try {
    // ✅ Wait for a strong signal that the dialog is rendered: its title
    const dialogTitle = this.page.getByText('Session Already Active', { exact: false });
    await dialogTitle.waitFor({ state: 'attached', timeout }); // 'attached' = in DOM
    await dialogTitle.waitFor({ state: 'visible' }); // then ensure visible

    // ✅ Now find the confirm button by visible text (more reliable than role + name)
    const confirmButton = this.page.getByText(buttonText, { exact: false });

    // Ensure button is visible and actionable
    await confirmButton.waitFor({ state: 'visible' });
    await confirmButton.scrollIntoViewIfNeeded();

    // Click with timeout
    await confirmButton.click({ timeout: 3000 });

    // ✅ Optional: Wait for modal to disappear (better than arbitrary delay)
    const modal = this.page.locator('.modal').first();
    await modal.waitFor({ state: 'hidden', timeout: 1000 }).catch(() => {
      // Ignore — just a best-effort cleanup
    });

    return true;
  } catch (error) {
    // Dialog didn't appear or failed — log only unexpected issues
    if (
      error instanceof Error &&
      !error.message.includes('Timeout') &&
      !error.message.includes('waiting for element') &&
      !error.message.includes('element not found')
    ) {
      console.warn('Unexpected error handling confirmation dialog:', error);
    }
    return false;
  }
}

  // ========== Table Assertion Utilities ==========

  /**
   * Verifies that a table contains all expected data without caring about order
   * @param tableSelector - Selector for the table
   * @param expectedData - Array of expected data to verify
   * @param options - Additional options for verification
   */
  async verifyTableDataUnordered(
    tableSelector: string,
    expectedData: Array<{ column: string; value: string | RegExp; description?: string }>,
    options: {
      timeout?: number;
      ignoreCase?: boolean;
    } = {}
  ): Promise<void> {
    const { timeout = 5000, ignoreCase = true } = options;
    
    for (const data of expectedData) {
      const { column, value, description } = data;
      const searchValue = ignoreCase && typeof value === 'string' 
        ? new RegExp(value, 'i') 
        : value;
      
      await expect(
        this.page.locator(tableSelector).getByRole('cell', { name: searchValue }),
        `Expected to find ${description || value} in column ${column}`
      ).toBeVisible({ timeout });
    }
  }

  /**
   * Verifies that a table contains the expected number of rows with specific content
   * @param tableSelector - Selector for the table
   * @param expectedRowCount - Expected number of rows
   * @param rowContentPattern - Pattern to match row content
   */
  async verifyTableRowCount(
    tableSelector: string,
    expectedRowCount: number,
    rowContentPattern?: RegExp
  ): Promise<void> {
    const rows = rowContentPattern
      ? this.page.locator(tableSelector).getByRole('row').filter({ hasText: rowContentPattern })
      : this.page.locator(tableSelector).getByRole('row');
    
    await expect(rows).toHaveCount(expectedRowCount);
  }

    /**
   * Extracts and verifies table data as an array of objects
   * @param tableSelector - Selector for the table
   * @param columnHeaders - Array of column header names
   * @returns Promise<Array<Record<string, string>>>
   */
  async extractTableData(
    tableSelector: string,
    columnHeaders: string[]
  ): Promise<Array<Record<string, string>>> {
    const tableData: Array<Record<string, string>> = [];
    
    // Get all data rows (skip header row)
    const allRows = this.page.locator(tableSelector).getByRole('row');
    const rowCount = await allRows.count();
    
    // Skip the first row (header) and process data rows
    for (let i = 1; i < rowCount; i++) {
      const row = allRows.nth(i);
      const cells = row.getByRole('cell');
      const cellCount = await cells.count();
      
      const rowData: Record<string, string> = {};
      for (let j = 0; j < Math.min(columnHeaders.length, cellCount); j++) {
        const cellText = await cells.nth(j).textContent();
        rowData[columnHeaders[j]] = cellText?.trim() || '';
      }
      tableData.push(rowData);
    }
    
    return tableData;
  }

  /**
   * Verifies that table contains all expected values regardless of order
   * @param tableSelector - Selector for the table
   * @param expectedValues - Array of expected values
   * @param columnIndex - Column index to check (optional)
   */
  async verifyTableContainsValues(
    tableSelector: string,
    expectedValues: (string | RegExp)[],
    columnIndex?: number
  ): Promise<void> {
    for (const expectedValue of expectedValues) {
      const searchPattern = typeof expectedValue === 'string' 
        ? new RegExp(expectedValue, 'i') 
        : expectedValue;
      
      if (columnIndex !== undefined) {
        // Check specific column
        const cells = this.page.locator(tableSelector).getByRole('cell').nth(columnIndex);
        await expect(cells.filter({ hasText: searchPattern })).toHaveCount(1);
      } else {
        // Check any cell
        await expect(
          this.page.locator(tableSelector).getByRole('cell', { name: searchPattern })
        ).toBeVisible();
      }
    }
  }

  /**
   * Creates a more robust snapshot assertion that ignores order
   * @param selector - Element selector
   * @param expectedContent - Array of expected content patterns
   */
  async assertContentUnordered(
    selector: string,
    expectedContent: (string | RegExp)[]
  ): Promise<void> {
    const element = this.page.locator(selector);
    await expect(element).toBeVisible();
    
    for (const content of expectedContent) {
      const pattern = typeof content === 'string' 
        ? new RegExp(content, 'i') 
        : content;
      await expect(element.getByText(pattern)).toBeVisible();
    }
  }

  /**
   * Verifies table content with automatic scrolling support and DOM fallback
   * @param tableSelector - Selector for the table
   * @param expectedValues - Array of expected values to verify
   * @param options - Additional options for verification
   */
  async verifyTableWithScrolling(
    tableSelector: string,
    expectedValues: (string | RegExp)[],
    options: {
      timeout?: number;
      scrollStep?: number;
      maxScrollAttempts?: number;
      columnIndex?: number;
      useDomFallback?: boolean;
    } = {}
  ): Promise<void> {
    const { 
      timeout = 10000, 
      scrollStep = 200, 
      maxScrollAttempts = 10,
      columnIndex,
      useDomFallback = true
    } = options;

    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    for (const expectedValue of expectedValues) {
      const searchPattern = typeof expectedValue === 'string' 
        ? new RegExp(expectedValue, 'i') 
        : expectedValue;

      let found = false;
      let scrollAttempts = 0;

      // First, try to find the element in visible content
      while (!found && scrollAttempts < maxScrollAttempts) {
        try {
          // Try to find the element
          let targetElement;
          if (columnIndex !== undefined) {
            // Check specific column
            const rows = table.getByRole('row');
            const rowCount = await rows.count();
            const columnContents: string[] = [];
            
            // Get all cells in the specified column
            for (let i = 0; i < rowCount; i++) {
              const row = rows.nth(i);
              const cells = row.getByRole('cell');
              const cellCount = await cells.count();
              
              if (columnIndex < cellCount) {
                const cellText = await cells.nth(columnIndex).textContent();
                columnContents.push(cellText?.trim() || '');
              }
            }
            
            console.log("cells for column index", columnIndex, columnContents);
            targetElement = table.getByRole('cell').filter({ hasText: searchPattern }).first();
          } else {
            // Check any cell
            targetElement = table.getByRole('cell', { name: searchPattern });
          }

          // Check if element is visible
          if (await targetElement.isVisible({ timeout: 2000 })) {
            found = true;
            console.log(`Found visible element with value "${expectedValue}"`);
            break;
          }
        } catch {
          // Element not found or not visible, continue scrolling
        }

        // Scroll the table container
        await table.evaluate((el, step) => {
          el.scrollTop += step;
        }, scrollStep);

        // Wait a bit for scroll to complete
        await this.page.waitForTimeout(300);
        scrollAttempts++;
      }

      // If not found through scrolling and DOM fallback is enabled, try DOM-based search
      if (!found && useDomFallback) {
        console.log(`Element not found through scrolling, trying DOM-based search for "${expectedValue}"`);
        
        try {
          found = await this.checkTableContentWithoutVisibility(
            tableSelector,
            expectedValue,
            { columnIndex }
          );
          
          if (found) {
            console.log(`Found value "${expectedValue}" in DOM (not visible in viewport)`);
          } else {
            console.log(`Value "${expectedValue}" not found in DOM either`);
          }
        } catch (error) {
          console.log(`Error during DOM-based search: ${error.message}`);
        }
      }

      if (!found) {
        const errorMessage = useDomFallback 
          ? `Could not find value "${expectedValue}" in table after ${maxScrollAttempts} scroll attempts and DOM fallback search. Table selector: ${tableSelector}, column index: ${columnIndex}`
          : `Could not find value "${expectedValue}" in table after ${maxScrollAttempts} scroll attempts. Table selector: ${tableSelector}, column index: ${columnIndex}`;
        
        throw new Error(errorMessage);
      }
    }
  }

  /**
   * Extracts table data with scrolling support for large tables
   * @param tableSelector - Selector for the table
   * @param columnHeaders - Array of column header names
   * @param options - Additional options for extraction
   * @returns Promise<Array<Record<string, string>>>
   */
  async extractTableDataWithScrolling(
    tableSelector: string,
    columnHeaders: string[],
    options: {
      maxRows?: number;
      scrollStep?: number;
      timeout?: number;
    } = {}
  ): Promise<Array<Record<string, string>>> {
    const { maxRows = 100, scrollStep = 200, timeout = 30000 } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    const tableData: Array<Record<string, string>> = [];
    let previousRowCount = 0;
    let noNewRowsCount = 0;
    const maxNoNewRows = 3; // Stop if no new rows found after 3 scrolls

    while (tableData.length < maxRows && noNewRowsCount < maxNoNewRows) {
      // Get current visible rows
      const allRows = table.getByRole('row');
      const currentRowCount = await allRows.count();
      
      // Process new rows (skip header row)
      for (let i = Math.max(1, previousRowCount); i < currentRowCount; i++) {
        const row = allRows.nth(i);
        const cells = row.getByRole('cell');
        const cellCount = await cells.count();
        
        const rowData: Record<string, string> = {};
        for (let j = 0; j < Math.min(columnHeaders.length, cellCount); j++) {
          const cellText = await cells.nth(j).textContent();
          rowData[columnHeaders[j]] = cellText?.trim() || '';
        }
        
        // Check if this row is not already in our data
        const rowKey = Object.values(rowData).join('|');
        const isDuplicate = tableData.some(existingRow => 
          Object.values(existingRow).join('|') === rowKey
        );
        
        if (!isDuplicate) {
          tableData.push(rowData);
        }
      }

      // Check if we got new rows
      if (tableData.length === previousRowCount) {
        noNewRowsCount++;
      } else {
        noNewRowsCount = 0;
      }

      previousRowCount = tableData.length;

      // Scroll to load more rows
      await table.evaluate((el, step) => {
        el.scrollTop += step;
      }, scrollStep);

      await this.page.waitForTimeout(500);
    }

    return tableData;
  }

  /**
   * Verifies table row count with scrolling support
   * @param tableSelector - Selector for the table
   * @param expectedRowCount - Expected number of rows
   * @param options - Additional options for verification
   */
  async verifyTableRowCountWithScrolling(
    tableSelector: string,
    expectedRowCount: number,
    options: {
      scrollStep?: number;
      maxScrollAttempts?: number;
      timeout?: number;
    } = {}
  ): Promise<void> {
    const { scrollStep = 200, maxScrollAttempts = 15, timeout = 30000 } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    let currentRowCount = 0;
    let scrollAttempts = 0;
    let stableCount = 0;
    const requiredStableCount = 3; // Need 3 consecutive same counts to confirm

    while (scrollAttempts < maxScrollAttempts && stableCount < requiredStableCount) {
      const allRows = table.getByRole('row');
      const newRowCount = await allRows.count();
      
      if (newRowCount === currentRowCount) {
        stableCount++;
      } else {
        stableCount = 0;
        currentRowCount = newRowCount;
      }

      if (currentRowCount >= expectedRowCount) {
        break;
      }

      // Scroll to load more rows
      await table.evaluate((el, step) => {
        el.scrollTop += step;
      }, scrollStep);

      await this.page.waitForTimeout(500);
      scrollAttempts++;
    }

    await expect(table.getByRole('row')).toHaveCount(expectedRowCount);
  }

  /**
   * Scrolls table to find and verify specific content with DOM fallback
   * @param tableSelector - Selector for the table
   * @param searchValue - Value to search for
   * @param options - Additional options for search
   * @returns Promise<boolean> - True if found, false otherwise
   */
  async scrollTableToFindContent(
    tableSelector: string,
    searchValue: string | RegExp,
    options: {
      scrollStep?: number;
      maxScrollAttempts?: number;
      columnIndex?: number;
      useDomFallback?: boolean;
    } = {}
  ): Promise<boolean> {
    const { scrollStep = 200, maxScrollAttempts = 10, columnIndex, useDomFallback = true } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible();

    const searchPattern = typeof searchValue === 'string' 
      ? new RegExp(searchValue, 'i') 
      : searchValue;

    // First, try to find the element in visible content
    for (let attempt = 0; attempt < maxScrollAttempts; attempt++) {
      try {
        let targetElement;
        if (columnIndex !== undefined) {
          const cells = table.getByRole('cell').nth(columnIndex);
          targetElement = cells.filter({ hasText: searchPattern }).first();
        } else {
          targetElement = table.getByRole('cell', { name: searchPattern });
        }

        if (await targetElement.isVisible({ timeout: 2000 })) {
          console.log(`Found visible element with value "${searchValue}"`);
          return true;
        }
      } catch {
        // Element not found, continue scrolling
      }

      // Scroll the table
      await table.evaluate((el, step) => {
        el.scrollTop += step;
      }, scrollStep);

      await this.page.waitForTimeout(300);
    }

    // If not found through scrolling and DOM fallback is enabled, try DOM-based search
    if (useDomFallback) {
      console.log(`Element not found through scrolling, trying DOM-based search for "${searchValue}"`);
      
      try {
        const found = await this.checkTableContentWithoutVisibility(
          tableSelector,
          searchValue,
          { columnIndex }
        );
        
        if (found) {
          console.log(`Found value "${searchValue}" in DOM (not visible in viewport)`);
          return true;
        } else {
          console.log(`Value "${searchValue}" not found in DOM either`);
        }
      } catch (error) {
        console.log(`Error during DOM-based search: ${error.message}`);
      }
    }

    return false;
  }

  /**
   * Scrolls a table into view to ensure it's visible before verification
   * @param tableSelector - Selector for the table
   * @param options - Additional options for scrolling
   */
  async scrollTableIntoView(
    tableSelector: string,
    options: {
      timeout?: number;
      scrollBehavior?: 'smooth' | 'auto';
      block?: 'start' | 'center' | 'end' | 'nearest';
    } = {}
  ): Promise<void> {
    const { timeout = 10000, scrollBehavior = 'smooth', block = 'center' } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeVisible({ timeout });

    // Scroll the table into view
    await table.scrollIntoViewIfNeeded({ timeout });

    // Wait for any scroll animations to complete
    await this.page.waitForTimeout(500);

    // Verify the table is now visible in the viewport
    const isInViewport = await table.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
      );
    });

    if (!isInViewport) {
      console.warn(`Table ${tableSelector} may not be fully visible in viewport after scrolling`);
    }
  }

  /**
   * Ensures a table is visible and ready for verification
   * @param tableSelector - Selector for the table
   * @param options - Additional options for preparation
   */
  async prepareTableForVerification(
    tableSelector: string,
    options: {
      scrollIntoView?: boolean;
      waitForLoad?: boolean;
      timeout?: number;
    } = {}
  ): Promise<void> {
    const { scrollIntoView = true, waitForLoad = true, timeout = 10000 } = options;
    
    const table = this.page.locator(tableSelector);
    
    // Wait for table to be visible
    await expect(table).toBeVisible({ timeout });
    
    // Scroll table into view if requested
    if (scrollIntoView) {
      await this.scrollTableIntoView(tableSelector, { timeout });
    }
    
    // Wait for table to be fully loaded if requested
    if (waitForLoad) {
      // Wait for any loading indicators to disappear
      try {
        await this.page.waitForSelector('.loading, .spinner, [data-loading="true"]', { 
          state: 'hidden', 
          timeout: 5000 
        });
      } catch {
        // No loading indicator found, continue
      }
      
      // Wait for network to be idle
      await this.page.waitForLoadState('networkidle', { timeout: 10000 });
      
      // Wait a bit more for any dynamic content to load
      await this.page.waitForTimeout(1000);
    }
  }

  /**
   * Verifies table headers exist without strict mode violations
   * @param tableSelector - Selector for the table
   * @param expectedHeaders - Array of expected header texts
   * @param options - Additional options for verification
   */
  async verifyTableHeaders(
    tableSelector: string,
    expectedHeaders: string[],
    options: {
      timeout?: number;
      exact?: boolean;
    } = {}
  ): Promise<void> {
    const { timeout = 10000, exact = false } = options;
    
    const table = this.page.locator(tableSelector);
    
    for (const header of expectedHeaders) {
      // Try multiple strategies to find the header
      const headerSelectors = [
        // Strategy 1: Try columnheader role first
        table.getByRole('columnheader', { name: header, exact }),
        // Strategy 2: Try th elements with the text
        table.locator('th').filter({ hasText: header }),
        // Strategy 3: Try any header-like element
        table.locator('[role="columnheader"]').filter({ hasText: header }),
        // Strategy 4: Try thead th elements
        table.locator('thead th').filter({ hasText: header }),
        // Strategy 5: Fallback to any element with header text in first row
        table.locator('tr').first().locator('th, td').filter({ hasText: header })
      ];
      
      let headerFound = false;
      for (const selector of headerSelectors) {
        try {
          if (await selector.count() === 1) {
            await expect(selector.first()).toBeVisible({ timeout: 5000 });
            headerFound = true;
            break;
          }
        } catch {
          // Try next strategy
          continue;
        }
      }
      
      if (!headerFound) {
        throw new Error(`Table header "${header}" not found in table ${tableSelector}`);
      }
    }
  }

  /**
   * Check if content exists in table without requiring visibility
   * @param tableSelector - Selector for the table
   * @param searchValue - Value to search for
   * @param options - Additional options for search
   * @returns Promise<boolean> - True if found, false otherwise
   */
  async checkTableContentWithoutVisibility(
    tableSelector: string,
    searchValue: string | RegExp,
    options: {
      columnIndex?: number;
      caseSensitive?: boolean;
      normalizeWhitespace?: boolean;
    } = {}
  ): Promise<boolean> {
    const { columnIndex, caseSensitive = false, normalizeWhitespace = true } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeAttached(); // Check if element exists in DOM

    // Normalize the search value for better matching
    let normalizedSearchValue = searchValue;
    if (typeof searchValue === 'string' && normalizeWhitespace) {
      // Normalize whitespace: replace multiple spaces with single space
      normalizedSearchValue = searchValue.replace(/\s+/g, ' ').trim();
    }

    const searchPattern = typeof normalizedSearchValue === 'string' 
      ? new RegExp(normalizedSearchValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), caseSensitive ? '' : 'i') 
      : normalizedSearchValue;

    try {
      if (columnIndex !== undefined) {
        // Check specific column
        const rows = table.getByRole('row');
        const rowCount = await rows.count();
        
        for (let i = 0; i < rowCount; i++) {
          const row = rows.nth(i);
          const cells = row.getByRole('cell');
          const cellCount = await cells.count();
          
          if (columnIndex < cellCount) {
            const cellText = await cells.nth(columnIndex).textContent();
            if (cellText) {
              let normalizedCellText = cellText.trim();
              if (normalizeWhitespace) {
                // Normalize whitespace in cell text
                normalizedCellText = normalizedCellText.replace(/\s+/g, ' ');
              }
              
              if (searchPattern.test(normalizedCellText)) {
                console.log(`Found "${searchValue}" in column ${columnIndex}, row ${i}:`, cellText.trim());
                console.log(`Normalized cell text: "${normalizedCellText}"`);
                console.log(`Normalized search pattern: "${normalizedSearchValue}"`);
                return true;
              }
            }
          }
        }
      } else {
        // Check all cells
        const cells = table.getByRole('cell');
        const cellCount = await cells.count();
        
        for (let i = 0; i < cellCount; i++) {
          const cellText = await cells.nth(i).textContent();
          if (cellText) {
            let normalizedCellText = cellText.trim();
            if (normalizeWhitespace) {
              // Normalize whitespace in cell text
              normalizedCellText = normalizedCellText.replace(/\s+/g, ' ');
            }
            
            if (searchPattern.test(normalizedCellText)) {
              console.log(`Found "${searchValue}" in cell ${i}:`, cellText.trim());
              console.log(`Normalized cell text: "${normalizedCellText}"`);
              console.log(`Normalized search pattern: "${normalizedSearchValue}"`);
              return true;
            }
          }
        }
      }
      
      return false;
    } catch (error) {
      console.log(`Error checking table content: ${error.message}`);
      return false;
    }
  }

  /**
   * Extract all table content without visibility requirement
   * @param tableSelector - Selector for the table
   * @param options - Additional options for extraction
   * @returns Promise<Array<Array<string>>> - 2D array of table content
   */
  async extractAllTableContent(
    tableSelector: string,
    options: {
      includeHeaders?: boolean;
      maxRows?: number;
    } = {}
  ): Promise<Array<Array<string>>> {
    const { includeHeaders = true, maxRows = 1000 } = options;
    
    const table = this.page.locator(tableSelector);
    await expect(table).toBeAttached();

    const tableData: Array<Array<string>> = [];
    const rows = table.getByRole('row');
    const rowCount = Math.min(await rows.count(), maxRows);
    
    const startRow = includeHeaders ? 0 : 1;
    
    for (let i = startRow; i < rowCount; i++) {
      const row = rows.nth(i);
      const cells = row.getByRole('cell');
      const cellCount = await cells.count();
      
      const rowData: string[] = [];
      for (let j = 0; j < cellCount; j++) {
        const cellText = await cells.nth(j).textContent();
        rowData.push(cellText?.trim() || '');
      }
      
      tableData.push(rowData);
    }
    
    return tableData;
  }
}
