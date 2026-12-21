@R-WEB-CHECKOUT-01
Feature: Checkout
  As a customer of the URG Web Store
  I want to pay for my basket and get an order confirmation
  So that I know my order has been placed

  Background:
    Given I am a logged-in customer
    And my basket contains 1 of "Apple Juice (1000ml)"
    And I have a saved delivery address for "Thandi Test"

  Scenario: A customer completes a purchase from basket to order confirmation
    Given I have a saved payment card for "Thandi Test"
    When I go to checkout from my basket
    And I choose the delivery address for "Thandi Test"
    And I choose "Standard Delivery"
    And I pay with the card ending in "1111"
    And I place the order
    Then I see the order confirmation
    And my basket is empty

  Scenario: The payment step cannot be reached without choosing an address
    When I go to checkout from my basket
    Then I cannot continue to payment
