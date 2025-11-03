import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { BondPage } from '../pages/bondFiling.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultAccountHolderDetails, defaultBondIgmDetails, defaultBondItemDetails, defaultBondContainerDetails } from '../testdata/bondFiling.testdata';

// Bond Filing smoke aligned with project POM and testdata
test.describe('Docs > Bond > Bond Filing', () => {
  test('should navigate to Bond Filing and click Add New Item', async ({ page }) => {
    const login = new LoginPage(page);
    const bond = new BondPage(page);

    // Login using testdata + POM
    await login.navigate();
    await login.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate using POM helper
    await bond.navigateToBondFiling();

    // Action + assertion via POM
    await bond.clickAddNewItem();

    // Fill IGM Details (after Add New Item) using testdata
    await bond.fillIgmDetails(defaultBondIgmDetails);

    // Fill Account Holder Details (after IGM Details) using testdata
    await bond.fillAccountHolderDetails(defaultAccountHolderDetails);

    // Fill Item Details using testdata
    await bond.fillItemDetails(defaultBondItemDetails);

    // Add container and allocate using testdata
    await bond.addContainerAndAllocate(defaultBondContainerDetails);

    // Save and verify success message explicitly from the spec
    await bond.saveAndVerifyItemAdded();

  });
});
