# Robust Table Assertions in Playwright

## Problem: Fragile Snapshot Assertions

The original assertion using `toMatchAriaSnapshot` is fragile because it expects table data to be in a specific order:

```typescript
// FRAGILE - Don't use this
await expect(page.locator('app-manage-invoices')).toMatchAriaSnapshot(`
  - text: Container Information
  - table:
    - rowgroup:
      - row "Sl No. Container Number Size Type From Date To Date NOP Gross Weight Import Type Free Days No of Days Charge Amount CGST SGST IGST Total Amount":
        - cell "Sl No."
        - cell "Container Number"
        ...
`);
```

This fails when:
- Data appears in different order
- New rows are added
- Row order changes due to sorting
- Dynamic data changes

## Solution: Robust Assertion Strategies

### 1. Individual Element Assertions (Recommended)

Break down the assertion into individual checks that don't depend on order:

```typescript
// ROBUST - Verify structure and presence without caring about order
test('should verify invoice table structure robustly', async ({ page }) => {
  // Verify the main container exists
  await expect(page.locator('app-manage-invoices')).toBeVisible();
  
  // Verify the section title
  await expect(page.getByText('Container Information')).toBeVisible();
  
  // Verify table headers exist (order doesn't matter)
  const expectedHeaders = [
    'Sl No.', 'Container Number', 'Size', 'Type', 'From Date', 'To Date',
    'NOP', 'Gross Weight', 'Import Type', 'Free Days', 'No of Days',
    'Charge Amount', 'CGST', 'SGST', 'IGST', 'Total Amount'
  ];
  
  for (const header of expectedHeaders) {
    await expect(page.getByRole('cell', { name: header })).toBeVisible();
  }
  
  // Verify specific data exists
  await expect(page.getByRole('cell', { name: 'KYXN8662185' })).toBeVisible();
  
  // Verify specific charge types exist (order doesn't matter)
  const expectedCharges = [
    'SURVEY CHARGES ADMINISTRATIVE CHARGES',
    'BOND INSURANCE CHARGES',
    'IMPORT HUB ENERGY SURCHARGE',
    // ... more charges
  ];
  
  for (const charge of expectedCharges) {
    await expect(page.getByRole('cell', { name: charge })).toBeVisible();
  }
});
```

### 2. Utility Functions for Reusability

The table assertion utility functions are now part of the `BasePage` class in `tests/pages/base.page.ts`:

```typescript
/**
 * Verifies that table contains all expected values regardless of order
 */
export async function verifyTableContainsValues(
  page: any,
  tableSelector: string,
  expectedValues: (string | RegExp)[],
  columnIndex?: number
) {
  for (const expectedValue of expectedValues) {
    const searchPattern = typeof expectedValue === 'string' 
      ? new RegExp(expectedValue, 'i') 
      : expectedValue;
    
    if (columnIndex !== undefined) {
      // Check specific column
      const cells = page.locator(tableSelector).getByRole('cell').nth(columnIndex);
      await expect(cells.filter({ hasText: searchPattern })).toHaveCount(1);
    } else {
      // Check any cell
      await expect(
        page.locator(tableSelector).getByRole('cell', { name: searchPattern })
      ).toBeVisible();
    }
  }
}

/**
 * Verifies that a table contains all expected data without caring about order
 */
export async function verifyTableDataUnordered(
  page: any,
  tableSelector: string,
  expectedData: Array<{ column: string; value: string | RegExp; description?: string }>,
  options: { timeout?: number; ignoreCase?: boolean } = {}
) {
  const { timeout = 5000, ignoreCase = true } = options;
  
  for (const data of expectedData) {
    const { column, value, description } = data;
    const searchValue = ignoreCase && typeof value === 'string' 
      ? new RegExp(value, 'i') 
      : value;
    
    await expect(
      page.locator(tableSelector).getByRole('cell', { name: searchValue }),
      `Expected to find ${description || value} in column ${column}`
    ).toBeVisible({ timeout });
  }
}
```

### 3. Using Page Object Methods

