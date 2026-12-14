# Requirements: sign in with email and password

Source: SAMPLE-101 (example)  ·  Platforms: Android, iOS

## Goal
A returning user signs in with email and password and reaches the home screen.

## Out of scope
- Password reset, sign-up and social sign-in.

## Requirements
| Id | Requirement (EARS) | Ticket AC | Risk |
|---|---|---|---|
| R1 | WHEN a registered user enters a valid email and password and taps Sign in THE app SHALL show the home screen with the user's first name | AC1 | high |
| R2 | IF the password is wrong THEN THE app SHALL stay on the sign-in screen and show "Email or password is incorrect" | AC2 | high |
| R3 | WHILE either field is empty THE app SHALL keep Sign in disabled | AC3 | medium |
| R4 | IF the device has no network THEN THE app SHALL show "You're offline" and keep the entered email | AC4 | medium |

## Open questions
- Does the account lock after repeated wrong passwords, and after how many?
