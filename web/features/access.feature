@R-WEB-AUTHZ-01
Feature: Access control
  As URG
  I want pages that need an account to be closed to guests
  So that customer and admin functions are not exposed

  Scenario Outline: A guest cannot open <page>
    Given I am a guest
    When I open "<path>"
    Then I am told "<message>"

    Examples:
      | page                         | path               | message                          |
      | the checkout address step    | /#/address/select  | Please login to view this page   |
      | the administration page      | /#/administration  | not allowed to access this page  |

  @R-WEB-LOGIN-01
  Scenario: An unknown account cannot log in
    Given I am a guest
    When I log in as "nobody-here@urg-test.example" with password "Wrong-pass-1!"
    Then I am told "Invalid email or password"
