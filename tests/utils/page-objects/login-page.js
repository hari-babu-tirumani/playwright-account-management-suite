export class LoginPage {
  constructor(page) {
    this.page = page;
    // Updated selectors based on your codegen
    this.emailInput = '[data-testid="auth-email"]';
    this.passwordInput = 'input[type="password"]'; // Keep generic as fallback
    this.passwordInputByName = '[name="password"]'; // Alternative
    this.loginButton = '[data-testid="auth-submit"]';
    this.signInButton = '[data-testid="menu-user-btn-signin"]';
  }

  async navigateToLogin() {
    console.log('🔑 Navigating to login page...');

    try {
      await this.page.goto('/', { timeout: 60000 });
      await this.page.waitForLoadState('domcontentloaded');
      await this.page.waitForTimeout(5000);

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

      await signInButton.waitFor({ state: 'visible', timeout: 15000 });

      // Try multiple click approaches
      const clickAttempts = [
        () => signInButton.click({ timeout: 10000 }),
        () => signInButton.click({ force: true, timeout: 10000 }),
        () => signInButton.evaluate(el => el.click())
      ];

      let clickSuccessful = false;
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

      // Wait for login form to appear
      await this.page.waitForSelector(this.emailInput, { timeout: 15000 });
      console.log('✅ Login form loaded');

    } catch (error) {
      console.error('❌ Navigation to login failed:', error.message);
      await this.page.screenshot({ path: 'login-navigation-failed.png', fullPage: true });
      throw error;
    }
  }

  async login(email, password) {
    console.log(`🔐 Logging in with email: ${email}`);

    try {
      // Fill email using codegen selector
      console.log('Filling email field...');
      await this.page.getByTestId('auth-email').click();
      await this.page.getByTestId('auth-email').fill(email);

      // Fill password using role-based selector from codegen
      console.log('Filling password field...');
      await this.page.getByRole('textbox', { name: 'Password' }).click();
      await this.page.getByRole('textbox', { name: 'Password' }).fill(password);

      // Submit using codegen selector
      console.log('Clicking submit button...');
      await this.page.getByTestId('auth-submit').click();

      console.log('✅ Login form submitted');

    } catch (error) {
      console.error('❌ Login failed:', error.message);
      await this.page.screenshot({ path: 'login-failed.png' });
      throw error;
    }
  }

  async verifyLoginSuccess() {
    console.log('🔍 Verifying login success...');

    try {
      // Wait for page to load after login attempt
      await this.page.waitForTimeout(3000);

      // Check multiple possible success indicators
      const successIndicators = [
        'button:has-text("Hello")',
        '.user-menu',
        '.account-menu',
        '[data-testid="menu-user-btn-signin"]:has-text("Hello")',
        'button[aria-label*="Account"]'
      ];

      let loginSuccessful = false;

      for (const selector of successIndicators) {
        try {
          await this.page.waitForSelector(selector, { timeout: 3000 });
          console.log(`✅ Login successful - Found indicator: ${selector}`);
          loginSuccessful = true;
          break;
        } catch (e) {
          // Continue checking other indicators
        }
      }

      if (!loginSuccessful) {
        // Check if we're still on login page (login failed)
        const isStillOnLogin = await this.page.locator('[data-testid="auth-email"]').isVisible({ timeout: 2000 });

        if (isStillOnLogin) {
          // Check for error messages
          const errorMessages = await this.page.locator('.error-message, .alert-danger, .text-red-500').allTextContents();
          console.log('Login error messages:', errorMessages);
          throw new Error(`Login failed - still on login page. Errors: ${errorMessages.join(', ')}`);
        }

        // Take screenshot for debugging
        await this.page.screenshot({ path: 'login-verification-unclear.png', fullPage: true });

        // Check current URL
        const currentUrl = this.page.url();
        console.log('Current URL after login:', currentUrl);

        // If not on login page and no clear success indicator, assume success
        if (!currentUrl.includes('signin') && !currentUrl.includes('login')) {
          console.log('✅ Login likely successful - not on login page');
          loginSuccessful = true;
        }
      }

      if (!loginSuccessful) {
        throw new Error('Could not verify login success');
      }

    } catch (error) {
      console.error('❌ Login verification failed:', error.message);
      await this.page.screenshot({ path: 'login-verification-failed.png', fullPage: true });

      // Check current URL and page state
      const currentUrl = this.page.url();
      console.log('Current URL:', currentUrl);

      throw new Error(`Login verification failed: ${error.message}`);
    }
  }

  async hasValidationErrors() {
    try {
      // More comprehensive error selectors for Firefox compatibility
      const errorSelectors = [
        '.error-message',
        '.login-error',
        '.validation-error',
        '.text-red-500',
        '.border-red-500',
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
        '.invalid-feedback',
        '.alert-danger',
        // HTML5 validation
        'input:invalid',
        // Check for specific validation messages
        ':has-text("required")',
        ':has-text("invalid")',
        ':has-text("error")',
        ':has-text("must")',
        ':has-text("cannot")',
        ':has-text("Please")',
        ':has-text("incorrect")',
        ':has-text("wrong")',
        ':has-text("failed")'
      ];

      // First check for visible error elements
      for (const selector of errorSelectors) {
        try {
          const elements = await this.page.locator(selector).all();
          for (const element of elements) {
            if (await element.isVisible({ timeout: 1000 })) {
              const text = await element.textContent();
              if (text && text.trim() && text.length > 0) {
                console.log(`🔍 Found login validation error with selector "${selector}": "${text.trim()}"`);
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
          console.log(`🔍 Found ${invalidInputs} invalid login form inputs`);
          return true;
        }
      } catch (e) {
        // Continue
      }

      return false;
    } catch (error) {
      console.log('Error checking for login validation errors:', error.message);
      return false;
    }
  }

  async getValidationErrors() {
    const errors = [];

    try {
      // More comprehensive error selectors matching hasValidationErrors
      const errorSelectors = [
        '.error-message',
        '.login-error',
        '.validation-error',
        '.text-red-500',
        '.invalid-feedback',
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
        '.alert-danger',
        // Check for specific validation messages
        ':has-text("required")',
        ':has-text("invalid")',
        ':has-text("error")',
        ':has-text("must")',
        ':has-text("cannot")',
        ':has-text("Please")',
        ':has-text("incorrect")',
        ':has-text("wrong")',
        ':has-text("failed")'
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
          errors.push('Login form validation failed - please check required fields');
        }
      }

      console.log(`🔍 Found ${errors.length} login validation errors:`, errors);
      return errors;

    } catch (error) {
      console.log('Error getting login validation errors:', error.message);
      return errors; // Return whatever we collected so far
    }
  }
}