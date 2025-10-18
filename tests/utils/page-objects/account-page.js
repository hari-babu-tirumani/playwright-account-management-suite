export class AccountPage {
  constructor(page) {
    this.page = page;
    this.profileSettings = '.profile-settings';
    this.addressBook = '.address-book';
    this.addAddressButton = '.add-address';
    this.saveButton = 'button:has-text("Save")';
  }

  async navigateToProfile() {
    await this.page.click(this.profileSettings);
  }

  async navigateToAddresses() {
    await this.page.click(this.addressBook);
  }

  async addAddress(addressData) {
    await this.page.click(this.addAddressButton);
    await this.page.fill('input[name="street"]', addressData.street);
    await this.page.fill('input[name="city"]', addressData.city);
    await this.page.selectOption('select[name="state"]', addressData.state);
    await this.page.fill('input[name="zipCode"]', addressData.zipCode);
    await this.page.click(this.saveButton);
  }
}