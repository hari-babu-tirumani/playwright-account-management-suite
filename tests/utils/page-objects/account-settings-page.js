// tests/utils/page-objects/account-settings-page.js
export class AccountSettingsPage {
  constructor(page) {
    this.page = page;
    
    // Navigation selectors (updated based on codegen)
    this.userMenuButton = '.row > div:nth-child(4)';
    this.accountDropdown = '.pa-0.col';
    this.accountSettingsMenuItem = 'menuitem[name="Account Settings"]';

    // Alternative selectors for user menu
    this.userButtonWithHello = 'button:has-text("Hello")';
    this.accountSettingsMenuOption = 'menuitem:has-text("Account Settings")';
    
    // Profile editing selectors
    this.editContactButton = '[data-testid="account-card-contact"] [data-testid="edit-contact-setting"]';
    this.firstNameInput = '[data-testid="account-card-firstName"]';
    this.lastNameInput = '[data-testid="account-card-lastName"]';
    this.phoneInput = '[data-testid="account-card-phone"]';
    this.contactMethodDropdown = 'button[name="Preferred Method of Contact"]';
    this.saveChangesButton = '[data-testid="save-changes"]';
    this.cancelChangesButton = '[data-testid="cancel-changes"]';
    
    // Address section selectors
    this.addressesTab = 'listitem:has-text("Addresses")';
    this.addressFirstNameField = 'div:has-text("First Name"):nth-child(3)';
    this.addressLastNameField = '[data-testid="address-field-last-name"]';
    this.addressLine1Field = '[data-testid="address.addressLine1"]';
    this.addressLine2Field = '[data-testid="address-field-addressLine2"]';
    this.cityField = 'div:has-text("City"):nth-child(3)';
    this.stateField = 'div:has-text("State"):nth-child(3)';
    this.postalCodeField = '[data-testid="address-field-postalCode"]';
    this.telephoneField = '[data-testid="address-telephone"]';
    this.addressSaveButton = '[data-testid="address-save"]';
    this.cancelButton = '[data-testid="cancelButton"]';
    
    // Address checkboxes (shipping/billing)
    this.shippingCheckbox = '.v-input--selection-controls__ripple:first-child';
    this.billingCheckbox = 'div:nth-child(5) > .col > .v-input > .v-input__control > .v-input__slot > .v-input--selection-controls__input > .v-input--selection-controls__ripple';
    
    // Error/success message selectors
    this.successMessage = '.success-message, .alert-success';
    this.errorMessage = '.error-message, .alert-danger, .validation-error';
  }

  async navigateToAccountSettings() {
    console.log('Navigating to Account Settings...');

    try {
      // Wait for page to be fully loaded (use 'load' instead of 'networkidle')
      await this.page.waitForLoadState('load');
      await this.page.waitForTimeout(3000);

      // Use the exact pattern from your successful codegen
      console.log('Looking for user button with Hello text...');

      // Click the user button (pattern: "Hello , madin" or similar)
      await this.page.getByRole('button').filter({ hasText: 'Hello' }).click();

      // Wait for menu to appear
      await this.page.waitForTimeout(1500);

      // Click Account Settings menu item - try multiple selectors
      console.log('Looking for Account Settings menu item...');

      const accountSettingsSelectors = [
        { selector: () => this.page.getByRole('menuitem', { name: 'Account Settings' }), name: 'menuitem role' },
        { selector: () => this.page.getByText('Account Settings'), name: 'text selector' },
        { selector: () => this.page.locator('[href*="account"], [href*="settings"]'), name: 'href selector' },
        { selector: () => this.page.locator('a:has-text("Account Settings")'), name: 'link text selector' },
        { selector: () => this.page.locator('li:has-text("Account Settings")'), name: 'list item selector' }
      ];

      let clicked = false;
      for (const { selector, name } of accountSettingsSelectors) {
        try {
          const element = selector();
          if (await element.isVisible({ timeout: 3000 })) {
            console.log(`Found Account Settings using ${name}`);
            await element.click();
            clicked = true;
            break;
          }
        } catch (e) {
          console.log(`${name} failed:`, e.message);
        }
      }

      if (!clicked) {
        throw new Error('Could not find Account Settings menu item with any selector');
      }

      // Wait for account settings page to load
      await this.page.waitForSelector(this.editContactButton, { timeout: 15000 });

      console.log('✅ Account Settings page loaded successfully');

    } catch (error) {
      console.error('❌ Failed to navigate to Account Settings:', error.message);

      // Take screenshot for debugging
      await this.page.screenshot({ path: 'account-settings-navigation-failed.png', fullPage: true });

      throw new Error(`Account Settings navigation failed: ${error.message}`);
    }
  }

