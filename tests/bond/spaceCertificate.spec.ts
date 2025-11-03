import { test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { SpaceCertificatePage } from '../pages/spaceCertificate.page';
import { validUsers } from '../testdata/login.testdata';
import { defaultSpaceCertificateDetails } from '../testdata/spaceCertificate.testdata';

// Docs > Bond > Space Certificate - navigation smoke aligned with project POM and testdata
 test.describe('Docs > Bond > Space Certificate', () => {
  test('should navigate to Space Certificate', async ({ page }) => {
    const login = new LoginPage(page);
    const spaceCert = new SpaceCertificatePage(page);

    // Login using existing POM + testdata
    await login.navigate();
    await login.login(validUsers.admin.username, validUsers.admin.password);

    // Navigate using POM helper
    await spaceCert.navigateToSpaceCertificate();

    // Fill Space Certificate details from testdata
    await spaceCert.fillSpaceCertificateDetails(defaultSpaceCertificateDetails);

    // Create and verify NOC success
    await spaceCert.createAndVerifyNocIssued();
  });
});
