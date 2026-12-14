@sign-in @regression
Feature: Sign in with email and password
  A returning user signs in and reaches the home screen. Spec: .kiro/specs/sample-sign-in

  @signed-in
  Scenario: A registered user signs in and sees the home screen [valid-user]
    Given the app is launched as a new user
    And I use test data "valid-user"
    When I sign in with the test data
    Then I see the home screen with my greeting

  Scenario Outline: Sign-in is refused for wrong credentials [<dataId>]
    Given the app is launched as a new user
    And I use test data "<dataId>"
    When I sign in with the test data
    Then I stay on sign in and see the expected error

    Examples:
      | dataId         |
      | wrong-password |
      | unknown-email  |

  @smoke
  Scenario Outline: Sign in stays disabled while a field is empty [<field>]
    Given the app is launched as a new user
    When I enter only the "<field>"
    Then Sign in is disabled

    Examples:
      | field    |
      | email    |
      | password |
      | nothing  |

  @manual
  Scenario: Sign-in screen is usable at the largest font size
    Given the app is launched as a new user