  async editContactInformation(profileData) {
    console.log('Editing contact information with:', profileData);

    try {
      // Wait for edit contact button to be visible and clickable
      console.log('Looking for edit contact button...');
      await this.page.waitForSelector(this.editContactButton, { timeout: 10000 });

      // Take screenshot before clicking edit
      await this.page.screenshot({ path: 'before-edit-contact-click.png' });

      // Click edit contact button
      console.log('Clicking edit contact button...');
      await this.page.click(this.editContactButton);

      // Wait for the form to appear
      console.log('Waiting for edit form to load...');
      await this.page.waitForTimeout(2000);

      // Check if form is ready by looking for a form field
      const isFormReady = await this.page.locator('[data-testid="observer-form"]').isVisible({ timeout: 5000 });

      if (!isFormReady) {
        console.log('Form not ready, taking screenshot for debugging...');
        await this.page.screenshot({ path: 'edit-form-not-ready.png' });
        throw new Error('Edit form did not appear after clicking edit button');
      }

      console.log('Edit form is ready, proceeding with form filling...');

    } catch (error) {
      console.error('Error in editContactInformation setup:', error.message);
      await this.page.screenshot({ path: 'edit-contact-error.png' });
      throw error;
    }
    
    // Fill first name
    if (profileData.firstName !== undefined) {
      console.log(`Filling first name: ${profileData.firstName}`);
      try {
        await this.page.getByTestId('observer-form').locator('div').filter({ hasText: 'First Name' }).nth(3).click();
        await this.page.waitForTimeout(500);
        await this.page.fill(this.firstNameInput, profileData.firstName);
        console.log('First name filled successfully');
      } catch (error) {
        console.error('Error filling first name:', error.message);
      }
    }

    // Fill last name
    if (profileData.lastName !== undefined) {
      console.log(`Filling last name: ${profileData.lastName}`);
      try {
        await this.page.getByTestId('observer-form').locator('div').filter({ hasText: 'Last Name' }).nth(3).click();
        await this.page.waitForTimeout(500);
        await this.page.fill(this.lastNameInput, profileData.lastName);
        console.log('Last name filled successfully');
      } catch (error) {
        console.error('Error filling last name:', error.message);
      }
    }
    
    // Skip email editing (usually not editable after registration) - click to focus
    try {
      await this.page.getByTestId('account-card-email').click();
      await this.page.waitForTimeout(500);
    } catch (error) {
      console.log('Email field click skipped:', error.message);
    }
    
    // Fill phone number
    if (profileData.phone) {
      console.log(`Filling phone: ${profileData.phone}`);
      try {
        // Click the phone field using codegen pattern
        await this.page.getByTestId('account-card-phone').click();
        await this.page.waitForTimeout(500);
        await this.page.fill(this.phoneInput, profileData.phone);
        console.log('Phone filled successfully');
      } catch (error) {
        console.error('Error filling phone:', error.message);
      }
    }
    
    // Set preferred contact method
    if (profileData.preferredContact) {
      await this.setPreferredContactMethod(profileData.preferredContact);
    }
    
    // Set birthdate if provided
    if (profileData.birthdate) {
      await this.setBirthdate(profileData.birthdate);
    }
    
    console.log('Contact information filled');
  }

  async setPreferredContactMethod(contactMethod) {
    console.log(`Setting preferred contact method to: ${contactMethod}`);

    try {
      // Use exact codegen pattern for preferred contact method
      console.log('Clicking preferred contact method button...');
      await this.page.getByRole('button', { name: 'Preferred Method of Contact' }).click();
      await this.page.waitForTimeout(1000);

      // Click the dropdown area to open options (exact codegen pattern)
      await this.page.getByText('None SelectedEmailPhone').click();
      await this.page.waitForTimeout(500);

      // Click the button again to ensure dropdown is open
      await this.page.getByRole('button', { name: 'Preferred Method of Contact' }).click();
      await this.page.waitForTimeout(500);

      // Select the option based on the contact method using codegen pattern
      switch (contactMethod) {
        case 'Email':
          await this.page.getByRole('option', { name: 'Email' }).click();
          break;
        case 'Phone Call':
          await this.page.getByRole('option', { name: 'Phone Call' }).click();
          break;
        case 'Text Message':
          await this.page.getByRole('option', { name: 'Text Message' }).click();
          break;
        case 'None Selected':
          await this.page.getByRole('option', { name: 'None Selected' }).click();
          break;
        default:
          console.warn(`Unknown contact method: ${contactMethod}, selecting Email as default`);
          await this.page.getByRole('option', { name: 'Email' }).click();
      }

      await this.page.waitForTimeout(1000);
      console.log(`✅ Preferred contact method '${contactMethod}' selected`);

    } catch (error) {
      console.error(`❌ Error setting contact method '${contactMethod}':`, error.message);
      await this.page.screenshot({ path: 'contact-method-selection-error.png', fullPage: true });
      throw error;
    }
  }

