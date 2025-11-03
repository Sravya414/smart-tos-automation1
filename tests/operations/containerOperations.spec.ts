/**
 * Container Operations Test Suite - Parameterized Tests
 * 
 * @file Tests for Container Operations functionality with parameterized test data
 * @module tests/operations/containerOperations.spec.ts
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { loginUrl, validUsers } from '../testdata/login.testdata';
import { getPomContainerData, getPomTrailerData } from '../testdata/container.testdata';
import { getExpectedChargesForScenarioId } from '../testdata/chargesOverrides.testdata';
import { getPomItemFilingData } from '../testdata/itemFiling.testdata';
import { getPomInvoiceData } from '../testdata/invoice.testdata';
import { ItemFilingPage } from '../pages/itemFiling.page';
import { TallyPage } from '../pages/tally.page';
import { InvoicePage } from '../pages/invoice.page';
import { JobOrderPage } from '../pages/jobOrder.page';
import { ContainerPage } from '../pages/container.page';
import { containerTestScenarios, getTestScenarios } from '../testdata/containerScenarios.testdata';
// Test tags
const TEST_TAGS = {
    SMOKE: '@smoke',
    REGRESSION: '@regression',
    E2E: '@e2e'
} as const;

/**
 * Test suite for Container Operations with parameterized test data
 * @group Operations
 * @group Container
 * @group Parameterized
 */