```typescript
test('should use page object methods for robust table verification', async ({ page }) => {
  const invoicesPage = new FinanceInvoicesPage(page);
  
  // Verify specific charge types exist regardless of order
  const expectedCharges = [
    'SURVEY CHARGES ADMINISTRATIVE CHARGES',
    'BOND INSURANCE CHARGES',
    'IMPORT HUB ENERGY SURCHARGE',
    'STATUTORY RISK COVERAGE CHARGES',
    'ADMINISTRATIVE CHARGES'
  ];
  
  await invoicesPage.verifyTableContainsValues(
    'app-manage-invoices table',
    expectedCharges
  );
  
  // Verify specific charge codes in a particular column
  const expectedChargeCodes = ['B567', 'DOC-CHG', 'CGS', 'ADM CHG', 'SEALCUT'];
  await invoicesPage.verifyTableContainsValues(
    'app-manage-invoices table',
    expectedChargeCodes,
    1 // Assuming charge codes are in column 1
  );
});
```

### 4. Data Extraction and Verification

Extract table data and verify programmatically:

```typescript
/**
 * Extracts and verifies table data as an array of objects
 */
export async function extractTableData(
  page: any,
  tableSelector: string,
  columnHeaders: string[]
): Promise<Array<Record<string, string>>> {
  const tableData: Array<Record<string, string>> = [];
  
  // Get all data rows (skip header row)
  const rows = page.locator(tableSelector).getByRole('row').slice(1);
  const rowCount = await rows.count();
  
  for (let i = 0; i < rowCount; i++) {
    const row = rows.nth(i);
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

// Usage:
const tableData = await extractTableData(
  page,
  'app-manage-invoices table',
  ['Charge Name', 'Charge Code', 'Charge Amount', 'CGST', 'SGST', 'Total']
);

// Verify specific data exists
const hasSurveyCharges = tableData.some(row => 
  row['Charge Name'].includes('SURVEY CHARGES')
);
expect(hasSurveyCharges).toBe(true);
```

### 5. Pattern-Based Assertions

Use regex patterns for flexible matching:

```typescript
// Verify numeric patterns
await expect(page.getByRole('cell', { name: /^\d+\.\d+$/ })).toBeVisible(); // Decimal numbers
await expect(page.getByRole('cell', { name: /^\d+$/ })).toBeVisible(); // Whole numbers

// Verify date patterns
await expect(page.getByRole('cell', { name: /\d+\/\d+\/\d+/ })).toBeVisible(); // Date format

// Verify container number pattern
await expect(page.getByRole('cell', { name: /[A-Z]{4}\d{7}/ })).toBeVisible(); // Container format
```

### 6. Count-Based Assertions

Verify the number of rows without caring about content:

```typescript
// Verify expected number of charge rows
const chargeRows = page.locator('table').locator('tr').filter({ 
  hasText: /SURVEY|BOND|IMPORT|STATUTORY|ADMINISTRATIVE|FACILITY|CLP|DOCUMENTATION|EIR|Congestion|SEAL|WEIGHMENT|FUEL|Documentation|Stuffing|MONITORING/ 
});
await expect(chargeRows).toHaveCount(19); // Adjust count based on expected number
```

## Best Practices

### 1. Use Semantic Locators
```typescript
// Good - Uses semantic roles
await expect(page.getByRole('cell', { name: 'Charge Name' })).toBeVisible();

// Avoid - Uses fragile selectors
await expect(page.locator('td:nth-child(3)')).toBeVisible();
```

### 2. Make Assertions Order-Independent
```typescript
// Good - Checks for presence regardless of order
for (const charge of expectedCharges) {
  await expect(page.getByRole('cell', { name: charge })).toBeVisible();
}

// Avoid - Assumes specific order
await expect(page.locator('tr:nth-child(2) td:nth-child(3)')).toHaveText('SURVEY CHARGES');
```

### 3. Use Descriptive Error Messages
```typescript
await expect(
  page.getByRole('cell', { name: 'SURVEY CHARGES' }),
  'Survey charges should be visible in the table'
).toBeVisible();
```

### 4. Handle Dynamic Data
```typescript
// Use regex patterns for dynamic values
await expect(page.getByRole('cell', { name: /Amount \d+\.\d+ CGST \d+\.\d+ SGST \d+\.\d+ Total Amount \d+\.\d+/ })).toBeVisible();
```