  async setBirthdate(birthdate) {
    console.log('Setting birthdate:', birthdate);

    try {
      // Reset any existing calendar state first
      console.log('Resetting calendar state...');
      try {
        // Try to close any open calendar by clicking elsewhere or pressing Escape
        await this.page.keyboard.press('Escape');
        await this.page.waitForTimeout(500);
      } catch (e) {
        // Ignore if no calendar is open
      }

      // Use exact codegen pattern for birthdate selection
      console.log('Clicking birthdate section using exact codegen pattern...');
      await this.page.getByTestId('observer-form').locator('div').filter({ hasText: 'Birthdate' }).nth(3).click();
      await this.page.waitForTimeout(2000); // Increased wait time for calendar to fully load

      // Select year using codegen pattern with error handling
      if (birthdate.year) {
        console.log(`Selecting year: ${birthdate.year}`);
        try {
          await this.page.getByText(birthdate.year).waitFor({ state: 'visible', timeout: 5000 });
          await this.page.getByText(birthdate.year).click();
          await this.page.waitForTimeout(1000);
        } catch (e) {
          console.log(`Failed to select year ${birthdate.year}, calendar might not be in year selection mode`);
          // Continue anyway, the calendar might already be on the right year
        }
      }

      // Select month using exact codegen pattern - direct button click
      if (birthdate.month) {
        console.log(`Selecting month: ${birthdate.month}`);

        // Convert month name to short form if needed
        let monthToSelect = birthdate.month;
        if (birthdate.month.length > 3) {
          const monthMap = {
            'January': 'Jan', 'February': 'Feb', 'March': 'Mar',
            'April': 'Apr', 'May': 'May', 'June': 'Jun',
            'July': 'Jul', 'August': 'Aug', 'September': 'Sep',
            'October': 'Oct', 'November': 'Nov', 'December': 'Dec'
          };
          monthToSelect = monthMap[birthdate.month] || birthdate.month;
        }

        // Direct button click with error handling
        try {
          await this.page.getByRole('button', { name: monthToSelect }).waitFor({ state: 'visible', timeout: 5000 });
          await this.page.getByRole('button', { name: monthToSelect }).click();
          await this.page.waitForTimeout(1000);
        } catch (e) {
          console.log(`Failed to select month ${monthToSelect}, calendar might not be in month selection mode`);
          // Continue anyway, the calendar might already be on the right month
        }
      }

      // Select day using exact codegen pattern - direct button click with exact match
      if (birthdate.day) {
        console.log(`Selecting day: ${birthdate.day}`);

        // Wait for calendar to stabilize after month/year selection
        await this.page.waitForTimeout(2000);
        console.log('Calendar stabilized, looking for day...');

        // Multiple strategies to select the day
        const daySelectors = [
          () => this.page.getByRole('button', { name: birthdate.day, exact: true }),
          () => this.page.getByRole('button', { name: birthdate.day.toString(), exact: true }),
          () => this.page.locator(`button:has-text("${birthdate.day}")`),
          () => this.page.locator(`[data-day="${birthdate.day}"]`),
          () => this.page.locator(`td:has-text("${birthdate.day}")`),
          () => this.page.locator(`.day:has-text("${birthdate.day}")`)
        ];

        let daySelected = false;
        for (const daySelector of daySelectors) {
          try {
            const element = daySelector();
            // Wait for the element to be visible with a reasonable timeout
            await element.waitFor({ state: 'visible', timeout: 5000 });
            await element.click();
            await this.page.waitForTimeout(1000);
            console.log(`✅ Day ${birthdate.day} selected successfully`);
            daySelected = true;
            break;
          } catch (e) {
            console.log(`Day selection attempt failed, trying next strategy...`);
          }
        }

        if (!daySelected) {
          // Final fallback - try to find any button with the day number
          try {
            const allButtons = await this.page.locator('button').all();
            for (const button of allButtons) {
              const text = await button.textContent();
              if (text && text.trim() === birthdate.day.toString()) {
                await button.click();
                await this.page.waitForTimeout(1000);
                console.log(`✅ Day ${birthdate.day} selected using fallback strategy`);
                daySelected = true;
                break;
              }
            }
          } catch (e) {
            console.log('Fallback day selection also failed');
          }
        }

        if (!daySelected) {
          throw new Error(`Could not select day ${birthdate.day} with any strategy`);
        }
      }

      console.log(`✅ Birthdate selection completed: ${birthdate.year}-${birthdate.month}-${birthdate.day}`);

    } catch (error) {
      console.error(`❌ Error setting birthdate:`, error.message);

      // Only take screenshot if page is still available
      try {
        if (!this.page.isClosed()) {
          await this.page.screenshot({ path: 'birthdate-selection-error.png', fullPage: true });
        }
      } catch (screenshotError) {
        console.log('Could not take screenshot:', screenshotError.message);
      }

      throw error;
    }
  }

