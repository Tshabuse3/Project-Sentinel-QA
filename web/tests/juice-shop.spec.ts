import { test } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchPage } from '../pages/SearchPage';

test('should display the Juice Shop product catalogue', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);

  await homePage.navigate();
  await homePage.verifyPageTitle();
  await homePage.verifyProductCatalogue();
  await homePage.verifyAppleJuiceIsVisible();
});

test('should find Apple Juice using product search', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('apple juice');
  await searchPage.verifySearchResult('Apple Juice (1000ml)');
});

test('should find Pineapple Juice using product search', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('pineapple juice');
  await searchPage.verifySearchResult('Pineapple Juice (1000ml)');
});

test('should display no results for a non-existent product', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('NonexistentProduct123');

  await searchPage.verifySearchResult('No results found');
});

test('should find Apple Juice using uppercase search', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('APPLE JUICE');
  await searchPage.verifySearchResult('Apple Juice (1000ml)');
});

test('should find Apple Juice using a partial search term', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('apple');
  await searchPage.verifySearchResult('Apple Juice (1000ml)');
});

test('should handle leading and trailing spaces in search', { tag: '@R-WEB-SEARCH-01' }, async ({ page }) => {
  const homePage = new HomePage(page);
  const searchPage = new SearchPage(page);

  await homePage.navigate();
  await searchPage.searchForProduct('  apple juice  ');
  await searchPage.verifySearchResult('Apple Juice (1000ml)');
});