### 5. Test Structure, Not Content
```typescript
// Verify table structure exists
await expect(page.getByRole('table')).toBeVisible();
await expect(page.getByRole('row')).toHaveCount(expectedRowCount);

// Verify specific important data
await expect(page.getByRole('cell', { name: 'Container Information' })).toBeVisible();
```

## Migration Strategy

1. **Identify fragile assertions** in your test suite
2. **Replace with individual element checks** for critical data
3. **Use utility functions** for common patterns
4. **Add data extraction** for complex verification
5. **Update test documentation** to reflect new approach

## Benefits

- **More reliable**: Tests don't break due to data order changes
- **Better maintainability**: Easier to update when data changes
- **Clearer intent**: Each assertion verifies a specific requirement
- **Better debugging**: Failed assertions point to specific issues
- **Flexible**: Works with dynamic and changing data

## Example Migration

### Before (Fragile):
```typescript
await expect(page.locator('app-manage-invoices')).toMatchAriaSnapshot(`
  - text: Container Information
  - table:
    - rowgroup:
      - row "Sl No. Container Number Size Type From Date To Date NOP Gross Weight Import Type Free Days No of Days Charge Amount CGST SGST IGST Total Amount":
        - cell "Sl No."
        - cell "Container Number"
        ...
`);
```

### After (Robust):
```typescript
// Verify structure
await expect(page.locator('app-manage-invoices')).toBeVisible();
await expect(page.getByText('Container Information')).toBeVisible();

// Verify headers
const expectedHeaders = ['Sl No.', 'Container Number', 'Size', 'Type', /* ... */];
for (const header of expectedHeaders) {
  await expect(page.getByRole('cell', { name: header })).toBeVisible();
}

// Verify specific data
await expect(page.getByRole('cell', { name: 'KYXN8662185' })).toBeVisible();

// Verify charges using utility function
await verifyTableContainsValues(page, 'app-manage-invoices table', expectedCharges);
```

This approach makes your tests much more robust and maintainable!

## Best Practice: Separate Test Data from Page Objects

### ❌ Don't Hardcode Data in Page Objects

```typescript
// BAD - Hardcoded in page object
async verifyChargesTable(): Promise<void> {
  const specificValues = [
    { value: 'B567', description: 'Bond insurance code' },
    { value: 'STATUTORY', description: 'Statutory charge code' },
    // ... more hardcoded values
  ];
  
  for (const { value, description } of specificValues) {
    await expect(this.page.getByRole('cell', { name: value })).toBeVisible();
  }
}
```

### ✅ Keep Test Data in Separate Files

```typescript
// GOOD - Test data in container.testdata.ts
export const specificChargeValues: Array<{ value: string; description: string }> = [
  { value: 'B567', description: 'Bond insurance code' },
  { value: 'STATUTORY', description: 'Statutory charge code' },
  { value: 'DOC-CHG', description: 'Documentation charge code' },
  // ... more values
];

// GOOD - Page object uses imported test data
async verifyChargesTable(): Promise<void> {
  for (const { value, description } of specificChargeValues) {
    await expect(
      this.page.getByRole('cell', { name: value }),
      `${description} should be visible in the table`
    ).toBeVisible();
  }
}
```

### Benefits of Separating Test Data:

1. **Maintainability** - Easy to update values without touching page objects
2. **Reusability** - Test data can be used across multiple tests
3. **Clarity** - Page objects focus on behavior, not data
4. **Flexibility** - Different test scenarios can use different data sets
5. **Version Control** - Test data changes are clearly tracked separately

### File Organization:

```
tests/
├── testdata/
│   ├── container.testdata.ts    # Container and charges data
│   ├── invoice.testdata.ts      # Invoice-specific data
│   └── utils.ts                 # Utility functions
├── pages/
│   ├── base.page.ts             # Base page with utility methods
│   ├── invoice.page.ts          # Page object (no hardcoded data)
│   └── container.page.ts        # Page object (no hardcoded data)
└── finance/
    └── invoice.spec.ts          # Tests using imported data
```

## Handling Tables That Require Scrolling

### Problem: Large Tables with Scrollable Content

Many tables in modern web applications use virtual scrolling or pagination, where not all content is visible at once. This can cause verification failures when elements are not in the viewport.

