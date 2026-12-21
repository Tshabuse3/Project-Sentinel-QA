
import { $, expect } from '@wdio/globals';
import { testData } from '../data/testData';

class CheckoutPage {

    // =========================================
    // LOGIN LOCATORS
    // =========================================

    get username() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/nameET'
        );
    }

    get password() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/passwordET'
        );
    }

    get loginButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/loginBtn'
        );
    }

    // =========================================
    // SHIPPING LOCATORS
    // =========================================

    get fullName() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/fullNameET'
        );
    }

    get address1() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/address1ET'
        );
    }

    get address2() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/address2ET'
        );
    }

    get city() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/cityET'
        );
    }

    get state() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/stateET'
        );
    }

    get zipCode() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/zipET'
        );
    }

    get country() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/countryET'
        );
    }

    get paymentButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/paymentBtn'
        );
    }

    // =========================================
    // LOGIN ACTIONS
    // =========================================

    // Wait for login screen
    async waitForLoginScreen() {

        await this.username.waitForDisplayed({
            timeout: 10000
        });

    }

    // Wait for either login or shipping screen
    async waitForLoginOrShippingScreen() {

        await browser.waitUntil(
            async () => {

                const loginDisplayed =
                    await this.username.isDisplayed().catch(() => false);

                const shippingDisplayed =
                    await this.fullName.isDisplayed().catch(() => false);

                return loginDisplayed || shippingDisplayed;

            },
            {
                timeout: 15000,
                timeoutMsg: 'Neither login nor shipping screen appeared'
            }
        );

    }

    // Check whether login screen is displayed
    async isLoginScreenDisplayed() {

        return await this.username.isDisplayed().catch(() => false);

    }

    // Enter login information
    async enterLoginDetails() {

        await this.waitForLoginScreen();

        await this.username.setValue(
            testData.login.username
        );

        await this.password.setValue(
            testData.login.password
        );

    }

    // Login to application
    async login() {

        await this.enterLoginDetails();

        await this.loginButton.waitForDisplayed({
            timeout: 10000
        });

        await this.loginButton.click();

        await this.waitForShippingScreen();

    }

    // =========================================
    // SHIPPING ACTIONS
    // =========================================

    // Wait for shipping screen
    async waitForShippingScreen() {

        await this.fullName.waitForDisplayed({
            timeout: 10000
        });

    }

    // Enter shipping information
    async enterShippingDetails() {

        await this.waitForShippingScreen();

        await this.fullName.setValue(
            testData.shipping.fullName
        );

        await this.address1.setValue(
            testData.shipping.address1
        );

        await this.address2.setValue(
            testData.shipping.address2
        );

        await this.city.setValue(
            testData.shipping.city
        );

        await this.state.setValue(
            testData.shipping.state
        );

        await this.zipCode.setValue(
            testData.shipping.zipCode
        );

        await this.country.setValue(
            testData.shipping.country
        );

    }

    // Continue to payment
    async proceedToPayment() {

        await this.paymentButton.waitForDisplayed({
            timeout: 10000
        });

        await this.paymentButton.click();

    }

    // Enter shipping details and continue
    async completeShippingDetails() {

        await this.enterShippingDetails();

        await this.proceedToPayment();

    }

    // =========================================
    // SHIPPING VALIDATION
    // =========================================

    // Verify shipping screen remains displayed
    async verifyShippingScreen() {

        await expect(this.fullName).toBeDisplayed();

    }

}

export default new CheckoutPage();
