# Stampin' Up! Customer Account Management - Playwright Test Suite

## 📋 Test Coverage

This test suite covers complete customer account management scenarios:

1. **New Customer Account Creation** - Registration and validation
2. **Initial Profile Setup** - Contact information and address setup for new users
3. **Existing User Sign-In** - Authentication with stored credentials
4. **Profile & Address Management** - Editing account details for existing users

## 🚀 Quick Start

### Prerequisites
- Node.js (version 14 or higher)
- Git (optional)

### 1. Project Setup

```bash
# Navigate to your project directory
cd C:\Users\sanav\work\playwright

# Install Playwright and dependencies
npm install -D @playwright/test dotenv
npx playwright install
```

### 2. Environment Configuration

The project includes a `.env` file with basic configuration:

```bash
# .env file (already configured)
BASE_URL=https://www.stampinup.com
HEADLESS=false
TIMEOUT=30000
```

**Note:** Test credentials are now automatically managed by the Credential Manager system.

### 3. Verify Installation

```bash
# Run a quick test to verify setup
npx playwright test tests/specs/account-creation.spec.js -g "should create a new customer account successfully" --project=chromium --headed
```

## 📁 Project Structure

```
playwright/
├── tests/
│   ├── specs/                          # Test files
│   │   ├── account-creation.spec.js    # New account creation tests
│   │   ├── profile-setup.spec.js       # Initial profile setup tests
│   │   ├── login.spec.js               # User authentication tests
│   │   └── address-management.spec.js  # Profile/address editing tests
│   ├── utils/
│   │   ├── page-objects/               # Page object classes
│   │   │   ├── registration-page.js    # Account creation page
│   │   │   ├── login-page.js           # Login page
│   │   │   └── account-settings-page.js # Account settings page
│   │   ├── test-helpers.js             # Helper functions
│   │   └── credential-manager.js       # Automatic credential storage
│   └── data/                           # Test data files
│       ├── account-creation-tests.json # Account creation test data
│       ├── profile-setup-tests.json    # Profile setup test data
│       ├── test-data.json              # General test data
│       └── created-accounts.json       # Stored test accounts
├── reports/                            # Test reports
├── screenshots/                        # Failure screenshots
├── .env                               # Environment configuration
├── playwright.config.js              # Playwright configuration
├── COMMANDS.md                        # Command reference guide
└── README.md                          # This file
```

## 🏃‍♂️ Running Tests

### Browser Selection
Tests can run on different browsers using the `--project` flag:

```bash
# Chrome/Chromium (recommended)
npx playwright test --project=chromium

# Firefox
npx playwright test --project=firefox

# Safari/WebKit
npx playwright test --project=webkit
```

### Complete Test Scenarios

#### 1. New Customer Journey (Account Creation + Profile Setup)
```bash
# Run complete new customer flow
npx playwright test tests/specs/account-creation.spec.js tests/specs/profile-setup.spec.js --project=chromium --headed
```

#### 2. Existing Customer Journey (Login + Management)
```bash
# Run existing customer flow
npx playwright test tests/specs/login.spec.js tests/specs/address-management.spec.js --project=chromium --headed
```

### Individual Test Scenarios

#### Account Creation
```bash
# All account creation tests
npx playwright test tests/specs/account-creation.spec.js --project=chromium

# Specific test
npx playwright test tests/specs/account-creation.spec.js -g "should create a new customer account successfully" --project=chromium --headed
```

#### Profile Setup for New Users
```bash
# Complete profile setup
npx playwright test tests/specs/profile-setup.spec.js -g "should set up initial user profile with contact information and address" --project=chromium --headed
```

#### Existing User Login
```bash
# Test login with stored credentials
npx playwright test tests/specs/login.spec.js -g "should login with valid existing user credentials" --project=chromium --headed
```

#### Address Management
```bash
# Test address management for existing users
npx playwright test tests/specs/address-management.spec.js -g "add new address" --project=chromium --headed
```

### Debugging & Development

```bash
# Debug mode with Playwright Inspector
npx playwright test --debug

# UI mode for interactive debugging
npx playwright test --ui

# Run with visible browser
npx playwright test --headed

# Generate HTML report
npx playwright test --reporter=html
npx playwright show-report
```

## 🔧 Advanced Configuration

### Custom Test Data

Test data is stored in JSON files in the `tests/data/` directory:

- **account-creation-tests.json** - Account creation scenarios
- **profile-setup-tests.json** - Profile setup scenarios
- **test-data.json** - General test data (addresses, login scenarios)

### Credential Management

The test suite includes an automatic credential management system:

- **Created accounts are automatically stored** in `tests/data/created-accounts.json`
- **Existing user tests use stored credentials** from previous account creation tests
- **No manual credential management required**

### Browser Configuration

Edit `playwright.config.js` to modify:
- Default browser settings
- Timeout values
- Screenshot/video settings
- Parallel execution

## 📊 Test Reports

### HTML Report
```bash
npx playwright test --reporter=html
npx playwright show-report
```

### JSON Report
```bash
npx playwright test --reporter=json
```

### Multiple Formats
```bash
npx playwright test --reporter=html,json
```

## 🎯 Test Execution Flow

### 1. New Customer Flow
1. **Account Creation** → Creates new account with unique email
2. **Credential Storage** → Stores account in `created-accounts.json`
3. **Profile Setup** → Sets up contact information and address
4. **Verification** → Confirms successful setup

### 2. Existing Customer Flow
1. **Credential Loading** → Loads previously created account
2. **Authentication** → Logs in with stored credentials
3. **Profile Management** → Tests editing profile/address
4. **Verification** → Confirms successful updates

## 🛠️ Troubleshooting

### Common Issues

1. **Browser Not Found**
   ```bash
   npx playwright install
   ```

2. **Test Timeout**
   - Check internet connection
   - Increase timeout in `playwright.config.js`
   - Run with `--headed` to see what's happening

3. **Selector Issues**
   ```bash
   # Use codegen to record new selectors
   npx playwright codegen https://www.stampinup.com
   ```

4. **No Stored Credentials**
   - Run account creation tests first to generate test accounts
   - Check `tests/data/created-accounts.json` for stored accounts

### Debug Screenshots

Failed tests automatically generate:
- Screenshots in `screenshots/` directory
- Videos of test execution
- Error context files

## 📚 Additional Resources

- **[COMMANDS.md](./COMMANDS.md)** - Comprehensive command reference
- **[Playwright Documentation](https://playwright.dev/)** - Official Playwright docs
- **Test Data Files** - Located in `tests/data/` directory

## 🤝 Contributing

When adding new tests:

1. Follow existing page object patterns
2. Add test data to appropriate JSON files
3. Use the credential manager for account storage
4. Include proper error handling and logging
5. Take screenshots on failures

## 📋 Test Data Management

The suite uses a data-driven approach:

- **JSON-based test data** for easy maintenance
- **Automatic credential storage** for cross-test dependencies
- **Environment-specific configuration** via `.env` file
- **Unique email generation** to avoid conflicts

---

**Ready to test? Start with the [COMMANDS.md](./COMMANDS.md) file for detailed command examples!**