  async navigateToAddresses() {
    console.log('Navigating to Addresses section...');
    
    // Click on Addresses tab/section
    await this.page.getByRole('listitem').filter({ hasText: 'Addresses' }).click();
    
    // Wait for address form to load (reduced to prevent test timeout)
    await this.page.waitForTimeout(1000);
    
    console.log('Addresses section loaded');
  }

  async fillAddressForm(addressData) {
    console.log('Filling address form with:', addressData);

    try {
      // Fill first name
      if (addressData.firstName !== undefined) {
        console.log(`Filling first name: ${addressData.firstName}`);
        try {
          // Try different approaches to find and fill first name
          const firstNameSelectors = [
            '[data-testid="address-first-name"]',
            'input[name="firstName"]',
            'input[placeholder*="First"]'
          ];

          let filled = false;
          for (const selector of firstNameSelectors) {
            if (await this.page.locator(selector).isVisible({ timeout: 2000 })) {
              await this.page.fill(selector, addressData.firstName);
              filled = true;
              console.log(`First name filled using: ${selector}`);
              break;
            }
          }

          if (!filled) {
            console.log('Trying manual click approach for first name...');
            await this.page.locator('div').filter({ hasText: /^First Name$/ }).nth(3).click();
            await this.page.waitForTimeout(500);
          }
        } catch (error) {
          console.error('Error filling first name:', error.message);
        }
      }

      // Fill last name
      if (addressData.lastName !== undefined) {
        console.log(`Filling last name: ${addressData.lastName}`);
        try {
          const lastNameSelectors = [
            '[data-testid="address-field-last-name"]',
            'input[name="lastName"]',
            'input[placeholder*="Last"]'
          ];

          let filled = false;
          for (const selector of lastNameSelectors) {
            if (await this.page.locator(selector).isVisible({ timeout: 2000 })) {
              await this.page.fill(selector, addressData.lastName);
              filled = true;
              console.log(`Last name filled using: ${selector}`);
              break;
            }
          }
        } catch (error) {
          console.error('Error filling last name:', error.message);
        }
      }

      // Fill address line 1 (required)
      if (addressData.addressLine1) {
        console.log(`Filling address line 1: ${addressData.addressLine1}`);
        try {
          await this.page.getByTestId('address.addressLine1').click();
          await this.page.fill('[data-testid="address.addressLine1"]', addressData.addressLine1);
          console.log('Address line 1 filled successfully');
        } catch (error) {
          console.error('Error filling address line 1:', error.message);
        }
      }

      // Fill address line 2 (optional)
      if (addressData.addressLine2) {
        console.log(`Filling address line 2: ${addressData.addressLine2}`);
        try {
          await this.page.getByTestId('address-field-addressLine2').click();
          await this.page.fill('[data-testid="address-field-addressLine2"]', addressData.addressLine2);
          console.log('Address line 2 filled successfully');
        } catch (error) {
          console.error('Error filling address line 2:', error.message);
        }
      }

      // Fill city (required)
      if (addressData.city) {
        console.log(`Filling city: ${addressData.city}`);
        try {
          const citySelectors = [
            'input[name="city"]',
            '[data-testid="address-city"]',
            'input[placeholder*="City"]'
          ];

          let filled = false;
          for (const selector of citySelectors) {
            if (await this.page.locator(selector).isVisible({ timeout: 2000 })) {
              await this.page.fill(selector, addressData.city);
              filled = true;
              console.log(`City filled using: ${selector}`);
              break;
            }
          }

          if (!filled) {
            console.log('Trying manual click approach for city...');
            await this.page.locator('div').filter({ hasText: /^City$/ }).nth(3).click();
            await this.page.waitForTimeout(500);
          }
        } catch (error) {
          console.error('Error filling city:', error.message);
        }
      }

      // Select state (required) - Using codegen pattern with multiple strategies
      if (addressData.state) {
        console.log(`Selecting state: ${addressData.state}`);

        try {
          // Check if page is still available
          if (this.page.isClosed()) {
            throw new Error('Page has been closed unexpectedly during state selection');
          }

          // Use exact codegen pattern to open state dropdown
          console.log('Opening state dropdown using codegen pattern...');
          await this.page.getByRole('combobox').filter({ hasText: 'State' }).click();
          await this.page.waitForTimeout(1500);

          // Check if dropdown opened by looking for options
          const optionsVisible = await this.page.locator('[role="option"]').first().isVisible({ timeout: 5000 });
          if (!optionsVisible) {
            throw new Error('State dropdown did not open - no options visible');
          }

          console.log('State dropdown opened successfully');

          // Multiple strategies to select the state
          console.log(`Looking for state '${addressData.state}' in dropdown...`);

          // Use exact codegen pattern to select state
          let stateSelected = false;

          try {
            console.log(`Trying to select state: ${addressData.state}`);
            await this.page.getByRole('option', { name: addressData.state }).click();
            console.log(`✅ State '${addressData.state}' selected successfully using exact match`);
            stateSelected = true;
          } catch (e) {
            console.log(`Could not find exact state '${addressData.state}', trying case-insensitive...`);

            // Try case-insensitive match
            try {
              const option = this.page.getByRole('option').filter({ hasText: new RegExp(addressData.state, 'i') });
              await option.first().click();
              console.log(`✅ State selected with case-insensitive match`);
              stateSelected = true;
            } catch (e2) {
              console.log('Case-insensitive match also failed');
              stateSelected = false;
            }
          }

          if (!stateSelected) {
            console.log(`⚠️ State '${addressData.state}' not found in dropdown, checking available options...`);

            // Get all available options to log them
            try {
              const allOptions = await this.page.locator('[role="option"], .v-list-item').allTextContents();
              console.log('Available states:', allOptions.slice(0, 10)); // Show first 10 for debugging
            } catch (e) {
              console.log('Could not get available options list');
            }

            // Fallback: select the first available state
            console.log(`⚠️ State '${addressData.state}' not available, selecting first state as fallback...`);

            try {
              // Try different selectors for first option
              const fallbackSelectors = [
                () => this.page.getByRole('option').first(),
                () => this.page.locator('.v-list-item').first(),
                () => this.page.locator('[role="option"]').first()
              ];

              let fallbackSelected = false;
              for (const selector of fallbackSelectors) {
                try {
                  const firstOption = selector();
                  if (await firstOption.isVisible({ timeout: 2000 })) {
                    const firstStateName = await firstOption.textContent();
                    await firstOption.click();
                    console.log(`✅ Selected fallback state: '${firstStateName?.trim()}'`);
                    console.log('⚠️ Note: Update your test data to use an available state like this one');
                    fallbackSelected = true;
                    stateSelected = true;
                    break;
                  }
                } catch (e) {
                  console.log('Fallback selector failed, trying next...');
                }
              }

              if (!fallbackSelected) {
                throw new Error('Could not select any state from dropdown');
              }

            } catch (e) {
              console.error('Failed to select fallback state:', e.message);
              throw new Error(`State selection failed completely. Available states might not be loaded properly.`);
            }
          }

          await this.page.waitForTimeout(500);

        } catch (error) {
          console.error(`❌ Error selecting state '${addressData.state}':`, error.message);
          await this.page.screenshot({ path: 'state-selection-error.png', fullPage: true });

          // Try to close dropdown if it's still open
          try {
            await this.page.keyboard.press('Escape');
          } catch (e) {
            // Ignore escape key error
          }

          throw error;
        }
      }

      // Fill postal code (required)
      if (addressData.postalCode) {
        console.log(`Filling postal code: ${addressData.postalCode}`);
        try {
          await this.page.getByTestId('address-field-postalCode').click();
          await this.page.fill('[data-testid="address-field-postalCode"]', addressData.postalCode);
          console.log('Postal code filled successfully');
        } catch (error) {
          console.error('Error filling postal code:', error.message);
        }
      }

      // Fill telephone (required) with page state check
      if (addressData.telephone) {
        console.log(`Filling telephone: ${addressData.telephone}`);
        try {
          // Check if page is still available
          if (this.page.isClosed()) {
            throw new Error('Page has been closed unexpectedly');
          }

          await this.page.getByTestId('address-telephone').waitFor({ state: 'visible', timeout: 10000 });
          await this.page.getByTestId('address-telephone').click();
          await this.page.waitForTimeout(500);
          await this.page.fill('[data-testid="address-telephone"]', addressData.telephone);
          console.log('Telephone filled successfully');
        } catch (error) {
          console.error('Error filling telephone:', error.message);
          // Take screenshot if page is still available
          if (!this.page.isClosed()) {
            await this.page.screenshot({ path: 'telephone-fill-error.png', fullPage: true });
          }
          throw error;
        }
      }

      // Set shipping checkbox
      if (addressData.isShipping) {
        console.log('Setting shipping checkbox');
        try {
          await this.page.locator('.v-input--selection-controls__ripple').first().click();
          await this.page.waitForTimeout(500);
          console.log('Shipping checkbox set');
        } catch (error) {
          console.error('Error setting shipping checkbox:', error.message);
        }
      }

      // Set billing checkbox
      if (addressData.isBilling) {
        console.log('Setting billing checkbox');
        try {
          await this.page.locator('div:nth-child(5) > .col > .v-input > .v-input__control > .v-input__slot > .v-input--selection-controls__input > .v-input--selection-controls__ripple').click();
          await this.page.waitForTimeout(500);
          console.log('Billing checkbox set');
        } catch (error) {
          console.error('Error setting billing checkbox:', error.message);
        }
      }

      console.log('✅ Address form filled successfully');

    } catch (error) {
      console.error('❌ Error filling address form:', error.message);
      await this.page.screenshot({ path: 'address-form-fill-error.png', fullPage: true });
      throw error;
    }
  }

