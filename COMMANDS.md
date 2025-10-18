# Playwright Test Commands Reference

## 🚀 Quick Start Commands

### Run All Tests
```bash
# Run all test suites (runs on all browsers: Chrome, Firefox, Safari)
npx playwright test

# Run all tests with UI mode (recommended for debugging)
npx playwright test --ui

# Run all tests in headed mode (see browser)
npx playwright test --headed
```

## 🌐 Browser Selection Commands

### Choose Specific Browser
```bash
# Run tests only on Chrome/Chromium
npx playwright test --project=chromium

# Run tests only on Firefox
npx playwright test --project=firefox

# Run tests only on Safari/WebKit
npx playwright test --project=webkit

# Run on multiple specific browsers
npx playwright test --project=chromium --project=firefox
```

## 📋 Individual Test Scenario Commands

### 1. **New Customer Account Creation**
```bash
# Run all account creation tests (Chrome only)
npx playwright test tests/specs/account-creation.spec.js --project=chromium

# Run specific account creation test
npx playwright test tests/specs/account-creation.spec.js -g "should create a new customer account successfully" --project=chromium

# Run with headed mode to see the process (Chrome)
npx playwright test tests/specs/account-creation.spec.js --headed --project=chromium

# Run account creation validation tests (Firefox)
npx playwright test tests/specs/account-creation.spec.js -g "validation" --project=firefox
```

### 2. **Initial Profile Setup for New Users**
```bash
# Run all profile setup tests (Chrome only)
npx playwright test tests/specs/profile-setup.spec.js --project=chromium

# Run complete profile setup (contact + address) - Chrome
npx playwright test tests/specs/profile-setup.spec.js -g "should set up initial user profile with contact information and address" --project=chromium

# Run minimal profile setup test - Firefox
npx playwright test tests/specs/profile-setup.spec.js -g "minimal required information" --project=firefox

# Run address validation test - Chrome headed mode
npx playwright test tests/specs/profile-setup.spec.js -g "validate required address fields" --project=chromium --headed
```

### 3. **Existing User Sign-In**
```bash
# Run all login tests (Chrome only)
npx playwright test tests/specs/login.spec.js --project=chromium

# Test valid existing user login - Chrome
npx playwright test tests/specs/login.spec.js -g "should login with valid existing user credentials" --project=chromium

# Test invalid login scenarios - Firefox
npx playwright test tests/specs/login.spec.js -g "invalid credentials" --project=firefox

# Test empty login validation - Chrome headed
npx playwright test tests/specs/login.spec.js -g "empty login" --project=chromium --headed
```

### 4. **Existing User Profile & Address Management**
```bash
# Run all address management tests (Chrome only)
npx playwright test tests/specs/address-management.spec.js --project=chromium

# Test adding new address for existing user - Chrome
npx playwright test tests/specs/address-management.spec.js -g "add new address" --project=chromium

# Test editing existing address - Firefox
npx playwright test tests/specs/address-management.spec.js -g "edit existing address" --project=firefox

# Test profile editing for existing user - Chrome headed
npx playwright test tests/specs/address-management.spec.js -g "edit profile information" --project=chromium --headed

# Test address validation - Chrome
npx playwright test tests/specs/address-management.spec.js -g "validate address fields" --project=chromium
```

## 🎯 Scenario-Based Test Execution

### Complete New User Journey
```bash
# Run new user account creation + initial setup (Chrome only)
npx playwright test tests/specs/account-creation.spec.js tests/specs/profile-setup.spec.js --project=chromium

# Run with headed mode to see full flow (Chrome)
npx playwright test tests/specs/account-creation.spec.js tests/specs/profile-setup.spec.js --headed --project=chromium
```

### Complete Existing User Journey
```bash
# Run existing user login + management (Chrome only)
npx playwright test tests/specs/login.spec.js tests/specs/address-management.spec.js --project=chromium

# Run with UI mode for debugging (Chrome)
npx playwright test tests/specs/login.spec.js tests/specs/address-management.spec.js --ui --project=chromium
```

