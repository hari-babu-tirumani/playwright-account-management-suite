// tests/utils/page-objects/registration-page.js
export class RegistrationPage {
  constructor(page) {
    this.page = page;
    // Updated selectors based on your working recorded code
    this.signInButton = '[data-testid="menu-user-btn-signin"]';
    this.createAccountButton = '[data-testid="btn-create-account"]';
    this.firstNameInput = '[data-testid="reg-first-name"]';
    this.lastNameInput = '[data-testid="reg-last-name"]';
    this.emailInput = '[data-testid="reg-email"]';
    this.passwordInput = 'input[name="password"]:visible';
    this.confirmPasswordInput = 'input[name="confirmPassword"]:visible';
    this.submitButton = '[data-testid="reg-submit"]';
    
    // Success dialog elements
    this.getStartedButton = 'button:has-text("GET STARTED")';
    this.closeDialogButton = '[data-testid="close-dialog"]';
    
    // Error elements
    this.errorMessage = '.error-message, .validation-error, .alert-danger, .text-danger';
    this.formErrorMessage = '[data-testid="form-reg"] .error, [data-testid="form-reg"] .invalid-feedback';
  }

  async navigateToRegistration() {
    console.log('Navigating to registration page...');

    try {
      // Go to homepage
      await this.page.goto('/', { timeout: 60000 });

      // Wait for page to load completely
      await this.page.waitForLoadState('domcontentloaded');
      await this.page.waitForTimeout(5000); // Give more time for dynamic content

      // Handle potential cookie banners or overlays
      try {
        const cookieBanner = this.page.locator('[data-testid="cookie-banner"], .cookie-banner, #cookie-consent');
        if (await cookieBanner.isVisible({ timeout: 2000 })) {
          await cookieBanner.getByRole('button', { name: /accept|ok|close/i }).click();
          await this.page.waitForTimeout(1000);
        }
      } catch (e) {
        // No cookie banner, continue
      }

      // Click sign in button with retry logic
      console.log('Attempting to click sign-in button...');
      const signInButton = this.page.getByTestId('menu-user-btn-signin');

      // Wait for button to be available
      await signInButton.waitFor({ state: 'visible', timeout: 15000 });

      // Try multiple click approaches
      let clickSuccessful = false;
      const clickAttempts = [
        () => signInButton.click({ timeout: 10000 }),
        () => signInButton.click({ force: true, timeout: 10000 }),
        () => signInButton.evaluate(el => el.click())
      ];

      for (const attempt of clickAttempts) {
        try {
          await attempt();
          clickSuccessful = true;
          console.log('✅ Sign-in button clicked successfully');
          break;
        } catch (e) {
          console.log('Click attempt failed, trying next method...');
        }
      }

      if (!clickSuccessful) {
        throw new Error('Could not click sign-in button after multiple attempts');
      }

      // Wait for sign in modal/page to appear
      await this.page.waitForTimeout(3000);

      // Click create account button with retry logic
      console.log('Attempting to click create account button...');
      const createAccountButton = this.page.getByTestId('btn-create-account');

      await createAccountButton.waitFor({ state: 'visible', timeout: 15000 });

      let createAccountClicked = false;
      for (const attempt of clickAttempts) {
        try {
          await createAccountButton.click({ timeout: 10000 });
          createAccountClicked = true;
          console.log('✅ Create account button clicked successfully');
          break;
        } catch (e) {
          console.log('Create account click attempt failed, trying next method...');
        }
      }

      if (!createAccountClicked) {
        throw new Error('Could not click create account button after multiple attempts');
      }

      // Wait for registration form to be visible
      await this.page.waitForSelector(this.firstNameInput, { timeout: 15000 });

      console.log('✅ Registration form is ready');

    } catch (error) {
      console.error('❌ Navigation to registration failed:', error.message);
      await this.page.screenshot({ path: 'registration-navigation-failed.png', fullPage: true });
      throw error;
    }
  }

