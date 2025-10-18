// tests/specs/profile-setup.spec.js
import { test, expect } from '@playwright/test';
import { RegistrationPage } from '../utils/page-objects/registration-page.js';
import { AccountSettingsPage } from '../utils/page-objects/account-settings-page.js';
import { TestHelpers } from '../utils/test-helpers.js';
import { CredentialManager } from '../utils/credential-manager.js';

test.describe('Profile Setup Tests - Contact Information and Address', () => {
  let testData;
  let registrationPage;
  let accountSettingsPage;
  let createdAccountCredentials;
  let credentialManager;

  test.beforeAll(async () => {
    // Load test data
    testData = TestHelpers.loadProfileSetupTestData();
    credentialManager = new CredentialManager();

    // Clean up accounts older than 3 days to keep storage manageable
    credentialManager.cleanupOldAccounts(3);
  });

  test.beforeEach(async ({ page }) => {
    registrationPage = new RegistrationPage(page);
    accountSettingsPage = new AccountSettingsPage(page);
    await TestHelpers.handleCookieBanner(page);
  });

  test('should set up initial user profile with contact information and address', async ({ page }) => {
    const testCase = TestHelpers.getTestDataByName(testData, 'should set up initial user profile with contact information and address');
    
    console.log(`Running: ${testCase.description}`);

    try {
      // Step 1: Create a new account using profile data
      console.log('Step 1: Creating new account...');
      const accountData = {
        firstName: testCase.profileData.firstName,
        lastName: testCase.profileData.lastName,
        email: TestHelpers.generateUniqueEmail('profiletest@example.com'),
        password: 'ProfileTest@123'
      };

      await registrationPage.navigateToRegistration();
      await registrationPage.fillRegistrationForm(accountData);
      await registrationPage.submitRegistration();
      await registrationPage.verifyRegistrationSuccess();

      createdAccountCredentials = accountData;

      // Store credentials for future use
      credentialManager.storeCredentials(accountData, 'profile-setup');

      await TestHelpers.takeScreenshot(page, 'account-created-for-profile-setup');
      console.log('Account created successfully and stored for future tests');

      // Step 2: Navigate to Account Settings
      console.log('Step 2: Navigating to Account Settings...');
      await accountSettingsPage.navigateToAccountSettings();
      
      await TestHelpers.takeScreenshot(page, 'account-settings-page');

      // Step 3: Edit profile contact information
      console.log('Step 3: Setting up profile contact information...');
      await accountSettingsPage.editContactInformation(testCase.profileData);
      
      await TestHelpers.takeScreenshot(page, 'profile-information-filled');

      // Step 4: Save contact information changes
      console.log('Step 4: Saving contact information...');
      await accountSettingsPage.saveChanges();
      
      const profileSuccess = await accountSettingsPage.verifyProfileUpdateSuccess();
      expect(profileSuccess).toBeTruthy();
      
      await TestHelpers.takeScreenshot(page, 'profile-contact-saved');

      // Step 5: Navigate to Addresses section
      console.log('Step 5: Setting up address information...');
      await accountSettingsPage.navigateToAddresses();
      
      await TestHelpers.takeScreenshot(page, 'addresses-section');

      // Step 6: Fill address form using JSON data
      await accountSettingsPage.fillAddressForm(testCase.addressData);
      
      await TestHelpers.takeScreenshot(page, 'address-information-filled');

      // Step 7: Save address
      console.log('Step 7: Saving address...');
      await accountSettingsPage.saveAddress();
      
      const addressSuccess = await accountSettingsPage.verifyAddressUpdateSuccess();
      expect(addressSuccess).toBeTruthy();
      
      await TestHelpers.takeScreenshot(page, 'complete-profile-setup-success');
      
      console.log('✅ Complete profile setup (contact + address) successful');
      
    } catch (error) {
      await TestHelpers.takeScreenshot(page, 'profile-setup-failed');
      console.error('❌ Profile setup test failed:', error.message);
      throw error;
    }
  });

  test('should validate required address fields', async ({ page }) => {
    const testCase = TestHelpers.getTestDataByName(testData, 'should validate required address fields');
    
    console.log(`Running: ${testCase.description}`);

    try {
      // Create account using test data
      const accountData = {
        firstName: testCase.profileData.firstName,
        lastName: testCase.profileData.lastName,
        email: TestHelpers.generateUniqueEmail('addressvalidation@example.com'),
        password: 'AddressTest@123'
      };

      await registrationPage.navigateToRegistration();
      await registrationPage.fillRegistrationForm(accountData);
      await registrationPage.submitRegistration();
      await registrationPage.verifyRegistrationSuccess();

      // Set up basic profile first
      await accountSettingsPage.navigateToAccountSettings();
      await accountSettingsPage.editContactInformation(testCase.profileData);
      await accountSettingsPage.saveChanges();
      
      // Navigate to addresses and try to submit empty form
      await accountSettingsPage.navigateToAddresses();
      await accountSettingsPage.fillAddressForm(testCase.addressData); // This has empty required fields
      await accountSettingsPage.saveAddress();
      
      // Check for validation errors
      const hasErrors = await accountSettingsPage.hasValidationErrors();
      const errors = await accountSettingsPage.getValidationErrors();
      
      await TestHelpers.takeScreenshot(page, 'address-validation-errors');
      
      console.log('Address validation errors found:', errors);
      
      // Verify we got validation errors as expected
      const testPassed = TestHelpers.validateTestResult(testCase.expectedResult, hasErrors, errors);
      expect(testPassed).toBeTruthy();
      
      console.log('✅ Address validation test passed');
      
    } catch (error) {
      await TestHelpers.takeScreenshot(page, 'address-validation-test-failed');
      console.error('❌ Address validation test failed:', error.message);
      throw error;
    }
  });

  test('should set up profile with minimal required information', async ({ page }) => {
    const testCase = TestHelpers.getTestDataByName(testData, 'should set up profile with minimal required information');
    
    console.log(`Running: ${testCase.description}`);

    try {
      // Create account using minimal test data
      const accountData = {
        firstName: testCase.profileData.firstName,
        lastName: testCase.profileData.lastName,
        email: TestHelpers.generateUniqueEmail('minimal@example.com'),
        password: 'MinimalTest@123'
      };

      await registrationPage.navigateToRegistration();
      await registrationPage.fillRegistrationForm(accountData);
      await registrationPage.submitRegistration();
      await registrationPage.verifyRegistrationSuccess();

      // Set up minimal profile
      await accountSettingsPage.navigateToAccountSettings();
      await accountSettingsPage.editContactInformation(testCase.profileData);
      await accountSettingsPage.saveChanges();
      
      // Set up minimal address
      await accountSettingsPage.navigateToAddresses();
      await accountSettingsPage.fillAddressForm(testCase.addressData);
      await accountSettingsPage.saveAddress();
 const addressSuccess = await accountSettingsPage.verifyAddressUpdateSuccess();
      
      await TestHelpers.takeScreenshot(page, 'minimal-profile-setup');
      
      expect(addressSuccess).toBeTruthy();
      console.log('✅ Minimal profile setup completed');
      
    } catch (error) {
      await TestHelpers.takeScreenshot(page, 'minimal-profile-test-failed');
      console.error('❌ Minimal profile test failed:', error.message);
      throw error;
    }
  });

  // Log created test accounts for reference
  test.afterEach(async () => {
    if (createdAccountCredentials) {
      console.log('\n📧 Test account created:', createdAccountCredentials.email);
      console.log('🔐 Password:', createdAccountCredentials.password);
      console.log('💾 Stored in credential manager for existing user tests');
    }
  });

  test.afterAll(async () => {
    // Log summary of all stored accounts
    const summary = credentialManager.getAccountSummary();
    console.log('\n📊 Credential Manager Summary:');
    console.log(`Total accounts stored: ${summary.total}`);
    console.log('Accounts by test type:', summary.byType);

    // Optionally log all accounts for debugging
    if (process.env.DEBUG_ACCOUNTS) {
      credentialManager.logAllAccounts();
    }
  });
});