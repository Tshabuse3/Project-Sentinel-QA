@R-WEB-BASKET-01
Feature: Basket
  As a customer of the URG Web Store
  I want my basket to show what I chose and respect the stock limits
  So that I only ever order what I intended

  Background:
    Given I am a logged-in customer

  Scenario: Items added to the basket are shown with their quantities
    Given my basket contains 2 of "Apple Juice (1000ml)"
    And my basket contains 1 of "Banana Juice (1000ml)"
    When I open my basket
    Then my basket shows 2 of "Apple Juice (1000ml)"
    And my basket shows 1 of "Banana Juice (1000ml)"

  Scenario: Increasing a quantity past the per-product limit is refused
    Given my basket contains 5 of "Apple Juice (1000ml)"
    When I open my basket
    And I increase the quantity of "Apple Juice (1000ml)"
    Then I am told I can order only up to 5 items of this product
    And my basket shows 5 of "Apple Juice (1000ml)"

  Scenario: Removing an item removes it from the basket
    Given my basket contains 1 of "Apple Juice (1000ml)"
    And my basket contains 1 of "Banana Juice (1000ml)"
    When I open my basket
    And I remove "Apple Juice (1000ml)" from my basket
    Then "Apple Juice (1000ml)" is no longer in my basket