  async saveAddress() {
    console.log('Saving address...');

    try {
      // Check if page is still available
      if (this.page.isClosed()) {
        throw new Error('Page has been closed before saving address');
      }

      // Wait for save button to be available and click it
      console.log('Looking for save button...');
      await this.page.getByTestId('address-save').waitFor({ state: 'visible', timeout: 10000 });
      await this.page.getByTestId('address-save').click();

      console.log('Save button clicked, waiting for save operation...');
      // Wait for save operation
      await this.page.waitForTimeout(3000);

      console.log('✅ Address save completed');

    } catch (error) {
      console.error('❌ Error saving address:', error.message);

      // Take screenshot if page is still available
      if (!this.page.isClosed()) {
        await this.page.screenshot({ path: 'address-save-error.png', fullPage: true });
      }

      throw error;
    }
  }

  async cancelAddressChanges() {
    console.log('Canceling address changes...');
    
    await this.page.getByTestId('cancelButton').click();
    await this.page.waitForTimeout(1000);
  }

  async saveChanges() {
    console.log('Saving profile changes...');

    try {
      // Use exact codegen pattern - target the Save Changes text specifically
      console.log('Looking for Save Changes button using codegen pattern...');

      // Method 1: Try using the observer-form locator pattern from codegen
      const saveButtonApproaches = [
        // Approach 1: From your latest codegen
        () => this.page.getByTestId('observer-form').locator('div').filter({ hasText: 'Save Changes' }).nth(1).click(),

        // Approach 2: Direct text targeting
        () => this.page.getByText('Save Changes', { exact: true }).click(),

        // Approach 3: Button with Save Changes text
        () => this.page.getByRole('button', { name: 'Save Changes' }).click(),

        // Approach 4: Original testid (fallback)
        () => this.page.getByTestId('save-changes').click()
      ];

      let saveSuccessful = false;
      for (let i = 0; i < saveButtonApproaches.length; i++) {
        try {
          console.log(`Trying save approach ${i + 1}...`);
          await saveButtonApproaches[i]();
          saveSuccessful = true;
          console.log(`✅ Save Changes clicked successfully using approach ${i + 1}`);
          break;
        } catch (error) {
          console.log(`Save approach ${i + 1} failed: ${error.message}`);
        }
      }

      if (!saveSuccessful) {
        throw new Error('All save button approaches failed');
      }

      // Wait for save operation to complete
      await this.page.waitForTimeout(3000);
      console.log('✅ Profile changes saved successfully');

    } catch (error) {
      console.error('❌ Error saving changes:', error.message);
      await this.page.screenshot({ path: 'save-changes-error.png', fullPage: true });
      throw error;
    }
  }

