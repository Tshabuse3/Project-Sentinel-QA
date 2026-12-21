
import type { Options } from '@wdio/types';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export const config: Options.Testrunner = {
    runner: 'local',

    specs: ['./test/specs/**/*.ts'],

    maxInstances: 1,

    framework: 'mocha',

    reporters: ['spec'],

    services: [
        ['appium', {
            command: 'appium'
        }]
    ],

    port: 4723,

    capabilities: [{
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': 'Android Emulator',
        'appium:udid': 'emulator-5554',
        'appium:appPackage': 'com.saucelabs.mydemoapp.android',
        'appium:appActivity': 'com.saucelabs.mydemoapp.android.view.activities.MainActivity',
        'appium:noReset': true
    }],

    mochaOpts: {
        timeout: 60000
    },

    // Automatically capture a screenshot after every test
    afterTest: async function (test) {
        try {
            const screenshotDir = join(process.cwd(), 'screenshots');

            // Create the screenshots folder if it does not exist
            mkdirSync(screenshotDir, { recursive: true });

            // Make the test name safe for a filename
            const safeName = test.title
                .replace(/[^a-z0-9-_]/gi, '_')
                .substring(0, 100);

            // Add a timestamp so screenshots are never overwritten
            const timestamp = new Date()
                .toISOString()
                .replace(/[:.]/g, '-');

            const screenshotPath = join(
                screenshotDir,
                `${safeName}_${timestamp}.png`
            );

            await browser.saveScreenshot(screenshotPath);

            console.log(`Screenshot saved: ${screenshotPath}`);

        } catch (error) {
            console.error('Could not save screenshot:', error);
        }
    }
};
