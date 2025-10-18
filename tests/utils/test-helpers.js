import fs from 'fs';
import path from 'path';

export class TestHelpers {
  // Load account creation test data
  static loadAccountCreationTestData() {
    const dataPath = path.join(process.cwd(), 'tests/data/account-creation-tests.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(rawData);
  }

  // Load profile setup test data
  static loadProfileSetupTestData() {
    const dataPath = path.join(process.cwd(), 'tests/data/profile-setup-tests.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(rawData);
  }

  // Note: loadTestData() method removed - use specific data files instead
  // Use loadAccountCreationTestData() or loadProfileSetupTestData()

  // Process user data with timestamp replacement
  static processUserData(userData) {
    const timestamp = Date.now();
    const processedData = { ...userData };
    
    // Replace {{timestamp}} placeholder in email
    if (processedData.email && processedData.email.includes('{{timestamp}}')) {
      processedData.email = processedData.email.replace('{{timestamp}}', timestamp);
    }
    
    // If confirmPassword is not specified but password is, use same password
    if (processedData.password && !processedData.confirmPassword) {
      processedData.confirmPassword = processedData.password;
    }
    
    return processedData;
  }

  static generateUniqueEmail(baseEmail = 'test@example.com') {
    const timestamp = Date.now();
    const [name, domain] = baseEmail.split('@');
    return `${name}${timestamp}@${domain}`;
  }

  static async waitForElement(page, selector, timeout = 10000) {
    try {
      await page.waitForSelector(selector, { timeout });
      return true;
    } catch (error) {
      console.log(`Element ${selector} not found within ${timeout}ms`);
      return false;
    }
  }

  static async takeScreenshot(page, testName) {
    try {
      // Check if page is still available
      if (!page || page.isClosed()) {
        console.log('Page is closed, cannot take screenshot');
        return;
      }

      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${testName}-${timestamp}.png`;
      
      // Create screenshots directory if it doesn't exist
      const screenshotsDir = 'screenshots';
      if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
      }
      
      await page.screenshot({ path: `screenshots/${filename}`, timeout: 5000 });
      console.log(`Screenshot saved: ${filename}`);
      
    } catch (error) {
      console.warn(`Failed to take screenshot for ${testName}:`, error.message);
    }
  }

  static async handleCookieBanner(page) {
    try {
      const cookieSelectors = [
        '[data-testid="cookie-accept"]',
        '.cookie-accept',
        'button:has-text("Accept")',
        'button:has-text("OK")',
        '.cookie-banner button'
      ];

      for (const selector of cookieSelectors) {
        const element = page.locator(selector);
        if (await element.isVisible({ timeout: 3000 })) {
          await element.click();
          console.log('Cookie banner handled');
          break;
        }
      }
    } catch (error) {
      // Ignore if no cookie banner found
    }
  }

  // Validate test result based on expected result
  static validateTestResult(expectedResult, hasErrors, errors = []) {
    switch (expectedResult) {
      case 'success':
        return !hasErrors;
      case 'validation_error':
        return hasErrors && errors.length > 0;
      case 'duplicate_error':
        return hasErrors;
      default:
        return true; // For edge cases or unknown expectations
    }
  }

  // Get test data by name from any test data structure
  static getTestDataByName(testData, testName) {
    let allTests = [];
    
    // Handle different test data structures
    if (testData.accountCreationTests) {
      allTests = [...testData.accountCreationTests];
    }
    
    if (testData.profileSetupTests) {
      allTests = [...allTests, ...testData.profileSetupTests];
    }
    
    if (testData.addressSetupTests) {
      allTests = [...allTests, ...testData.addressSetupTests];
    }
    
    return allTests.find(test => test.testName === testName);
  }
}