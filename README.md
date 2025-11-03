# SmartTOS Test Automation

## Overview
This repository contains automated end-to-end tests for the SmartTOS (Terminal Operating System) application. The tests are built using Playwright with TypeScript, following the Page Object Model (POM) design pattern for better maintainability and reusability.

## 🚀 Features

- **End-to-End Testing**: Comprehensive test coverage for key functionalities
- **Page Object Model**: Clean and maintainable test structure
- **TypeScript Support**: Type-safe test development
- **Parallel Test Execution**: Fast and efficient test runs
- **Interactive UI Mode**: Visual debugging and test development

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm (v8 or higher) or yarn
- Playwright (included in devDependencies)

## 🛠️ Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd smarttos
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

## 🧪 Running Tests

### Run all tests
```bash
npm test
```

### Run tests in UI mode (for debugging)
```bash
npm run test:ui
```

### Run tests in headed mode (visible browser)
```bash
npm run test:headed
```

### Run in debug mode
```bash
npm run test:debug
```

### View test report
```bash
npm run test:report
```

## 📁 Project Structure

```
smarttos/
├── tests/
│   ├── container/           # Container management tests
│   ├── finance/             # Finance module tests
│   ├── item-filing/         # Item filing tests
│   ├── pages/               # Page object models
│   │   ├── container.page.ts
│   │   ├── financeInvoices.page.ts
│   │   ├── itemFiling.page.ts
│   │   └── login.page.ts
│   └── testdata/            # Test data files
│       ├── container.testdata.ts
│       ├── financeInvoices.testdata.ts
│       └── itemFiling.testdata.ts
├── .gitignore
├── package.json
├── playwright.config.ts     # Playwright configuration
├── playwright-rules.md      # Testing guidelines and best practices
└── README.md
```

## 🧩 Test Coverage

- **Container Management**
  - View container details
  - Edit container information
  - Field validations
  - Numeric field validations

- **Finance Module**
  - Invoice management
  - Financial validations

- **Item Filing**
  - Item filing operations
  - Document management

## 🔐 Environment Variables

Create a `.env` file in the root directory with the following variables:

