
import { $, $$, expect } from '@wdio/globals';
import { testData } from '../data/testData';

class ProductsPage {

    // =========================================
    // PRODUCT LOCATORS
    // =========================================

    get productImages() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/productIV'
        );
    }

    get productNames() {
        return $$(
            'id=com.saucelabs.mydemoapp.android:id/titleTV'
        );
    }

    get addToCartButton() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/cartBt'
        );
    }

    get cartBadge() {
        return $(
            'id=com.saucelabs.mydemoapp.android:id/cartTV'
        );
    }

    get viewCartButton() {
        return $('~View cart');
    }

    // =========================================
    // PRODUCT ACTIONS
    // =========================================

    async verifyProductCatalogue() {
        const productNames = await this.productNames;

        await expect(productNames[0]).toBeDisplayed();

        const firstProductName = await productNames[0].getText();

        const validNames = [
            testData.products.backpack,
            ...(testData.products.backpackVariants ?? [])
        ];

        if (!validNames.includes(firstProductName)) {
            throw new Error(
                `Unexpected first product: ${firstProductName}`
            );
        }
    }

    async openProductDetails() {
        const productNames = await this.productNames;

        const backpack = productNames.find(async () => false);

        const validNames = [
            testData.products.backpack,
            ...(testData.products.backpackVariants ?? [])
        ];

        let selectedProduct;

        for (const product of productNames) {
            const name = await product.getText();

            if (validNames.includes(name)) {
                selectedProduct = product;
                break;
            }
        }

        if (!selectedProduct) {
            throw new Error(
                'No Backpack product was found in the catalogue.'
            );
        }

        await selectedProduct.waitForDisplayed({
            timeout: 10000
        });

        await selectedProduct.click();
    }

    async selectGrayColour() {
        const backpackImage = await $(
            '(//android.widget.ImageView[@resource-id="com.saucelabs.mydemoapp.android:id/productIV"])[1]'
        );

        await backpackImage.waitForDisplayed({
            timeout: 10000
        });

        await backpackImage.click();

        const grayOption = await $(
            '//android.widget.ImageView[@content-desc="Gray color"]/..'
        );

        await grayOption.waitForDisplayed({
            timeout: 10000
        });

        await grayOption.click();

        const selectedIndicator = await grayOption.$(
            'id=com.saucelabs.mydemoapp.android:id/aroundIV'
        );

        await expect(selectedIndicator).toBeDisplayed();
    }

    // Add a catalogue item using its index.
    async addProductToCart(productIndex: number) {
        const images = await this.productImages;

        if (!images[productIndex]) {
            throw new Error(
                `Product image at index ${productIndex} was not found. Available images: ${images.length}`
            );
        }

        await images[productIndex].waitForDisplayed({
            timeout: 10000
        });

        await images[productIndex].click();

        await this.addToCartButton.waitForDisplayed({
            timeout: 10000
        });

        await this.addToCartButton.click();

        await driver.pause(1000);
    }

    // Return from product details to the catalogue.
    async returnToCatalogue() {
        await driver.back();

        await browser.waitUntil(
            async () => {
                const images = await this.productImages;
                return images.length > 0 &&
                    await images[0].isDisplayed();
            },
            {
                timeout: 15000,
                timeoutMsg: 'Product catalogue did not appear after pressing Back.'
            }
        );
    }

    async verifyCartBadge(expectedQuantity: string) {
        await expect(this.cartBadge).toHaveText(
            expectedQuantity
        );
    }

    async openCart() {
        await this.viewCartButton.waitForDisplayed({
            timeout: 10000
        });

        await this.viewCartButton.click();
    }
}

export default new ProductsPage();