  async fillRegistrationForm(userData) {
    console.log('Filling registration form with:', userData);

    try {
      // Wait for form to be ready
      await this.page.waitForSelector('[data-testid="form-reg"]', { timeout: 15000 });
      await this.page.waitForTimeout(2000);

      // Click and fill first name with better waiting
      console.log('Filling first name...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'First Name' }).nth(3).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'First Name' }).nth(3).click();
      await this.page.getByTestId('reg-first-name').fill(userData.firstName);

      // Click and fill last name
      console.log('Filling last name...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Last Name' }).nth(3).click();
      await this.page.getByTestId('reg-last-name').fill(userData.lastName);

      // Click and fill email
      console.log('Filling email...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Email' }).nth(3).click();
      await this.page.getByTestId('reg-email').fill(userData.email);

      // Click and fill password
      console.log('Filling password...');
      await this.page.locator('div').filter({ hasText: /^Password$/ }).nth(3).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.locator('div').filter({ hasText: /^Password$/ }).nth(3).click();
      await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(userData.password);

      // Click and fill confirm password
      console.log('Filling confirm password...');
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).click();
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).fill(userData.password);

      console.log('✅ Registration form filled successfully');

    } catch (error) {
      console.error('❌ Error filling registration form:', error.message);
      await this.page.screenshot({ path: 'registration-form-fill-error.png', fullPage: true });
      throw error;
    }
  }

  async submitRegistration() {
    console.log('Submitting registration...');

    try {
      // Click submit button
      const submitButton = this.page.getByTestId('reg-submit');
      await submitButton.waitFor({ state: 'visible', timeout: 10000 });
      await submitButton.click();

      console.log('✅ Submit button clicked, waiting for response...');

      // Wait for response - either success dialog or error
      // Use a more reasonable timeout instead of fixed 3000ms
      await this.page.waitForTimeout(5000);

    } catch (error) {
      console.error('❌ Submit registration failed:', error.message);
      await this.page.screenshot({ path: 'submit-registration-failed.png', fullPage: true });
      throw error;
    }
  }

  async handleSuccessDialog() {
    console.log('Handling success dialog...');
    
    try {
      // Check if GET STARTED button appears (success case)
      const getStartedVisible = await this.page.getByRole('button', { name: 'GET STARTED' }).isVisible({ timeout: 5000 });
      
      if (getStartedVisible) {
        console.log('Success dialog appeared - clicking GET STARTED');
        await this.page.getByRole('button', { name: 'GET STARTED' }).click();
        
        // Wait for any transition
        await this.page.waitForTimeout(1000);
        
        // Close the dialog
        await this.page.getByTestId('close-dialog').click();
        
        console.log('Success dialog handled successfully');
        return true;
      }
    } catch (error) {
      console.log('No success dialog found or error handling it:', error.message);
    }
    
    return false;
  }

  async verifyRegistrationSuccess() {
    console.log('Verifying registration success...');
    
    try {
      // Wait longer for any response after form submission
      await this.page.waitForTimeout(5000);
      
      // Check if GET STARTED button appears (primary success indicator)
      console.log('Looking for GET STARTED button...');
      const getStartedVisible = await this.page.getByRole('button', { name: 'GET STARTED' }).isVisible({ timeout: 10000 });
      
      if (getStartedVisible) {
        console.log('✅ Success! GET STARTED button found - registration successful');
        
        // Handle the success dialog
        await this.page.getByRole('button', { name: 'GET STARTED' }).click();
        await this.page.waitForTimeout(1000);
        await this.page.getByTestId('close-dialog').click();
        
        console.log('Success dialog handled');
        return true;
      }
      
      // Check for URL changes (alternative success indicator)
      const currentUrl = this.page.url();
      console.log('Current URL after registration:', currentUrl);
      
      if (currentUrl.includes('account') || currentUrl.includes('dashboard') || currentUrl.includes('profile')) {
        console.log('✅ Success! URL indicates successful registration');
        return true;
      }
      
      // Check for validation errors before declaring failure
      const hasErrors = await this.hasValidationErrors();
      if (hasErrors) {
        const errors = await this.getValidationErrors();
        console.log('❌ Registration failed with validation errors:', errors);
        throw new Error(`Registration failed with validation errors: ${errors.join(', ')}`);
      }
      
      // If no success indicators and no errors, take screenshot for debugging
      console.log('⚠️ No clear success or error indicators found');
      return false; // Let the test handle this case
      
    } catch (error) {
      console.log('❌ Registration verification error:', error.message);
      
      // Final check for errors
      const hasErrors = await this.hasValidationErrors();
      if (hasErrors) {
        const errors = await this.getValidationErrors();
        throw new Error(`Registration failed with validation errors: ${errors.join(', ')}`);
      }
      
      throw error;
    }
  }

  async hasValidationErrors() {
    try {
      // More comprehensive error selectors for Firefox compatibility
      const errorSelectors = [
        // Existing selectors
        this.errorMessage,
        this.formErrorMessage,
        '.text-red-500',
        '.border-red-500',
        // Additional Firefox-specific and generic error selectors
        '[class*="error"]',
        '[class*="invalid"]',
        '[class*="danger"]',
        '[data-testid*="error"]',
        '[aria-invalid="true"]',
        '.field-error',
        '.form-error',
        '.input-error',
        '.validation-message',
        '.error-text',
        '.help-block',
        '.invalid-tooltip',
        // HTML5 validation
        'input:invalid',
        // Check for specific validation messages
        ':has-text("required")',
        ':has-text("invalid")',
        ':has-text("error")',
        ':has-text("must")',
        ':has-text("cannot")',
        ':has-text("Please")'
      ];

      // First check for visible error elements
      for (const selector of errorSelectors) {
        try {
          const elements = await this.page.locator(selector).all();
          for (const element of elements) {
            if (await element.isVisible({ timeout: 1000 })) {
              const text = await element.textContent();
              if (text && text.trim() && text.length > 0) {
                console.log(`🔍 Found validation error with selector "${selector}": "${text.trim()}"`);
                return true;
              }
            }
          }
        } catch (e) {
          // Continue to next selector if this one fails
        }
      }

      // Check for HTML5 form validation states
      try {
        const invalidInputs = await this.page.locator('input:invalid, select:invalid, textarea:invalid').count();
        if (invalidInputs > 0) {
          console.log(`🔍 Found ${invalidInputs} invalid form inputs`);
          return true;
        }
      } catch (e) {
        // Continue
      }

      // Check if submit button is disabled (might indicate validation failure)
      try {
        const submitButton = this.page.getByTestId('reg-submit');
        const isDisabled = await submitButton.isDisabled();
        if (isDisabled) {
          console.log('🔍 Submit button is disabled, likely due to validation errors');
          return true;
        }
      } catch (e) {
        // Continue
      }

      return false;
    } catch (error) {
      console.log('Error checking for validation errors:', error.message);
      return false;
    }
  }

  async getValidationErrors() {
    const errors = [];

    try {
      // More comprehensive error selectors matching hasValidationErrors
      const errorSelectors = [
        // Existing selectors
        this.errorMessage,
        this.formErrorMessage,
        '.text-red-500',
        '.invalid-feedback',
        // Additional Firefox-specific and generic error selectors
        '[class*="error"]',
        '[class*="invalid"]',
        '[class*="danger"]',
        '[data-testid*="error"]',
        '[aria-invalid="true"]',
        '.field-error',
        '.form-error',
        '.input-error',
        '.validation-message',
        '.error-text',
        '.help-block',
        '.invalid-tooltip',
        // Check for specific validation messages
        ':has-text("required")',
        ':has-text("invalid")',
        ':has-text("error")',
        ':has-text("must")',
        ':has-text("cannot")',
        ':has-text("Please")'
      ];

      // Collect error messages from visible elements
      for (const selector of errorSelectors) {
        try {
          const errorElements = await this.page.locator(selector).all();

          for (const element of errorElements) {
            if (await element.isVisible({ timeout: 1000 })) {
              const text = await element.textContent();
              if (text && text.trim() && text.length > 0) {
                // Avoid duplicates
                const errorText = text.trim();
                if (!errors.includes(errorText)) {
                  errors.push(errorText);
                }
              }
            }
          }
        } catch (e) {
          // Continue to next selector if this one fails
        }
      }

      // Get HTML5 validation messages
      try {
        const invalidInputs = await this.page.locator('input:invalid, select:invalid, textarea:invalid').all();
        for (const input of invalidInputs) {
          try {
            const validationMessage = await input.evaluate(el => el.validationMessage);
            if (validationMessage && validationMessage.trim()) {
              const errorText = validationMessage.trim();
              if (!errors.includes(errorText)) {
                errors.push(errorText);
              }
            }
          } catch (e) {
            // Continue
          }
        }
      } catch (e) {
        // Continue
      }

      // If no specific error messages found but we expect validation errors, add generic message
      if (errors.length === 0) {
        const hasInvalidInputs = await this.page.locator('input:invalid, select:invalid, textarea:invalid').count();
        if (hasInvalidInputs > 0) {
          errors.push('Form validation failed - please check required fields');
        }
      }

      console.log(`🔍 Found ${errors.length} validation errors:`, errors);
      return errors;

    } catch (error) {
      console.log('Error getting validation errors:', error.message);
      return errors; // Return whatever we collected so far
    }
  }

  // Method to fill form with mismatched passwords for testing
  async fillRegistrationFormWithMismatchedPasswords(userData, confirmPassword) {
    console.log('Filling form with mismatched passwords...');

    try {
      // Wait for form to be ready
      await this.page.waitForSelector('[data-testid="form-reg"]', { timeout: 15000 });
      await this.page.waitForTimeout(2000);

      // Fill basic info with better error handling
      console.log('Filling first name...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'First Name' }).nth(3).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'First Name' }).nth(3).click();
      await this.page.getByTestId('reg-first-name').fill(userData.firstName);

      console.log('Filling last name...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Last Name' }).nth(3).click();
      await this.page.getByTestId('reg-last-name').fill(userData.lastName);

      console.log('Filling email...');
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Email' }).nth(3).click();
      await this.page.getByTestId('reg-email').fill(userData.email);

      // Fill password with wait
      console.log('Filling password...');
      await this.page.locator('div').filter({ hasText: /^Password$/ }).nth(3).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.locator('div').filter({ hasText: /^Password$/ }).nth(3).click();
      await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(userData.password);

      // Fill different confirm password
      console.log('Filling confirm password...');
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).waitFor({ state: 'visible', timeout: 10000 });
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).click();
      await this.page.getByRole('textbox', { name: 'Confirm Password' }).fill(confirmPassword);

      console.log('✅ Form filled successfully with mismatched passwords');

    } catch (error) {
      console.error('❌ Error filling form with mismatched passwords:', error.message);
      await this.page.screenshot({ path: 'registration-form-mismatch-error.png', fullPage: true });
      throw error;
    }
  }

  // Method to fill only partial form for validation testing
  async fillPartialForm(userData) {
    console.log('Filling partial form for validation testing...');
    
    if (userData.firstName) {
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'First Name' }).nth(3).click();
      await this.page.getByTestId('reg-first-name').fill(userData.firstName);
    }
    
    if (userData.lastName) {
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Last Name' }).nth(3).click();
      await this.page.getByTestId('reg-last-name').fill(userData.lastName);
    }
    
    if (userData.email) {
      await this.page.getByTestId('form-reg').locator('div').filter({ hasText: 'Email' }).nth(3).click();
      await this.page.getByTestId('reg-email').fill(userData.email);
    }
    
    if (userData.password) {
      await this.page.locator('div').filter({ hasText: /^Password$/ }).nth(3).click();
      await this.page.getByRole('textbox', { name: 'Password', exact: true }).fill(userData.password);
    }
  }
}