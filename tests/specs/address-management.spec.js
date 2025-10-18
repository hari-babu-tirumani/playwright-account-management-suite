import { test, expect } from '@playwright/test';
import { LoginPage } from '../utils/page-objects/login-page.js';
import { AccountSettingsPage } from '../utils/page-objects/account-settings-page.js';
import { TestHelpers } from '../utils/test-helpers.js';
import { CredentialManager } from '../utils/credential-manager.js';

test.describe('Address Management Tests for Existing Users', () => {
  let testData;
  let loginPage;
  let accountSettingsPage;
  let credentialManager;
  let existingUserCredentials;

  test.beforeAll(async () => {
    credentialManager = new CredentialManager();

    // Try to get the most recent account from profile-setup tests
    existingUserCredentials = credentialManager.getLatestAccount('profile-setup');

    if (!existingUserCredentials) {
      throw new Error('⚠️ No stored profile-setup account found. Run profile-setup tests first to create test accounts.');
    } else {
      console.log(`📦 Using stored account: ${existingUserCredentials.email}`);
    }
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    accountSettingsPage = new AccountSettingsPage(page);
    await TestHelpers.handleCookieBanner(page);

    // Login with existing user credentials (from stored accounts or fallback)
    console.log('🔑 Logging in with existing user for address management tests');
    console.log('📧 Using email:', existingUserCredentials.email);

    await loginPage.navigateToLogin();

    // Use stored credentials instead of environment variables for existing user tests
    const emailToUse = existingUserCredentials.email;
    const passwordToUse = existingUserCredentials.password;

    console.log('🔐 Final email being used:', emailToUse);

    await loginPage.login(emailToUse, passwordToUse);
    await loginPage.verifyLoginSuccess();
    console.log('✅ Login successful for address management tests');
  });

  test('should add new address successfully for existing user', async ({ page }) => {
    // Use address data from profile-setup-tests.json
    const profileSetupData = TestHelpers.loadProfileSetupTestData();
    const addressData = profileSetupData.profileSetupTests[0].addressData;

    console.log('🏠 Adding new address for existing user');
    console.log('Address data:', addressData);

    await accountSettingsPage.navigateToAccountSettings();
    await accountSettingsPage.navigateToAddresses();
    await accountSettingsPage.fillAddressForm(addressData);
    await accountSettingsPage.saveAddress();

    const addressSuccess = await accountSettingsPage.verifyAddressUpdateSuccess();
    expect(addressSuccess).toBeTruthy();

    await TestHelpers.takeScreenshot(page, 'new-address-added-existing-user');
    console.log('✅ New address added successfully for existing user');
  });

  test('should edit existing address for existing user', async ({ page }) => {
    // Use different address data from profile-setup-tests.json
    const profileSetupData = TestHelpers.loadProfileSetupTestData();
    const updatedAddressData = profileSetupData.profileSetupTests[2].addressData;

    console.log('✏️ Editing existing address for existing user');
    console.log('Updated address data:', updatedAddressData);

    await accountSettingsPage.navigateToAccountSettings();
    await accountSettingsPage.navigateToAddresses();

    // Fill with updated address data
    await accountSettingsPage.fillAddressForm(updatedAddressData);
    await accountSettingsPage.saveAddress();

    const addressSuccess = await accountSettingsPage.verifyAddressUpdateSuccess();
    expect(addressSuccess).toBeTruthy();

    await TestHelpers.takeScreenshot(page, 'address-edited-existing-user');
    console.log('✅ Address edited successfully for existing user');
  });

  test('should validate address fields for existing user', async ({ page }) => {
    console.log('📝 Testing address field validation for existing user');

    await accountSettingsPage.navigateToAccountSettings();
    await accountSettingsPage.navigateToAddresses();

    // Try to save empty address form
    await accountSettingsPage.fillAddressForm({
      firstName: '',
      lastName: '',
      addressLine1: '',
      city: '',
      state: '',
      postalCode: '',
      telephone: ''
    });
    await accountSettingsPage.saveAddress();

    // Check for validation errors
    const hasErrors = await accountSettingsPage.hasValidationErrors();
    const errors = await accountSettingsPage.getValidationErrors();

    await TestHelpers.takeScreenshot(page, 'address-validation-existing-user');
    console.log('Address validation errors found:', errors);

    expect(hasErrors).toBeTruthy();
    console.log('✅ Address validation working correctly for existing user');
  });

  test('should edit profile information for existing user', async ({ page }) => {
    // Use profile data from profile-setup-tests.json
    const profileSetupData = TestHelpers.loadProfileSetupTestData();
    const updatedProfileData = profileSetupData.profileSetupTests[1].profileData;

    console.log('📝 Editing profile information for existing user');
    console.log('Updated profile data:', updatedProfileData);

    await accountSettingsPage.navigateToAccountSettings();
    await accountSettingsPage.editContactInformation(updatedProfileData);
    await accountSettingsPage.saveChanges();

    const profileSuccess = await accountSettingsPage.verifyProfileUpdateSuccess();
    expect(profileSuccess).toBeTruthy();

    await TestHelpers.takeScreenshot(page, 'profile-edited-existing-user');
    console.log('✅ Profile information edited successfully for existing user');
  });
});