### Solution: Scrolling-Capable Table Verification

The `BasePage` class includes several methods specifically designed to handle scrollable tables:

#### 1. `verifyTableWithScrolling()` - Verify Content with Auto-Scroll

```typescript
// Verify charge names in a scrollable table
await this.verifyTableWithScrolling(
  'app-static-table',
  expectedChargeNames,
  {
    scrollStep: 150,        // Pixels to scroll each time
    maxScrollAttempts: 15,  // Maximum scroll attempts
    timeout: 15000,         // Total timeout
    columnIndex: 1          // Optional: check specific column
  }
);
```

#### 2. `extractTableDataWithScrolling()` - Extract All Data from Large Tables

```typescript
// Extract all data from a scrollable table
const tableData = await this.extractTableDataWithScrolling(
  'app-static-table',
  ['Charge Name', 'Charge Code', 'Amount', 'CGST', 'SGST'],
  {
    maxRows: 100,           // Maximum rows to extract
    scrollStep: 200,        // Scroll step size
    timeout: 30000          // Total timeout
  }
);

// Verify specific data exists
const hasSurveyCharges = tableData.some(row => 
  row['Charge Name'].includes('SURVEY CHARGES')
);
expect(hasSurveyCharges).toBe(true);
```

#### 3. `verifyTableRowCountWithScrolling()` - Count Rows in Scrollable Tables

```typescript
// Verify total row count in a scrollable table
await this.verifyTableRowCountWithScrolling(
  'app-static-table',
  20, // Expected total rows
  {
    scrollStep: 150,
    maxScrollAttempts: 15
  }
);
```

#### 4. `scrollTableToFindContent()` - Find Specific Content with Scrolling

```typescript
// Find specific content in a scrollable table
const found = await this.scrollTableToFindContent(
  'app-static-table',
  'B567',
  {
    scrollStep: 150,
    maxScrollAttempts: 10,
    columnIndex: 1 // Optional: search in specific column
  }
);

if (!found) {
  throw new Error('Bond insurance code B567 not found in table');
}
```

### Updated Charges Table Verification

The `verifyChargesTable()` method now uses scrolling-capable verification:

```typescript
async verifyChargesTable(): Promise<void> {
  // Verify table container and headers
  await expect(this.page.locator('app-static-table')).toBeVisible();
  
  // Verify headers
  for (const header of expectedChargesTableHeaders) {
    await expect(this.page.getByRole('cell', { name: header })).toBeVisible();
  }
  
  // Verify charge names with scrolling support
  await this.verifyTableWithScrolling(
    'app-static-table',
    expectedChargeNames,
    { scrollStep: 150, maxScrollAttempts: 15, timeout: 15000 }
  );
  
  // Verify charge codes in specific column with scrolling
  await this.verifyTableWithScrolling(
    'app-static-table',
    expectedChargeCodes,
    { scrollStep: 150, maxScrollAttempts: 15, columnIndex: 1, timeout: 15000 }
  );
  
  // Verify specific values with individual scrolling search
  for (const { value, description } of specificChargeValues) {
    const found = await this.scrollTableToFindContent(
      'app-static-table',
      value,
      { scrollStep: 150, maxScrollAttempts: 15 }
    );
    
    if (!found) {
      throw new Error(`${description} (${value}) should be visible in the table`);
    }
  }
  
  // Verify total row count with scrolling
  await this.verifyTableRowCountWithScrolling(
    'app-static-table',
    20, // 19 data rows + 1 header
    { scrollStep: 150, maxScrollAttempts: 15 }
  );
}
```

### Benefits of Scrolling-Capable Verification:

1. **Handles Large Tables** - Works with tables that don't fit in viewport
2. **Virtual Scrolling Support** - Compatible with modern virtual scrolling implementations
3. **Reliable Verification** - Ensures all content is checked regardless of visibility
4. **Configurable** - Adjustable scroll step, attempts, and timeouts
5. **Performance Optimized** - Stops scrolling when content is found
6. **Error Handling** - Clear error messages when content is not found

### Best Practices for Scrollable Tables:

1. **Use Appropriate Scroll Steps** - Smaller steps for precise control, larger for speed
2. **Set Reasonable Timeouts** - Balance between reliability and test speed
3. **Limit Scroll Attempts** - Prevent infinite loops on very large tables
4. **Test with Different Data Sets** - Ensure scrolling works with various table sizes
5. **Monitor Performance** - Adjust parameters based on table size and complexity

## Preparing Tables for Verification

### Problem: Tables Outside Viewport

Tables may be positioned outside the visible viewport, especially in complex layouts or when dynamically loaded. This can cause verification failures even with scrolling methods.

### Solution: Table Preparation Methods

The `BasePage` class includes methods to ensure tables are properly visible before verification:

#### 1. `scrollTableIntoView()` - Ensure Table is Visible

```typescript
// Scroll table into view before verification
await this.scrollTableIntoView('app-static-table', {
  timeout: 10000,
  scrollBehavior: 'smooth',
  block: 'center'
});
```

#### 2. `prepareTableForVerification()` - Complete Table Preparation

```typescript
// Complete table preparation including scrolling and loading
await this.prepareTableForVerification('app-static-table', {
  scrollIntoView: true,    // Scroll table into view
  waitForLoad: true,       // Wait for loading to complete
  timeout: 15000           // Total timeout
});
```

### Updated Charges Table Verification with Preparation

```typescript
async verifyChargesTable(): Promise<void> {
  // First, prepare the table by scrolling it into view and ensuring it's ready
  await this.prepareTableForVerification('app-static-table', {
    scrollIntoView: true,
    waitForLoad: true,
    timeout: 15000
  });
  
  // Now proceed with verification (table is guaranteed to be visible)
  await this.verifyTableWithScrolling(
    'app-static-table',
    expectedChargeNames,
    { scrollStep: 150, maxScrollAttempts: 15, timeout: 15000 }
  );
  
  // ... rest of verification logic
}
```

### Updated Table Expansion with Preparation

```typescript
async showChargesTable(): Promise<void> {
  await this.clickElement(this.showChargesTableExpandIcon);
  await this.page.waitForLoadState('networkidle');
  await this.page.waitForTimeout(1000);
  
  // Ensure the table is visible and ready after expanding
  await this.prepareTableForVerification('app-static-table', {
    scrollIntoView: true,
    waitForLoad: true,
    timeout: 10000
  });
}
```

### Benefits of Table Preparation:

1. **Guaranteed Visibility** - Ensures table is in viewport before verification
2. **Loading Completion** - Waits for dynamic content to load
3. **Network Stability** - Ensures network requests are complete
4. **Reduced Flakiness** - Eliminates timing issues with table visibility
5. **Better Error Messages** - Clear feedback when table preparation fails

### Best Practices for Table Preparation:

1. **Always Prepare Before Verification** - Use `prepareTableForVerification()` before any table checks
2. **Adjust Timeouts** - Set appropriate timeouts based on table loading time
3. **Handle Dynamic Content** - Wait for loading indicators to disappear
4. **Verify Viewport Position** - Ensure table is actually visible after scrolling
5. **Combine with Scrolling Methods** - Use preparation + scrolling for maximum reliability

## Handling Strict Mode Violations

### Problem: Multiple Elements with Same Text

When verifying table headers, you might encounter strict mode violations when multiple elements contain the same text (e.g., both `<th>` and `<td>` elements with "HSN/SAC Code").

### Solution: Robust Header Verification

The `BasePage` class includes a method specifically designed to handle header verification without strict mode violations:

#### `verifyTableHeaders()` - Safe Header Verification

```typescript
// Verify table headers without strict mode violations
await this.verifyTableHeaders('app-static-table', expectedChargesTableHeaders, {
  timeout: 10000,
  exact: false
});
```

This method uses multiple strategies to find headers:

1. **Columnheader Role** - Tries `getByRole('columnheader')` first
2. **TH Elements** - Looks for `<th>` elements with the text
3. **Role Attributes** - Searches for `[role="columnheader"]` elements
4. **Thead Context** - Looks in `<thead th>` elements
5. **First Row Fallback** - Searches in first row `<th>` or `<td>` elements

### Updated Charges Table Verification