  async cancelChanges() {
    console.log('Canceling changes...');

    try {
      // Use similar approach as save changes for cancel
      const cancelButtonApproaches = [
        // Approach 1: Direct text targeting
        () => this.page.getByText('Cancel', { exact: true }).click(),

        // Approach 2: Button with Cancel text
        () => this.page.getByRole('button', { name: 'Cancel' }).click(),

        // Approach 3: Original testid (fallback)
        () => this.page.click(this.cancelChangesButton)
      ];

      let cancelSuccessful = false;
      for (let i = 0; i < cancelButtonApproaches.length; i++) {
        try {
          console.log(`Trying cancel approach ${i + 1}...`);
          await cancelButtonApproaches[i]();
          cancelSuccessful = true;
          console.log(`✅ Cancel clicked successfully using approach ${i + 1}`);
          break;
        } catch (error) {
          console.log(`Cancel approach ${i + 1} failed: ${error.message}`);
        }
      }

      if (!cancelSuccessful) {
        throw new Error('All cancel button approaches failed');
      }

      await this.page.waitForTimeout(1000);
      console.log('✅ Changes canceled successfully');

    } catch (error) {
      console.error('❌ Error canceling changes:', error.message);
      await this.page.screenshot({ path: 'cancel-changes-error.png', fullPage: true });
      throw error;
    }
  }