### All Account-Related Tests
```bash
# Run complete test suite for all scenarios (Chrome only)
npx playwright test tests/specs/ --project=chromium

# Run with parallel execution (Chrome)
npx playwright test tests/specs/ --workers=4 --project=chromium

# Run on all browsers (Chrome, Firefox, Safari)
npx playwright test tests/specs/
```

## 🔧 Debugging Commands

### Debug Specific Test
```bash
# Debug with Playwright Inspector
npx playwright test tests/specs/account-creation.spec.js --debug

# Debug specific test case
npx playwright test -g "should create a new customer account successfully" --debug

# Run in headed mode with slow motion
npx playwright test tests/specs/profile-setup.spec.js --headed --slowMo=2000
```

### Screenshots and Traces
```bash
# Run with trace collection (creates detailed logs)
npx playwright test --trace=on

# Run with screenshots on failure
npx playwright test --screenshot=only-on-failure

# Run with video recording
npx playwright test --video=on
```

## 🗂️ Test Data Management

### Using Different Test Data
```bash
# Tests automatically use data from:
# - tests/data/account-creation-tests.json
# - tests/data/profile-setup-tests.json
# - tests/data/test-data.json

# To modify test data, edit the JSON files directly
```

### Environment Variables
```bash
# Use custom test credentials (optional)
TEST_EMAIL=your-test@email.com TEST_PASSWORD=yourpassword npx playwright test tests/specs/login.spec.js

# Run with custom base URL
BASE_URL=https://your-test-site.com npx playwright test
```

## 📊 Test Reports

### Generate Test Reports
```bash
# Run tests and generate HTML report
npx playwright test --reporter=html

# Open the generated report
npx playwright show-report

# Generate JSON report
npx playwright test --reporter=json

# Generate multiple report formats
npx playwright test --reporter=html,json
```

### View Test Results
```bash
# Show last test run report
npx playwright show-report

# Open test results in browser
npx playwright show-report --port=9000
```

## 🏃‍♂️ Quick Test Scenarios

### Test New Customer Flow (Account + Profile Setup)
```bash
npx playwright test -g "should create a new customer account successfully|should set up initial user profile" --headed
```

### Test Existing Customer Flow (Login + Management)
```bash
npx playwright test -g "should login with valid existing user credentials|edit.*existing user" --headed
```

### Test All Validation Scenarios
```bash
npx playwright test -g "validation|validate" --headed
```

### Test Happy Path Only
```bash
npx playwright test -g "successfully|successful" --headed
```

## 🛠️ Development Commands

### Update Page Objects/Selectors
```bash
# Use Playwright codegen to record new interactions
npx playwright codegen

# Record against your test site
npx playwright codegen https://your-test-site.com
```

### Install/Update Playwright
```bash
# Install Playwright
npm install @playwright/test

# Update Playwright browsers
npx playwright install

# Install specific browser
npx playwright install chromium
```

## 📝 Test Execution Examples

### Morning Test Run (All Scenarios)
```bash
npx playwright test tests/specs/ --reporter=html --headed
```

### Quick Smoke Test
```bash
npx playwright test -g "should create a new customer account successfully|should login with valid existing user credentials"
```

### CI/CD Pipeline Command
```bash
npx playwright test --reporter=json,html --forbid-only
```

---

## 💡 Tips for Effective Testing

1. **Use `--headed` mode** when developing/debugging tests
2. **Use `--ui` mode** for interactive debugging
3. **Use `-g` flag** to run specific test patterns
4. **Check test-results folder** for screenshots and videos after test runs
5. **Modify JSON data files** to test different scenarios
6. **Use environment variables** for sensitive test data

---

*Generated for Playwright Test Suite - Customer Account Management Scenarios*