```typescript
async verifyChargesTable(): Promise<void> {
  // Prepare table for verification
  await this.prepareTableForVerification('app-static-table', {
    scrollIntoView: true,
    waitForLoad: true,
    timeout: 15000
  });
  
  // Verify headers using robust method (no strict mode violations)
  await this.verifyTableHeaders('app-static-table', expectedChargesTableHeaders, {
    timeout: 10000,
    exact: false
  });
  
  // Continue with content verification...
}
```

### Benefits of Robust Header Verification:

1. **No Strict Mode Violations** - Handles multiple elements with same text
2. **Multiple Strategies** - Tries different approaches to find headers
3. **Flexible Matching** - Supports exact and partial text matching
4. **Clear Error Messages** - Specific feedback when headers aren't found
5. **Table Structure Agnostic** - Works with different table implementations

### Common Header Verification Issues:

- **Duplicate Text** - Same text in `<th>` and `<td>` elements
- **Nested Elements** - Headers with nested spans or other elements
- **Dynamic Content** - Headers that load asynchronously
- **Complex Layouts** - Tables with merged cells or complex structures

### Best Practices for Header Verification:

1. **Use `verifyTableHeaders()`** - Always use the robust method for header verification
2. **Set Appropriate Timeouts** - Allow time for dynamic content to load
3. **Test with Different Data** - Ensure verification works with various table states
4. **Handle Edge Cases** - Consider tables with merged cells or complex layouts
5. **Monitor for Changes** - Update verification when table structure changes

## Adapting to Actual Table Structure

### Problem: Table Structure Mismatch

Sometimes the actual table structure differs from what was initially expected. This can cause verification failures even when the data is visible.

### Solution: Update Test Data to Match Reality

When you encounter verification failures, inspect the actual table structure and update your test data accordingly:

#### 1. Identify Actual Table Headers

```typescript
// Before (incorrect assumption)
export const expectedChargesTableHeaders: string[] = [
  'HSN/SAC Code',    // ❌ This column doesn't exist
  'Charge Code',     // ❌ This column doesn't exist
  'Charge Name',
  // ...
];

// After (matching actual structure)
export const expectedChargesTableHeaders: string[] = [
  'Sl No.',          // ✅ Actual first column
  'Charge Name',     // ✅ Actual second column
  'Print Name',
  'Charge Description',
  'Charge Amount',
  'Discount(%)',
  'Discounted Amt',
  'CGST',
  'SGST',
  'IGST',
  'Total'
];
```

#### 2. Update Column Index References

```typescript
// Before (incorrect column index)
await this.verifyTableWithScrolling(
  'app-static-table',
  expectedChargeNames,
  { columnIndex: 2 } // ❌ Wrong column
);

// After (correct column index)
await this.verifyTableWithScrolling(
  'app-static-table',
  expectedChargeNames,
  { columnIndex: 1 } // ✅ Charge Name is in column 1 (after Sl No.)
);
```

#### 3. Update Expected Values

```typescript
// Before (looking for non-existent charge codes)
export const specificChargeValues = [
  { value: 'B567', description: 'Bond insurance code' }, // ❌ Code doesn't exist
  { value: 'STATUTORY', description: 'Statutory charge code' }, // ❌ Code doesn't exist
];

// After (looking for actual charge names)
export const specificChargeValues = [
  { value: 'SURVEY CHARGES ADMINISTRATIVE CHARGES', description: 'Survey charges' }, // ✅ Actual name
  { value: 'BOND INSURANCE CHARGES', description: 'Bond insurance charges' }, // ✅ Actual name
];
```

### Debugging Table Structure Issues

1. **Inspect the Actual Table** - Use browser dev tools to see the real structure
2. **Check Column Headers** - Verify what headers actually exist
3. **Identify Data Columns** - Find which columns contain the data you want to verify
4. **Update Test Data** - Modify your test data to match the actual structure
5. **Test Incrementally** - Start with simple verifications and build up

### Best Practices for Table Adaptation:

1. **Always Inspect First** - Look at the actual table before writing verification
2. **Use Flexible Selectors** - Prefer semantic selectors over hardcoded indices
3. **Test with Real Data** - Use actual data from the application
4. **Document Assumptions** - Keep track of what you expect vs. what exists
5. **Handle Variations** - Be prepared for table structure changes
