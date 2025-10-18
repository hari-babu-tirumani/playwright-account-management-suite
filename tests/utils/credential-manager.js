// tests/utils/credential-manager.js
import fs from 'fs';
import path from 'path';

export class CredentialManager {
  constructor() {
    this.credentialsFile = path.join(process.cwd(), 'tests', 'data', 'created-accounts.json');
    this.ensureCredentialsFileExists();
  }

  ensureCredentialsFileExists() {
    if (!fs.existsSync(this.credentialsFile)) {
      const initialData = {
        createdAccounts: [],
        lastUpdated: new Date().toISOString()
      };
      fs.writeFileSync(this.credentialsFile, JSON.stringify(initialData, null, 2));
    }
  }

  // Store newly created account credentials
  storeCredentials(credentials, testType = 'general') {
    try {
      const data = this.loadCredentials();

      const newAccount = {
        ...credentials,
        testType,
        createdAt: new Date().toISOString(),
        id: `account_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      data.createdAccounts.push(newAccount);
      data.lastUpdated = new Date().toISOString();

      fs.writeFileSync(this.credentialsFile, JSON.stringify(data, null, 2));

      console.log(`✅ Stored credentials for: ${credentials.email}`);
      return newAccount.id;

    } catch (error) {
      console.error('❌ Failed to store credentials:', error.message);
      throw error;
    }
  }

  // Load all stored credentials
  loadCredentials() {
    try {
      const data = fs.readFileSync(this.credentialsFile, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error('❌ Failed to load credentials:', error.message);
      return { createdAccounts: [], lastUpdated: new Date().toISOString() };
    }
  }

  // Get the most recent account for testing existing user scenarios
  getLatestAccount(testType = null) {
    const data = this.loadCredentials();

    let accounts = data.createdAccounts;

    if (testType) {
      accounts = accounts.filter(account => account.testType === testType);
    }

    if (accounts.length === 0) {
      return null;
    }

    // Return the most recently created account
    return accounts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  }

  // Get account by email
  getAccountByEmail(email) {
    const data = this.loadCredentials();
    return data.createdAccounts.find(account => account.email === email);
  }

  // Get all accounts of a specific test type
  getAccountsByType(testType) {
    const data = this.loadCredentials();
    return data.createdAccounts.filter(account => account.testType === testType);
  }

  // Clean up old test accounts (older than specified days)
  cleanupOldAccounts(daysOld = 7) {
    try {
      const data = this.loadCredentials();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);

      const activeAccounts = data.createdAccounts.filter(account => {
        return new Date(account.createdAt) > cutoffDate;
      });

      const removedCount = data.createdAccounts.length - activeAccounts.length;

      data.createdAccounts = activeAccounts;
      data.lastUpdated = new Date().toISOString();

      fs.writeFileSync(this.credentialsFile, JSON.stringify(data, null, 2));

      console.log(`🧹 Cleaned up ${removedCount} old test accounts`);
      return removedCount;

    } catch (error) {
      console.error('❌ Failed to cleanup old accounts:', error.message);
      return 0;
    }
  }

  // Get summary of stored accounts
  getAccountSummary() {
    const data = this.loadCredentials();
    const summary = {
      total: data.createdAccounts.length,
      byType: {},
      lastUpdated: data.lastUpdated
    };

    data.createdAccounts.forEach(account => {
      if (!summary.byType[account.testType]) {
        summary.byType[account.testType] = 0;
      }
      summary.byType[account.testType]++;
    });

    return summary;
  }

  // Log all accounts for debugging
  logAllAccounts() {
    const data = this.loadCredentials();

    console.log('\n📋 All Stored Test Accounts:');
    console.log('='.repeat(50));

    if (data.createdAccounts.length === 0) {
      console.log('No accounts stored yet.');
      return;
    }

    data.createdAccounts.forEach((account, index) => {
      console.log(`${index + 1}. ${account.email}`);
      console.log(`   Password: ${account.password}`);
      console.log(`   Name: ${account.firstName} ${account.lastName}`);
      console.log(`   Test Type: ${account.testType}`);
      console.log(`   Created: ${new Date(account.createdAt).toLocaleString()}`);
      console.log('');
    });

    console.log(`Last Updated: ${new Date(data.lastUpdated).toLocaleString()}`);
    console.log('='.repeat(50));
  }
}