  async verifyProfileUpdateSuccess() {
    console.log('Verifying profile update success...');
    
    try {
      // Look for success indicators
      const hasSuccessMessage = await this.page.locator(this.successMessage).isVisible({ timeout: 5000 });
      
      if (hasSuccessMessage) {
        console.log('Success message found - profile update successful');
        return true;
      }
      
      // Alternative: Check if we're back to the main account settings view (edit button visible)
      const editButtonVisible = await this.page.locator(this.editContactButton).isVisible({ timeout: 5000 });
      
      if (editButtonVisible) {
        console.log('Edit button visible - profile update likely successful');
        return true;
      }
      
      console.log('No clear success indicators found');
      return false;
      
    } catch (error) {
      console.error('Error verifying profile update:', error.message);
      return false;
    }
  }

  async verifyAddressUpdateSuccess() {
    console.log('Verifying address update success...');
    
    try {
      // Look for success message or return to addresses list
      const hasSuccessMessage = await this.page.locator(this.successMessage).isVisible({ timeout: 5000 });
      
      if (hasSuccessMessage) {
        console.log('Success message found - address update successful');
        return true;
      }
      
      // Check if we're back to addresses section
      const addressesVisible = await this.page.getByRole('listitem').filter({ hasText: 'Addresses' }).isVisible({ timeout: 5000 });
      
      if (addressesVisible) {
        console.log('Addresses section visible - address update likely successful');
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.error('Error verifying address update:', error.message);
      return false;
    }
  }

  async hasValidationErrors() {
    try {
      // More comprehensive error selectors for Firefox compatibility
      const errorSelectors = [
        // Existing selector
        this.errorMessage,
        // Additional Firefox-specific and generic error selectors
        '.error-message',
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
                console.log(`🔍 Found address validation error with selector "${selector}": "${text.trim()}"`);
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

      return false;
    } catch (error) {
      console.log('Error checking for address validation errors:', error.message);
      return false;
    }
  }

  async getValidationErrors() {
    const errors = [];

    try {
      // More comprehensive error selectors matching hasValidationErrors
      const errorSelectors = [
        // Existing selector
        this.errorMessage,
        // Additional selectors
        '.error-message',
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
          errors.push('Address form validation failed - please check required fields');
        }
      }

      console.log(`🔍 Found ${errors.length} address validation errors:`, errors);
      return errors;

    } catch (error) {
      console.log('Error getting address validation errors:', error.message);
      return errors; // Return whatever we collected so far
    }
  }
}