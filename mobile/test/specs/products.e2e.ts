
import { $$, expect } from '@wdio/globals';

import ProductsPage from '../pageobjects/ProductsPage';
import CartPage from '../pageobjects/CartPage';
import CheckoutPage from '../pageobjects/CheckoutPage';
import PaymentPage from '../pageobjects/PaymentPage';

describe('My Demo App - Products', () => {

    // =====================================================
    // HELPER: ADD THREE BACKPACK COLOUR VARIANTS
    // =====================================================

  async function addBackpackVariantsToCart() {

    const backpackIndexes = [0, 2, 3];

    for (let i = 0; i < backpackIndexes.length; i++) {

        const productIndex = backpackIndexes[i];

        console.log(
            'ADDING PRODUCT AT INDEX: ' + productIndex
        );

        await ProductsPage.addProductToCart(productIndex);

        console.log(
            'CART BADGE AFTER ADD = ' +
            await ProductsPage.cartBadge.getText()
        );

        if (i < backpackIndexes.length - 1) {

            await ProductsPage.returnToCatalogue();

        }
    }

    console.log('FINISHED ADDING PRODUCTS');
}


    // =====================================================
    // ORIGINAL TEST 1: DISPLAY PRODUCT DETAILS
    // =====================================================

    it('should display the product details', async () => {

        await ProductsPage.verifyProductCatalogue();

    });


    // =====================================================
    // ORIGINAL TEST 2: OPEN PRODUCT DETAILS
    // =====================================================

    it('should open the product details', async () => {

        await ProductsPage.openProductDetails();

        const screen = await driver.getPageSource();

        console.log(screen);

    });


    // =====================================================
    // ORIGINAL TEST 3: SELECT GRAY PRODUCT COLOUR
    // =====================================================

    it('should select the Gray product colour', async () => {

        await ProductsPage.selectGrayColour();

        console.log('GRAY COLOUR SELECTED SUCCESSFULLY');

    });


    // =====================================================
    // ORIGINAL TEST 4: ADD PRODUCT TO CART
    // =====================================================

    it('should add a product to the cart', async () => {

        await ProductsPage.addProductToCart(0);

        await ProductsPage.verifyCartBadge('1');

        await ProductsPage.openCart();

        await CartPage.verifyProductInCart();

        console.log('CART DETAILS:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // ORIGINAL TEST 5: INCREASE AND DECREASE QUANTITY
    // =====================================================

    it('should increase and decrease product quantity in the cart', async () => {

        await CartPage.increaseQuantity();

        await CartPage.verifyQuantity('2');

        await CartPage.verifyCartBadge('2');

        await CartPage.decreaseQuantity();

        await CartPage.verifyQuantity('1');

        await CartPage.verifyCartBadge('1');

    });


    // =====================================================
    // ORIGINAL TEST 6: REMOVE PRODUCT FROM CART
    // =====================================================

    it('should remove a product from the cart', async () => {

        await CartPage.removeProduct();

        await CartPage.verifyEmptyCart();

    });


    // =====================================================
    // ORIGINAL TEST 7: RETURN TO PRODUCT CATALOGUE
    // =====================================================

    it('should return to the product catalogue from the empty cart', async () => {

        await CartPage.returnToCatalogue();

        await ProductsPage.verifyProductCatalogue();

    });


    // =====================================================
    // ORIGINAL TEST 8: LOGIN AND SHIPPING SCREEN
    // =====================================================

    it('should login and proceed to the shipping address screen', async () => {

        await ProductsPage.addProductToCart(0);

        await ProductsPage.openCart();

        await CartPage.proceedToCheckout();

        await CheckoutPage.waitForLoginOrShippingScreen();

        if (await CheckoutPage.isLoginScreenDisplayed()) {

            console.log('LOGIN SCREEN FOUND');

            await CheckoutPage.login();

        } else {

            console.log('SHIPPING SCREEN FOUND - LOGIN SKIPPED');

            await CheckoutPage.waitForShippingScreen();

        }

        await CheckoutPage.verifyShippingScreen();

        console.log('SHIPPING ADDRESS SCREEN XML:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // ORIGINAL TEST 9: INSPECT CURRENT SCREEN
    // =====================================================

    it('should inspect the current screen', async () => {

        const screen = await driver.getPageSource();

        console.log('CURRENT SCREEN DETAILS:');

        console.log(screen);

    });


    // =====================================================
    // ORIGINAL TEST 10: EMPTY SHIPPING VALIDATION
    // =====================================================

    it('should prevent proceeding to payment when shipping fields are empty', async () => {

        await CheckoutPage.proceedToPayment();

        await CheckoutPage.verifyShippingScreen();

        await expect(
            PaymentPage.cardNumber
        ).not.toBeDisplayed();

    });


    // =====================================================
    // ORIGINAL TEST 11: PARTIAL SHIPPING VALIDATION
    // =====================================================

    it('should prevent proceeding to payment when some shipping fields are empty', async () => {

        await CheckoutPage.fullName.setValue('Test User');

        await CheckoutPage.proceedToPayment();

        await CheckoutPage.verifyShippingScreen();

        await expect(
            PaymentPage.cardNumber
        ).not.toBeDisplayed();

    });


    // =====================================================
    // ORIGINAL TEST 12: ENTER SHIPPING ADDRESS
    // =====================================================

    it('should enter a shipping address and proceed to payment', async () => {

        await CheckoutPage.completeShippingDetails();

        console.log('PAYMENT SCREEN DETAILS:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // ORIGINAL TEST 13: ENTER PAYMENT DETAILS
    // =====================================================

    it('should enter payment details and proceed to review order', async () => {

        await PaymentPage.enterPaymentDetails();

        await PaymentPage.continueToOrderReview();

        console.log('REVIEW ORDER SCREEN XML:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // ORIGINAL TEST 14: PLACE ORDER
    // =====================================================

    it('should place the order and display the checkout confirmation', async () => {

        await PaymentPage.completeOrder();

        console.log('CHECKOUT CONFIRMATION SCREEN XML:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // ORIGINAL TEST 15: RETURN TO CATALOGUE AFTER CHECKOUT
    // =====================================================

    it('should return to the product catalogue after checkout', async () => {

        await PaymentPage.continueShopping();

        await ProductsPage.verifyProductCatalogue();

    });


    // =====================================================
    // ORIGINAL TEST 16: INSPECT MULTIPLE PRODUCTS IN CART
    // =====================================================

    it('should inspect multiple products in the cart', async () => {

        const cartScreen = await driver.getPageSource();

        console.log('MULTIPLE PRODUCTS CART:');

        console.log(cartScreen);

    });


    // =====================================================
    // ORIGINAL TEST 17: INSPECT PRODUCT CATALOGUE NAMES
    // =====================================================

    it('should inspect the product catalogue names', async () => {

        const productNames = await $$(
            'id=com.saucelabs.mydemoapp.android:id/titleTV'
        );

        for (let i = 0; i < productNames.length; i++) {

            console.log(
                'PRODUCT ' + i + ': ' + await productNames[i].getText()
            );

        }

    });


    // =====================================================
    // TEST 18: INSPECT BACKPACK COLOUR OPTIONS
    // =====================================================

    it('should inspect Backpack colour options', async () => {

        await ProductsPage.openProductDetails();

        console.log('BACKPACK PRODUCT DETAILS AND COLOUR OPTIONS:');

        console.log(await driver.getPageSource());

    });


    // =====================================================
    // =====================================================
// TEST 19: ADD THREE BACKPACK COLOUR VARIANTS
// =====================================================

it('should add normal, yellow and orange Backpack variants to the cart and complete checkout', async () => {

    // =========================================
// STEP 1: ADD THREE BACKPACK VARIANTS
// =========================================

await addBackpackVariantsToCart();

// =========================================
// STEP 2: OPEN CART
// =========================================

await ProductsPage.openCart();

// =========================================
// STEP 3: PROCEED TO CHECKOUT
// =========================================

await CartPage.proceedToCheckout();

// =========================================
// STEP 5: LOGIN IF REQUIRED
// =========================================

await CheckoutPage.waitForLoginOrShippingScreen();

if (await CheckoutPage.isLoginScreenDisplayed()) {

    console.log('LOGIN SCREEN FOUND');

    await CheckoutPage.login();

} else {

    console.log('SHIPPING SCREEN FOUND - LOGIN SKIPPED');

    await CheckoutPage.waitForShippingScreen();

}

// =========================================
// STEP 6: COMPLETE SHIPPING DETAILS
// =========================================

await CheckoutPage.waitForShippingScreen();

await CheckoutPage.verifyShippingScreen();

await CheckoutPage.completeShippingDetails();

console.log('SHIPPING DETAILS COMPLETED');

// =========================================
// STEP 7: ENTER PAYMENT DETAILS
// =========================================

await PaymentPage.enterPaymentDetails();

console.log('PAYMENT DETAILS ENTERED');

// =========================================
// STEP 8: REVIEW ORDER
// =========================================

await PaymentPage.continueToOrderReview();

console.log('ORDER REVIEW SCREEN');

console.log(await driver.getPageSource());

// =========================================
// STEP 9: PLACE ORDER
// =========================================

await PaymentPage.completeOrder();

console.log('ORDER SUCCESSFULLY PLACED');

// =========================================
// STEP 10: RETURN TO CATALOGUE
// =========================================

await PaymentPage.continueShopping();

await ProductsPage.verifyProductCatalogue();

console.log('RETURNED TO PRODUCT CATALOGUE');

});
it('should not allow checkout with an empty cart', async () => {

    await ProductsPage.verifyProductCatalogue();

    await ProductsPage.openCart();

    await CartPage.verifyEmptyCart();

    console.log('EMPTY CART VERIFIED');

});

it('should not proceed when shipping address is empty', async () => {

    // RETURN TO PRODUCT CATALOGUE FIRST
    await CartPage.returnToCatalogue();

    // ADD PRODUCT
    await ProductsPage.addProductToCart(0);

    // GO TO CART
    await ProductsPage.openCart();

    // CHECKOUT
    await CartPage.proceedToCheckout();

    // LOGIN IF REQUIRED
    await CheckoutPage.waitForLoginOrShippingScreen();

    if (await CheckoutPage.isLoginScreenDisplayed()) {
        await CheckoutPage.login();
    }

    // TRY TO PROCEED WITHOUT ENTERING SHIPPING DETAILS
    await CheckoutPage.proceedToPayment();

    // USER SHOULD STILL BE ON SHIPPING SCREEN
    await CheckoutPage.verifyShippingScreen();

    console.log('SHIPPING VALIDATION WORKED');


});
});