```
BASE_URL=https://smarttos-qa.cnbtek.com
USERNAME=your_username
PASSWORD=your_password
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For any queries, please contact the development team.

## 🔄 Using Playwright MCP for Test Generation

To create test cases using Playwright MCP, use the following prompt:

```
I would like you to create test cases by opening https://smarttos-qa.cnbtek.com/login using playwright mcp. 
Please open up and log in with user 'kapil' and password 'XuR4AmSnDrkTQuD%'. 
Explore https://smarttos-qa.cnbtek.com/manage-operations/item-filing/edit/ICAR-TOS-MDSGY0NM-00J1GQM7AQ 
and create test data using the values in that table. 
Use the guidelines mentioned in playwright-rules.md for generating test cases. 
Double-check if you have followed all steps.
```

### Steps to Use This Prompt:

1. Ensure you have the Playwright MCP extension installed
2. Copy the prompt above
3. Open Playwright MCP in your development environment
4. Paste and execute the prompt
5. The system will:
   - Open the SmartTOS login page
   - Log in with the provided credentials
   - Navigate to the item filing edit page
   - Generate test cases based on the table data
   - Follow the guidelines from playwright-rules.md

### Notes:
- Make sure to review and sanitize any sensitive information before committing generated tests
- The generated tests will follow the Page Object Model pattern
- Test data will be stored in the appropriate test data files
- Follow the project's coding standards and best practices


# Playwright Test Script Generation Prompt with Checklist

I need you to convert the following Playwright codegen script into a well-structured, maintainable test. Please follow these instructions carefully and use the included checklists to ensure nothing is missed. Before generating code, analyze the codegen script for all form fields, inputs, selections, and assertions. Identify any 'missing data'—defined as values or interactions  that are hardcoded, placeholder-based, or not yet parameterized in POM methods or test data. Ensure all such elements are added to the appropriate existing POM classes and test data files to promote reusability and avoid hardcoding.

## 1. Codegen Script
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://smarttos-qa.cnbtek.com/login');
  await page.getByRole('textbox', { name: 'Username *' }).click();
  await page.getByRole('textbox', { name: 'Username *' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Username *' }).fill('V');
  await page.getByRole('textbox', { name: 'Username *' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Username *' }).fill('Venu');
  await page.getByRole('textbox', { name: 'Password *' }).click();
  await page.getByRole('textbox', { name: 'Password *' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Password *' }).fill('V');
  await page.getByRole('textbox', { name: 'Password *' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Password *' }).fill('Venu@1234');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.locator('div:nth-child(4) > .application-nav-menu-button > .menu_svg_icon').click();
  await page.getByRole('link', { name: 'Container' }).first().click();
  await page.getByLabel('Lane*').selectOption('IMPORT_LOADED_CONTAINER');
  await page.getByRole('textbox', { name: 'Trailer No*' }).click();
  await page.getByRole('textbox', { name: 'Trailer No*' }).fill('4321');
  await page.getByRole('searchbox', { name: 'Select Transporter' }).click();
  await page.getByRole('searchbox', { name: 'Select Transporter' }).fill('??');
  await page.getByRole('searchbox', { name: 'Select Transporter' }).press('Enter');
  await page.getByText('MARITIME TRANSPORTATION AND').click();
  await page.getByRole('searchbox', { name: 'Select Trailer Type' }).click();
  await page.getByRole('searchbox', { name: 'Select Trailer Type' }).fill('??');
  await page.getByRole('searchbox', { name: 'Select Trailer Type' }).press('Enter');
  await page.getByRole('cell', { name: 'final test' }).click();
  await page.getByRole('textbox', { name: 'Driver Name*' }).click();
  await page.getByRole('textbox', { name: 'Driver Name*' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Driver Name*' }).fill('T');
  await page.getByRole('textbox', { name: 'Driver Name*' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Driver Name*' }).fill('Test');
  await page.getByRole('textbox', { name: 'Driver License No*' }).click();
  await page.getByRole('textbox', { name: 'Driver License No*' }).fill('1256');
  await page.locator('div').filter({ hasText: /^Container No\*Container No is required$/ }).getByPlaceholder('Select').click();
  await page.locator('div').filter({ hasText: /^Container No\*Container No is required$/ }).getByPlaceholder('Select').press('CapsLock');
  await page.locator('div').filter({ hasText: /^Container No\*Container No is required$/ }).getByPlaceholder('Select').fill('DVTESTINF');
  await page.getByText('DVTESTINF').click();
  await page.locator('div').filter({ hasText: /^Account Holder\*Account Holder is required$/ }).getByPlaceholder('Select').click();
  await page.locator('div').filter({ hasText: /^Account Holder\*Account Holder is required$/ }).getByPlaceholder('Select').fill('??');
  await page.locator('div').filter({ hasText: /^Account Holder\*Account Holder is required$/ }).getByPlaceholder('Select').press('Enter');
  await page.getByText('EMIRATES SHIPPING AGENCIES').click();
  await page.locator('div').filter({ hasText: /^Shipping Line\*Shipping Line is required$/ }).getByPlaceholder('Select').click();
  await page.locator('div').filter({ hasText: /^Shipping Line\*Shipping Line is required$/ }).getByPlaceholder('Select').fill('??');
  await page.locator('div').filter({ hasText: /^Shipping Line\*Shipping Line is required$/ }).getByPlaceholder('Select').press('Enter');
  await page.getByText('EMIRATES SHIPPING AGENCIES').click();
  await page.locator('div').filter({ hasText: /^Vessel Name\*Vessel is required$/ }).getByPlaceholder('Select').click();
  await page.locator('div').filter({ hasText: /^Vessel Name\*Vessel is required$/ }).getByPlaceholder('Select').fill('??');
  await page.locator('div').filter({ hasText: /^Vessel Name\*Vessel is required$/ }).getByPlaceholder('Select').press('Enter');
  await page.getByRole('cell', { name: 'Huion' }).click();
  await page.locator('div').filter({ hasText: /^ISO Code\*ISO Code is required$/ }).getByPlaceholder('Select').click();
  await page.locator('div').filter({ hasText: /^ISO Code\*ISO Code is required$/ }).getByPlaceholder('Select').fill('2');
  await page.getByRole('row', { name: '2010 20 DV' }).getByRole('cell').nth(1).click();
  await page.getByRole('textbox', { name: 'Line Seal*' }).click();
  await page.getByRole('textbox', { name: 'Line Seal*' }).fill('24');
  await page.getByRole('textbox', { name: 'Physical Seal*' }).click();
  await page.getByRole('textbox', { name: 'Physical Seal*' }).fill('34');
  await page.getByRole('textbox', { name: 'Tare Weight*' }).click();
  await page.getByRole('textbox', { name: 'Tare Weight*' }).fill('202');
  await page.getByRole('textbox', { name: 'Gross Weight' }).click();
  await page.getByRole('textbox', { name: 'Gross Weight' }).fill('20');
  await page.getByRole('textbox', { name: 'EIR No*' }).click();
  await page.getByRole('textbox', { name: 'EIR No*' }).fill('245');
  await page.getByRole('textbox', { name: 'Select EIR Date' }).click();
  await page.getByText('12').click();
  await page.getByLabel('Scan Type*').selectOption('D');
  await page.getByLabel('Scan Status*').selectOption('CLEARED');
  await page.locator('#fromLocationId').nth(1).click();
  await page.locator('#fromLocationId').nth(1).fill('??');
  await page.locator('#fromLocationId').nth(1).press('Enter');
  await page.getByRole('cell', { name: 'loc test', exact: true }).click();
  await page.getByLabel('Condition*').selectOption('SOUND');
  await page.getByRole('button', { name: 'Save' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await page.locator('.menu_svg_icon.menu_svg_icon_active').click();
  await page.locator('.menu_svg_icon.menu_svg_icon_active').click();
  await page.getByRole('link', { name: 'Item Filing' }).click();
  await page.getByRole('button', { name: 'Add New Item' }).click();
  await page.getByRole('textbox', { name: 'IGM No *' }).click();
  await page.getByRole('textbox', { name: 'IGM No *' }).fill('6453');
  await page.getByRole('spinbutton', { name: 'Item No *', exact: true }).click();
  await page.getByRole('spinbutton', { name: 'Item No *', exact: true }).fill('11');
  await page.getByRole('spinbutton', { name: 'Sub Item No *' }).click();
  await page.getByRole('spinbutton', { name: 'Sub Item No *' }).fill('1');
  await page.getByRole('textbox', { name: 'Enter IGM Date' }).click();
  await page.getByText('12').click();
  await page.getByRole('searchbox', { name: 'Select Vessel' }).click();
  await page.getByRole('searchbox', { name: 'Select Vessel' }).fill('??');
  await page.getByRole('searchbox', { name: 'Select Vessel' }).press('Enter');
  await page.getByRole('cell', { name: 'Huion' }).click();
  await page.getByRole('searchbox', { name: 'Enter Account Holder' }).click();
  await page.getByRole('searchbox', { name: 'Enter Account Holder' }).fill('??');
  await page.getByRole('searchbox', { name: 'Enter Account Holder' }).press('Enter');
  await page.getByRole('cell', { name: 'COSCO SHIPPING' }).click();
  await page.getByRole('searchbox', { name: 'Enter CHA' }).click();
  await page.getByRole('searchbox', { name: 'Enter CHA' }).fill('??');
  await page.getByRole('searchbox', { name: 'Enter CHA' }).press('Enter');
  await page.getByRole('cell', { name: 'CHECK' }).first().click();
  await page.getByRole('searchbox', { name: 'Enter Consignee' }).click();
  await page.getByRole('searchbox', { name: 'Enter Consignee' }).fill('??');
  await page.getByRole('searchbox', { name: 'Enter Consignee' }).press('Enter');
  await page.getByText('EMIRATES SHIPPING AGENCIES').click();
  await page.locator('#consigneeAddressId').getByRole('textbox').click();
  await page.getByText('NMSEZ Commercial Complex,"D"').click();
  await page.getByRole('searchbox', { name: 'Enter Notify Party' }).click();
  await page.getByRole('searchbox', { name: 'Enter Notify Party' }).fill('??');
  await page.getByRole('searchbox', { name: 'Enter Notify Party' }).press('Enter');
  await page.getByText('EMIRATES SHIPPING AGENCIES').click();
  await page.getByText('Notify Party Address Select').click();
  await page.locator('#cdk-overlay-16').getByText('NMSEZ Commercial Complex,"D"').click();
  await page.getByRole('textbox', { name: 'BOE No *' }).click();
  await page.getByRole('textbox', { name: 'BOE No *' }).fill('231');
  await page.getByRole('textbox', { name: 'Select BOE Date' }).click();
  await page.getByText('12', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Total NOP *' }).click();
  await page.getByRole('textbox', { name: 'Total NOP *' }).fill('23');
  await page.getByRole('spinbutton', { name: 'Gross Weight (In MT) *' }).click();
  await page.getByRole('spinbutton', { name: 'Gross Weight (In MT) *' }).fill('20');
  await page.locator('#importType').getByRole('textbox').click();
  await page.getByText('FCL').click();
  await page.getByRole('spinbutton', { name: 'Assessable Value *' }).click();
  await page.getByRole('spinbutton', { name: 'Assessable Value *' }).fill('232');
  await page.getByRole('spinbutton', { name: 'Duty Value *' }).click();
  await page.getByRole('spinbutton', { name: 'Duty Value *' }).click();
  await page.getByRole('spinbutton', { name: 'Duty Value *' }).fill('2');
  await page.getByRole('searchbox', { name: 'Enter Commodity Name' }).click();
  await page.getByRole('searchbox', { name: 'Enter Commodity Name' }).fill('??');
  await page.getByRole('searchbox', { name: 'Enter Commodity Name' }).press('Enter');
  await page.getByText('test commodity', { exact: true }).click();
  await page.getByRole('textbox', { name: 'Search Containers' }).click();
  await page.getByRole('textbox', { name: 'Search Containers' }).press('CapsLock');
  await page.getByRole('textbox', { name: 'Search Containers' }).fill('dvte');
  await page.getByText('DVTESTINF').click();
  await page.getByRole('button', { name: '+ Add New' }).click();
  await page.getByText('DO NODO DateDO Validity').click();
  await page.getByRole('button', { name: 'Save' }).click();
  await page.locator('div:nth-child(5) > .application-nav-menu-button > .menu_svg_icon').click();
  await page.getByRole('link', { name: 'Invoice' }).click();
  await page.getByRole('button', { name: 'New' }).click();
  await page.getByRole('textbox', { name: 'Select Validity Date' }).click();
  await page.getByText('11').click();
  await page.locator('#documentType').getByRole('textbox').click();
  await page.getByText('IGM Item Number').click();
  await page.getByRole('searchbox', { name: 'Document Number *' }).click();
  await page.getByRole('searchbox', { name: 'Document Number *' }).fill('6453');
  await page.getByText('/11/1').click();
  await page.locator('#customerId').getByRole('textbox').click();
  await page.getByTitle('EMIRATES SHIPPING AGENCIES').locator('div').click();
  await page.getByRole('searchbox', { name: 'Billing Party *' }).click();
  await page.getByRole('searchbox', { name: 'Billing Party *' }).fill('??');
  await page.getByRole('searchbox', { name: 'Billing Party *' }).press('Enter');
  await page.getByText('CREST CONTAINER LINES PVT LTD').click();
  await page.locator('#billingAddressId').getByRole('textbox').click();
  await page.getByText('2001 - 2006, 20th floor,').click();
  await page.getByRole('searchbox', { name: 'Charge Group *' }).click();
  await page.getByRole('searchbox', { name: 'Charge Group *' }).fill('fac');
  await page.getByText('FACILITY MANAGEMENT GROUP').click();
  await page.locator('#paymentTerm').getByRole('textbox').click();
  await page.getByText('Cash').click();
  await page.getByRole('button', { name: 'Fetch Charges' }).click();
  await page.locator('tbody').getByRole('cell').filter({ hasText: /^$/ }).click();
  await page.getByRole('button', { name: 'Save' }).click();
});

## 2. Implementation Checklist

### Test File Structure
- [ ] Create `containerOperations.spec.ts` in `tests/operations/`
- [ ] Add proper file header with JSDoc
- [ ] Include test tags (@smoke, @regression, @e2e)
- [ ] Use test.describe for test grouping
- [ ] Implement test.beforeEach for setup
- [ ] Add test.afterEach for cleanup
- [ ] Organize tests with test.step

## POM Enhancement Guidelines
- For each unique interaction in the codegen (e.g., filling 'Trailer No*', selecting 'Lane*'), add or update methods in the relevant POM class (e.g., ContainerPage.fillTrailerNo(data.trailerNo)).
- If a method is missing (e.g., no existing method for handling 'Physical Seal*'), create one that takes test data as input, handles async waits, and includes assertions for visibility/enablement.
- Add missing locators as class properties (e.g., this.physicalSealInput = page.getByRole('textbox', { name: 'Physical Seal*' });).
- Ensure methods return the page object for chaining (e.g., return this;).
- Include JSDoc for new methods, e.g., /** Fills the physical seal field with provided data. @param seal The seal value from test data. */.
- Handle placeholders like '??' by making methods flexible (e.g., accept a search term parameter and simulate typing + Enter).

## Test Data Enhancement Guidelines
- Create or update TypeScript interfaces for each section (e.g., interface ContainerData { lane: string; trailerNo: string; ...; physicalSeal: string; }).
- Implement factory functions (e.g., createContainerData(overrides?: Partial<ContainerData>) => ContainerData) that provide defaults for all fields in the codegen.
- Add missing data fields: For every value in the codegen (e.g., 'IMPORT_LOADED_CONTAINER' for Lane*, '24' for Line Seal*), include it as a property with a default (e.g., lineSeal: '24'). Replace placeholders like '??' with realistic search terms (e.g., searchTerm: 'maritime').
- Support overrides for test variations (e.g., edge cases like empty strings or invalid values).
- Include realistic data: Use environment-specific defaults (e.g., usernames from config, not hardcoded like 'Venu').
- Handle sensitive data: Mark fields like passwords as optional or sourced from env vars.
- Add edge-case variants in factories (e.g., minimalData, invalidData).

### Assertions
- [ ] Add assertions for success messages
- [ ] Verify field values
- [ ] Check navigation/state changes
- [ ] Include meaningful error messages
- [ ] Verify data consistency

### Code Quality
- [ ] Follow project's ESLint rules
- [ ] Maintain consistent code style
- [ ] Add proper error handling
- [ ] Include necessary comments
- [ ] Remove any console.log statements

## 3. File Structure
tests/ 
operations/ 
containerOperations.spec.ts # Main test file 
pages/ 
container.page.ts # Container page object 
itemFiling.page.ts # Item Filing page object 
invoice.page.ts # Invoice page object 
testdata/ 
container.testdata.ts # Container test data 
itemFiling.testdata.ts # Item Filing test data 
invoice.testdata.ts # Invoice test data

## 4. Test Data Requirements
- [ ] Use TypeScript interfaces
- [ ] Implement factory functions
- [ ] Support test-specific overrides
- [ ] Include realistic data
- [ ] Handle edge cases

## 5. Page Object Requirements
- [ ] One class per page/section
- [ ] Group related actions
- [ ] Return proper types
- [ ] Handle element selectors
- [ ] Include error handling

## 6. Test Case Requirements
- [ ] Test login/logout
- [ ] Test form submissions
- [ ] Test data validation
- [ ] Test error cases
- [ ] Test navigation

## 7. Verification Steps
- [ ] All tests pass
- [ ] Code follows style guide
- [ ] No hardcoded credentials
- [ ] Proper error handling
- [ ] Meaningful test names

## 9. Project Guidelines**:
   - @playwright-rules.md   - Playwright testing standards and best practices
   -  @PAGE-OBJECT-MODEL-GUIDELINES.md   - POM implementation guidelines

## 10. Reference Test Scripts**:
 -  @containerGateIn.spec.ts   - Example test implementation
   - @container.page.ts   - Example page object
   - @container.testdata.ts   - Example test data structure


Please generate the complete implementation following these checklists and patterns. Refer to @containerGateIn.spec.ts and follow the same pattern

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📧 Contact

For any queries, please contact the development team.
