import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { BondPage } from '../pages/bondFiling.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultBondPermissionDetails } from '../testdata/bondPermission.testdata';

// Docs > Bond > Bond Filing > Update Permission - smoke
 test.describe('Docs > Bond > Bond Filing > Update Permission', () => {
  test('should update bonding permission for a given BOE', async ({ page }) => {
    const login = new LoginPage(page);
    const bond = new BondPage(page);

    // Login
    await login.navigate();
    await login.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate to Bond Filing
    await bond.navigateToBondFiling();

    // Update permission
    await bond.updateBondPermission(defaultBondPermissionDetails);
  });
});