test.describe.serial('Container Operations - Parameterized Tests', () => {
    let loginPage: LoginPage;
    let containerPage: ContainerPage;
    let itemFilingPage: ItemFilingPage;
    let invoicePage: InvoicePage;
    let jobOrderPage: JobOrderPage;
    let tallyPage: TallyPage;

    test.beforeEach(async ({ page }) => {
        // Initialize page objects
        loginPage = new LoginPage(page);
        containerPage = new ContainerPage(page);
        itemFilingPage = new ItemFilingPage(page);
        invoicePage = new InvoicePage(page);
        jobOrderPage = new JobOrderPage(page);
        tallyPage = new TallyPage(page);

        // Login before each test
        await page.goto(loginUrl);
        await loginPage.login(validUsers.admin.username, validUsers.admin.password);
    });

    // Run tests for each scenario
    for (const scenario of containerTestScenarios) {
        test(`Scenario ${scenario.id}: ${scenario.description} ${TEST_TAGS.REGRESSION} ${TEST_TAGS.SMOKE}`, async ({ page }) => {
            // 1. Generate test data
            const containerData = getPomContainerData({
                containerNumber: scenario.containerOverrides.containerNumber,
                type: scenario.containerOverrides.type,
                size: scenario.containerOverrides.size,
                grossWeight: scenario.containerOverrides.grossWeight,
                hazardous: scenario.containerOverrides.hazardous,
                imdgClass: scenario.containerOverrides.imdgClass,
                unNo: scenario.containerOverrides.unNo,
                deliveryMode: scenario.containerOverrides.deliveryMode,
                condition: scenario.containerOverrides.condition,
                vessel: scenario.containerOverrides.vessel,
                isoCode: scenario.containerOverrides.isoCode,
                fromLocation: scenario.containerOverrides.fromLocation,
                tareWeight: scenario.containerOverrides.tareWeight,
                setTemperature: scenario.containerOverrides.setTemperature,
                temperature: scenario.containerOverrides.temperature,
                shippingLine: scenario.containerOverrides.shippingLine,

            });

            // 2. Add new container
            await test.step(`[${scenario.id}] Add container ${containerData.containerNumber}`, async () => {
                await containerPage.navigateToGateIn();
                await containerPage.setGateInMode('Loaded Container');
                // Fill trailer details
                await containerPage.fillTrailerDetails(getPomTrailerData());
                await containerPage.fillContainerDetails(containerData);
                console.log("Container Number ====>>>>", containerData.containerNumber);
                await containerPage.submitGateInForm();
            });

            // 3. Create item filing
            const itemFilingData = getPomItemFilingData(
                containerData.containerNumber,
                scenario.itemFilingOverrides
            );
           
            await test.step(`[${scenario.id}] Create item filing for container ${containerData.containerNumber}`, async () => {
                await itemFilingPage.navigateToItemFiling();
                await itemFilingPage.startNewItem();
                const igmItemNumber = `${itemFilingData.igmDetails.igmNo}/${itemFilingData.igmDetails.itemNo}/${itemFilingData.igmDetails.subItemNo}`;
                console.log("Item Number ====>>>>", igmItemNumber);
                await itemFilingPage.fillIgmDetails(itemFilingData.igmDetails);
                await itemFilingPage.fillAccountHolderDetails(itemFilingData.accountHolderDetails);
                await itemFilingPage.fillItemDetails(
                    itemFilingData.itemDetails,
                    itemFilingData.itemDetails.saidToContainQuantity,
                    scenario.containerOverrides.deliveryMode
                );
                // Add container to item filing
                await itemFilingPage.searchContainer(
                    containerData.containerNumber
                );
                // Update container details using NOP from scenario and grossWeight from itemDetails
                // Only include IMDG class and UN number if container is hazardous, otherwise pass empty strings
                await itemFilingPage.updateContainerDetails(
                    containerData.containerNumber,
                    itemFilingData.itemDetails.saidToContainQuantity || 0, 
                    scenario.itemFilingOverrides?.itemDetails?.grossWeight || 0,
                    scenario.containerOverrides.hazardous ? containerData.imdgClass : '',
                    scenario.containerOverrides.hazardous ? containerData.unNo : ''
                );
                
                await itemFilingPage.saveItem();
                
                // Verify item filing was created successfully
                await itemFilingPage.verifySuccessMessage();
                
                // Create job order if examination type is specified
                if (scenario.itemFilingOverrides?.itemDetails?.examinationType) {
                    await test.step(`[${scenario.id}] Create seal cut & examination job order`, async () => {
                        const igmItemNumber = `${itemFilingData.igmDetails.igmNo}/${itemFilingData.igmDetails.itemNo}/${itemFilingData.igmDetails.subItemNo}`;
                        const jobOrderData = {
                            itemNumber: igmItemNumber,
                            examinationPercentage: scenario.itemFilingOverrides?.itemDetails?.examinationPercentage || 0
                        };
                        await jobOrderPage.createSealCutExaminationJob(jobOrderData);
                        
                        // Verify job order was created successfully
                        await jobOrderPage.verifyJobOrderCreated();
                    });

                    // If scenario defines Tally Import details, perform Import Tally using container number
                    if (scenario.tallyImport) {
                      const ti = scenario.tallyImport;
                      await test.step(`[${scenario.id}] Perform Tally (Import) after Job Order`, async () => {
                        await tallyPage.navigateToTally();
                        // Use the generated container number for selection per request
                        await tallyPage.addTallySelectJoOrIgm(containerData.containerNumber);
                        await tallyPage.completeImportTallyDetails({
                          day: ti.day,
                          examinationPct: ti.examinationPct,
                          nopExamined: ti.nopExamined,
                          weightExamined: ti.weightExamined,
                          volumeExaminedPct: ti.volumeExaminedPct,
                          condition: ti.condition,
                          remarks: ti.remarks,
                        });
                      });
                    }
                }
            });
            
            // 4. Create invoice with combined IGM number format
            const combinedIgmNumber = `${itemFilingData.igmDetails.igmNo}/${itemFilingData.igmDetails.itemNo}/${itemFilingData.igmDetails.subItemNo}`;
            const invoiceData = getPomInvoiceData({
                ...scenario.invoiceOverrides,
                docNumber: combinedIgmNumber
            });
            await test.step(`[${scenario.id}] Create invoice for container ${containerData.containerNumber}`, async () => {
                const expectedChargesOverride = getExpectedChargesForScenarioId(scenario.id);
                await invoicePage.createInvoice(invoiceData, expectedChargesOverride, containerData.containerNumber);
            });

            // Add any additional test steps or assertions specific to the scenario
            // Open container via global search and interact with activity log before hazardous checks
            // await test.step(`[${scenario.id}] Open container via global search and review activity log`, async () => {
            //     // Use POM helpers instead of direct page calls
            //     await containerPage.selectContainerFromGlobalSearch(containerData.containerNumber);
            //     await containerPage.reviewActivityLog();
            //     if (scenario.containerOverrides.hazardous) {
            //         await test.step(`[${scenario.id}] Verify hazardous container UI`, async () => {
            //             await containerPage.verifyAndClickHazardousToggle();
            //         });
            //     }
            // });
        });
    }

    test.afterEach(async () => {
        if (await loginPage.isLoggedIn()) {
            await loginPage.logout();
        }
    });
});