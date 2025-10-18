import { test, expect } from '@playwright/test';
import { LoginPage } from '../utils/page-objects/login-page.js';
import { TestHelpers } from '../utils/test-helpers.js';
import { CredentialManager } from '../utils/credential-manager.js';

test.describe('Login Tests', () => {
  let loginPage;
  let credentialManager;
  let storedCredentials;

  test.beforeAll(async () => {
    credentialManager = new CredentialManager();
    // Get stored credentials from previous account creation tests
    storedCredentials = credentialManager.getLatestAccount('profile-setup');

    if (!storedCredentials) {
      console.log('⚠️ No stored credentials found. Run profile-setup tests first.');
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await TestHelpers.handleCookieBanner(page);
  });

  test('should login with valid existing user credentials', async ({ page }) => {
    if (!storedCredentials) {
      throw new Error('No stored credentials available. Run account creation tests first.');
    }

    console.log('🧪 Testing login with valid existing user credentials');
    console.log('📧 Using email:', storedCredentials.email);

    await loginPage.navigateToLogin();
    await loginPage.login(storedCredentials.email, storedCredentials.password);
    await loginPage.verifyLoginSuccess();

    await TestHelpers.takeScreenshot(page, 'existing-user-login-success');
    console.log('✅ Existing user login successful');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    const profileSetupData = TestHelpers.loadProfileSetupTestData();
    const invalidCredentials = profileSetupData.loginTestData.invalidCredentials;

    console.log('🧪 Testing login with invalid credentials');
    console.log('📧 Using email:', invalidCredentials.email);

    await loginPage.navigateToLogin();
    await loginPage.login(invalidCredentials.email, invalidCredentials.password);

    // Verify error message appears using comprehensive error detection
    const hasErrors = await loginPage.hasValidationErrors();
    const errors = await loginPage.getValidationErrors();

    console.log('🔍 Login validation errors found:', errors);
    expect(hasErrors).toBeTruthy();
    await TestHelpers.takeScreenshot(page, 'invalid-login-error');

    console.log('✅ Invalid login validation working correctly');
  });

  test('should validate required fields for empty login', async ({ page }) => {
    const profileSetupData = TestHelpers.loadProfileSetupTestData();
    const emptyCredentials = profileSetupData.loginTestData.emptyCredentials;

    console.log('🧪 Testing login validation with empty fields');

    await loginPage.navigateToLogin();

    // Try to login with empty fields
    await loginPage.login(emptyCredentials.email, emptyCredentials.password);

    // Check for validation errors using comprehensive error detection
    const hasErrors = await loginPage.hasValidationErrors();
    const errors = await loginPage.getValidationErrors();

    console.log('🔍 Empty login validation errors found:', errors);
    expect(hasErrors).toBeTruthy();
    await TestHelpers.takeScreenshot(page, 'empty-login-validation');

    console.log('✅ Empty login field validation working correctly');
  });
});