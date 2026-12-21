
import { $, expect } from '@wdio/globals';
import { testData } from '../data/testData';

class PaymentPage {

    // =========================================
    // PAYMENT LOCATORS
    // =========================================

    get fullName() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/nameET'
        );
    }

    get cardNumber() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/cardNumberET'
        );
    }

    get expirationDate() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/expirationDateET'
        );
    }

    get securityCode() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/securityCodeET'
        );
    }

    get billingCheckbox() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/billingAddressCB'
        );
    }

    get continueButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/paymentBtn'
        );
    }

    // =========================================
    // ORDER CONFIRMATION LOCATORS
    // =========================================

    get confirmationMessage() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/completeTV'
        );
    }

    get continueShoppingButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/shoopingBt'
        );
    }

    // =========================================
    // PAYMENT ACTIONS
    // =========================================

    // Wait for payment screen
    async waitForPaymentScreen() {

        await this.cardNumber.waitForDisplayed({
            timeout: 10000
        });

    }

    // Enter payment information
    async enterPaymentDetails() {

        await this.waitForPaymentScreen();

        await this.fullName.setValue(
            testData.payment.fullName
        );

        await this.cardNumber.setValue(
            testData.payment.cardNumber
        );

        await this.expirationDate.setValue(
            testData.payment.expirationDate
        );

        await this.securityCode.setValue(
            testData.payment.securityCode
        );

        await this.selectBillingAddress();

    }

    // =========================================
    // BILLING ADDRESS
    // =========================================

    // Ensure billing checkbox is selected
    async selectBillingAddress() {

        const checked = await this.billingCheckbox.getAttribute(
            'checked'
        );

        console.log('BILLING CHECKBOX STATE:', checked);

        if (checked !== 'true') {

            await this.billingCheckbox.click();

        }

        await expect(this.billingCheckbox).toHaveAttribute(
            'checked',
            'true'
        );

    }

    // =========================================
    // ORDER REVIEW
    // =========================================

    // Continue to order review
    async continueToOrderReview() {

        await this.continueButton.waitForDisplayed({
            timeout: 10000
        });

        await this.continueButton.click();

    }

    // =========================================
    // PLACE ORDER
    // =========================================

    // Place the order
    async placeOrder() {

        await this.continueButton.waitForDisplayed({
            timeout: 10000
        });

        await this.continueButton.click();

    }

    // Verify checkout confirmation
    async verifyOrderConfirmation() {

        await expect(this.confirmationMessage).toHaveText(
            'Checkout Complete'
        );

    }

    // Complete order and verify confirmation
    async completeOrder() {

        await this.placeOrder();

        await this.verifyOrderConfirmation();

    }

    // =========================================
    // RETURN TO PRODUCT CATALOGUE
    // =========================================

    async continueShopping() {

        await this.continueShoppingButton.waitForDisplayed({
            timeout: 10000
        });

        await this.continueShoppingButton.click();

    }

}

export default new PaymentPage();
