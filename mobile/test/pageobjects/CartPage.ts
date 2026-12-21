
import { $, $$, expect } from '@wdio/globals';
import { testData } from '../data/testData';

class CartPage {

    // =========================================
    // CART LOCATORS
    // =========================================

    get quantity() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/noTV'
        );
    }

    get quantities() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/noTV'
        );
    }

    get increaseButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/plusIV'
        );
    }

    get increaseButtons() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/plusIV'
        );
    }

    get decreaseButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/minusIV'
        );
    }

    get decreaseButtons() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/minusIV'
        );
    }

    get removeButtons() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/removeBt'
        );
    }

    get cartBadge() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/cartTV'
        );
    }

    get cartProductNames() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/titleTV'
        );
    }

    get emptyCartTitle() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/noItemTitleTV'
        );
    }

    get emptyCartMessage() {
        return $(
            'android=new UiSelector().text("Oh no! Your cart is empty. Fill it up with swag to complete your purchase.")'
        );
    }

    get goShoppingButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/shoppingBt'
        );
    }

    get checkoutButton() {
        return $(
            'android=new UiSelector().textContains("Proceed")'
        );
    }

    // =========================================
    // CART ACTIONS
    // =========================================

    // Verify product in cart
    async verifyProductInCart() {

        const backpack = await $(
            `android=new UiSelector().text("${testData.products.backpack}")`
        );

        await expect(backpack).toBeDisplayed();
    }

    // Verify multiple products in cart
    async verifyMultipleProductsInCart(
        productNames: string[]
    ) {

        for (const productName of productNames) {

            const product = await $(
                `android=new UiSelector().text("${productName}")`
            );

            await expect(product).toBeDisplayed();
        }
    }

    // Verify number of product entries
    async verifyCartEntryCount(expectedCount: number) {

        await browser.waitUntil(
            async () => {
                const buttons = await this.removeButtons;
                return buttons.length === expectedCount;
            },
            {
                timeout: 10000,
                timeoutMsg: `Expected ${expectedCount} products in the cart.`
            }
        );
    }

    // Verify total quantity of all products
    async verifyTotalCartQuantity(expectedTotal: number) {

        await browser.waitUntil(
            async () => {

                const quantities = await this.quantities;

                let total = 0;

                for (const item of quantities) {

                    total += Number(await item.getText());
                }

                return total === expectedTotal;
            },
            {
                timeout: 10000,
                timeoutMsg: `Expected total cart quantity to be ${expectedTotal}.`
            }
        );
    }

    // Increase first product quantity
    async increaseQuantity() {

        await this.increaseButton.waitForDisplayed({
            timeout: 10000
        });

        await this.increaseButton.click();
    }

    // Increase quantity of a specific product
    async increaseQuantityForProduct(productIndex: number) {

        const buttons = await this.increaseButtons;

        if (!buttons[productIndex]) {
            throw new Error(
                `No increase button found for product index ${productIndex}.`
            );
        }

        await buttons[productIndex].click();
    }

    // Decrease product quantity
    async decreaseQuantity() {

        await this.decreaseButton.waitForDisplayed({
            timeout: 10000
        });

        await this.decreaseButton.click();
    }

    // Verify first product quantity
    async verifyQuantity(expectedQuantity: string) {

        await expect(this.quantity).toHaveText(
            expectedQuantity
        );
    }

    // Verify quantity of a specific product
    async verifyProductQuantity(
        productIndex: number,
        expectedQuantity: string
    ) {

        const quantities = await this.quantities;

        if (!quantities[productIndex]) {
            throw new Error(
                `No quantity found for product index ${productIndex}.`
            );
        }

        await expect(quantities[productIndex]).toHaveText(
            expectedQuantity
        );
    }

    // Verify cart badge
    async verifyCartBadge(expectedQuantity: string) {

        await expect(this.cartBadge).toHaveText(
            expectedQuantity
        );
    }

    // Remove first product from cart
    async removeProduct() {

        const removeButtons = await this.removeButtons;

        await removeButtons[0].waitForDisplayed({
            timeout: 10000
        });

        await removeButtons[0].click();
    }

    // Remove a specific product by its position
    async removeProductAt(productIndex: number) {

        const buttons = await this.removeButtons;

        if (!buttons[productIndex]) {
            throw new Error(
                `No remove button found for product index ${productIndex}.`
            );
        }

        await buttons[productIndex].click();
    }

    // Verify empty cart
    async verifyEmptyCart() {

        await expect(this.emptyCartTitle).toHaveText(
            'No Items'
        );

        await expect(this.emptyCartMessage).toBeDisplayed();

        await expect(this.goShoppingButton).toBeDisplayed();
    }

    // Return to product catalogue
    async returnToCatalogue() {

        await this.goShoppingButton.waitForDisplayed({
            timeout: 10000
        });

        await this.goShoppingButton.click();
    }

    // =========================================
    // REMOVE ONE CART ITEM
    // =========================================

    async removeOneItemFromCart() {

        const removeButtons = await this.removeButtons;

        const initialCount = removeButtons.length;

        console.log(
            'CART ENTRIES BEFORE REMOVAL: ' + initialCount
        );

        if (initialCount > 1) {

            await removeButtons[0].waitForDisplayed({
                timeout: 10000
            });

            await removeButtons[0].click();

            const expectedCount = initialCount - 1;

            await browser.waitUntil(
                async () => {
                    const remainingButtons = await this.removeButtons;
                    return remainingButtons.length === expectedCount;
                },
                {
                    timeout: 10000,
                    timeoutMsg: 'Cart did not update after removing one product entry.'
                }
            );

            console.log('ONE PRODUCT ENTRY REMOVED.');

        } else if (initialCount === 1) {

            await this.quantity.waitForDisplayed({
                timeout: 10000
            });

            const currentQuantity = Number(
                await this.quantity.getText()
            );

            console.log(
                'QUANTITY BEFORE REMOVAL: ' + currentQuantity
            );

            if (currentQuantity > 1) {

                await this.decreaseQuantity();

                await expect(this.quantity).toHaveText(
                    String(currentQuantity - 1)
                );

                console.log(
                    'ONE ITEM REMOVED FROM QUANTITY.'
                );

            } else {

                throw new Error(
                    'Only one product is in the cart.'
                );
            }

        } else {

            throw new Error(
                'No products were found in the cart.'
            );
        }

        console.log(
            'CART BADGE AFTER REMOVAL: ' +
            await this.cartBadge.getText()
        );
    }

    // =========================================
    // CHECKOUT
    // =========================================

    async proceedToCheckout() {

        await this.checkoutButton.waitForDisplayed({
            timeout: 10000
        });

        await this.checkoutButton.click();
    }

}

export default new CartPage();
