# Implementation Plan: Browser Local Storage Expense Tracker

## Overview

Build a single-page expense tracker using plain HTML, CSS, and Vanilla JavaScript. No build step or test framework required. All state is persisted in `localStorage` under one JSON key. The implementation follows a minimal MVC-like pattern with a single `render()` orchestrator.

## Tasks

- [x] 1. Create the HTML skeleton (`index.html`)
  - Add `<!DOCTYPE html>` boilerplate with `<head>` linking `css/styles.css`
  - Add `#transaction-form` with fields `#item-name`, `#amount`, `#category` (select with Food/Transport/Fun options) and a submit button
  - Add `#form-error` inline error container (hidden by default)
  - Add `#total-balance` display element
  - Add `#transaction-list` container
  - Add `<canvas id="spending-chart">`
  - Load Chart.js via CDN `<script>` before `js/app.js`
  - _Requirements: 1.1, 2.1, 4.1, 5.4_

- [x] 2. Add base styles (`css/styles.css`)
  - Style the form, balance display, transaction list, and chart canvas
  - Make the transaction list scrollable (overflow-y)
  - Style each transaction list item to show name, amount, category, and delete button inline
  - Add a hidden utility class for `#form-error`
  - _Requirements: 2.1, 2.2_

- [x] 3. Implement storage and data helpers (`js/app.js`)
  - [x] 3.1 Implement `loadFromStorage()` — reads `"expense-tracker-transactions"` key, parses JSON, returns `[]` on missing key or parse error
    - _Requirements: 6.1, 6.2_
  - [x] 3.2 Implement `saveToStorage(transactions)` — serializes array to JSON and writes to the same key
    - _Requirements: 6.2_
  - [x] 3.3 Implement `generateId()` — uses `crypto.randomUUID()` with `Date.now()+Math.random()` fallback
  - [x] 3.4 Implement `groupByCategory(transactions)` — returns `Record<string, number>` summing amounts per category
    - _Requirements: 5.1_

- [x] 4. Implement model mutations (`js/app.js`)
  - [x] 4.1 Declare the in-memory `transactions` array, initialized via `loadFromStorage()`
  - [x] 4.2 Implement `validateForm(name, amount, category)` — returns `null` if valid, error string otherwise (empty name, non-positive or non-numeric amount, category not in allowed list)
    - _Requirements: 1.3_
  - [x] 4.3 Implement `addTransaction(name, amount, category)` — creates a `{ id, name, amount, category }` object, pushes to `transactions`, returns the new transaction
    - _Requirements: 1.2_
  - [x] 4.4 Implement `deleteTransaction(id)` — filters `transactions` in place by removing the matching id
    - _Requirements: 3.1_

- [x] 5. Implement view functions (`js/app.js`)
  - [x] 5.1 Implement `renderBalance(transactions)` — sums all amounts and writes to `#total-balance`
    - _Requirements: 4.1, 4.2_
  - [x] 5.2 Implement `renderList(transactions)` — clears and repopulates `#transaction-list`; renders each item with name, amount, category, and a delete button (`data-id` attribute); shows empty-state message when array is empty
    - _Requirements: 2.1, 2.2, 2.3_
  - [x] 5.3 Implement `renderChart(transactions)` — calls `groupByCategory`, updates or creates a Chart.js pie chart on `#spending-chart`; guards with `typeof Chart !== 'undefined'`; shows placeholder text when no transactions exist
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  - [x] 5.4 Implement `render()` — calls `renderList`, `renderBalance`, and `renderChart` in sequence
    - _Requirements: 1.4, 3.2, 4.2, 5.2_

- [x] 6. Wire up event listeners and initialize (`js/app.js`)
  - [x] 6.1 Add `submit` listener on `#transaction-form`: call `validateForm`, show/hide `#form-error`, on valid input call `addTransaction` → `saveToStorage` → `render`, then reset the form
    - _Requirements: 1.2, 1.3, 1.4_
  - [x] 6.2 Add delegated `click` listener on `#transaction-list`: detect delete button clicks via `data-id`, call `deleteTransaction` → `saveToStorage` → `render`
    - _Requirements: 3.1, 3.2_
  - [x] 6.3 Call `render()` on page load to restore full UI state from storage
    - _Requirements: 6.1_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Open `index.html` in a browser and verify: add a transaction, see it in the list and chart, delete it, refresh the page and confirm data persists.
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- No build step or test framework setup is required (NFR-1)
- Each task references specific requirements for traceability
- The single `render()` call after every mutation keeps UI always consistent with the model
