# Implementation Plan: Expense Tracker Enhancements

## Overview

Implement five enhancements to the Expense & Budget Visualizer SPA across three files only: `index.html`, `css/styles.css`, and `js/app.js`. CSS variable foundations and HTML structure come first, then JS logic for each feature, then tests.

## Tasks

- [x] 1. Add CSS variables and dark theme overrides to styles.css
  - Define all CSS variables on `:root` (light defaults): `--bg`, `--surface`, `--text`, `--text-muted`, `--border`, `--accent`, `--tag-bg`, `--tag-text`
  - Add `[data-theme="dark"]` block overriding all variables with dark values
  - Replace all existing color literals in `styles.css` with their corresponding CSS variable
  - Add `.over-budget` rule (e.g. `color: var(--danger, #dc2626); font-weight: bold`)
  - Add `.hidden` utility class if not already present (`display: none`)
  - _Requirements: 5.2, 5.3_

- [x] 2. Add all new HTML elements to index.html
  - [x] 2.1 Add theme toggle button to the header area
    - `<button id="theme-toggle-btn" aria-label="Toggle theme">` displaying 🌙/☀️
    - _Requirements: 5.1, 5.7_
  - [x] 2.2 Add custom categories section
    - New `<section class="categories-section">` with `#custom-category-input`, `#add-category-btn`, `#category-error`, `#custom-category-list`
    - _Requirements: 1.1, 1.7_
  - [x] 2.3 Add monthly summary section and toggle
    - `<button id="toggle-summary-btn">Monthly Summary</button>` after balance section
    - New `<section class="summary-section hidden">` containing `#prev-month-btn`, `#summary-month-label`, `#next-month-btn`, `#summary-total`, `#summary-breakdown`
    - _Requirements: 2.1, 2.4_
  - [x] 2.4 Add sort control above transaction list
    - `<select id="sort-select">` with options: `date-desc` (Date: Newest First), `date-asc` (Date: Oldest First), `amount-asc` (Amount: Low to High), `amount-desc` (Amount: High to Low), `category-asc` (Category: A–Z)
    - _Requirements: 3.1, 3.9_
  - [x] 2.5 Add spending limit controls to balance section
    - `<input type="number" id="spending-limit-input" placeholder="Set spending limit">`, `<button id="save-limit-btn">Save</button>`, `<p id="limit-error" class="hidden">`
    - _Requirements: 4.1_

- [x] 3. Implement Dark/Light Mode Toggle in js/app.js
  - [x] 3.1 Implement `loadTheme()`, `saveTheme()`, `applyTheme()`, `updateChartColors()`
    - `loadTheme()` reads `"expense-tracker-theme"` from localStorage, defaults to `"light"`
    - `applyTheme(theme)` sets `document.documentElement.setAttribute("data-theme", theme)` and updates `#theme-toggle-btn` icon (🌙 for light, ☀️ for dark)
    - `saveTheme(theme)` writes to localStorage
    - `updateChartColors(theme)` updates Chart.js dataset colors based on theme; called from `renderChart`
    - Add `let currentTheme = loadTheme()` state variable
    - Call `applyTheme(currentTheme)` before `render()` on init
    - _Requirements: 5.1, 5.2, 5.4, 5.5, 5.6, 5.7_
  - [x] 3.2 Wire `#theme-toggle-btn` click event
    - Toggle `currentTheme` between `"light"` and `"dark"`, call `saveTheme`, `applyTheme`, and re-render chart
    - _Requirements: 5.2, 5.4_
  - [ ]* 3.3 Write property test for theme toggle applies and persists (Property 15)
    - **Property 15: Theme toggle applies and persists**
    - **Validates: Requirements 5.2, 5.4, 5.7**
  - [ ]* 3.4 Write property test for theme init from storage (Property 16)
    - **Property 16: Theme init from storage**
    - **Validates: Requirements 5.5, 5.6**

- [x] 4. Implement Custom Categories in js/app.js
  - [x] 4.1 Implement `loadCustomCategories()`, `saveCustomCategories()`, `getAllCategories()`
    - `loadCustomCategories()` reads `"expense-tracker-custom-categories"` from localStorage (JSON array), defaults to `[]`, wraps `JSON.parse` in try/catch
    - `getAllCategories()` returns `[...DEFAULT_CATEGORIES, ...customCategories]`
    - Add `let customCategories = loadCustomCategories()` state variable
    - _Requirements: 1.3_
  - [x] 4.2 Implement `addCustomCategory(name)` and `deleteCustomCategory(name)`
    - `addCustomCategory`: trim input, reject empty/whitespace with error string, reject case-insensitive duplicate against `getAllCategories()`, push to `customCategories`, call `saveCustomCategories`
    - `deleteCustomCategory`: remove from `customCategories`, call `saveCustomCategories`
    - _Requirements: 1.2, 1.5, 1.6, 1.8_
  - [x] 4.3 Implement `renderCategoryManager()` and `populateCategoryDropdown()`
    - `renderCategoryManager()` renders `#custom-category-list` with one `<li>` per custom category, each with a delete button
    - `populateCategoryDropdown()` clears and rebuilds `<option>` elements in the category `<select>` from `getAllCategories()`
    - Call `renderCategoryManager()` from `render()`; call `populateCategoryDropdown()` on init and after every add/delete
    - _Requirements: 1.4, 1.7, 1.8_
  - [x] 4.4 Update `validateForm()` to use `getAllCategories()` instead of hardcoded `ALLOWED_CATEGORIES`
    - _Requirements: 1.3_
  - [x] 4.5 Wire `#add-category-btn` click and `#custom-category-list` delete button events
    - On add: call `addCustomCategory`, show `#category-error` on error or clear it and re-render on success
    - On delete: call `deleteCustomCategory`, re-render
    - _Requirements: 1.2, 1.4, 1.8_
  - [ ]* 4.6 Write property test for category add round-trip (Property 1)
    - **Property 1: Category add round-trip**
    - **Validates: Requirements 1.2, 1.4**
  - [ ]* 4.7 Write property test for category load on init (Property 2)
    - **Property 2: Category load on init**
    - **Validates: Requirements 1.3**
  - [ ]* 4.8 Write property test for whitespace/empty category rejected (Property 3)
    - **Property 3: Whitespace/empty category rejected**
    - **Validates: Requirements 1.5**
  - [ ]* 4.9 Write property test for duplicate category rejected (Property 4)
    - **Property 4: Duplicate category rejected**
    - **Validates: Requirements 1.6**
  - [ ]* 4.10 Write property test for delete category removes from list and storage (Property 5)
    - **Property 5: Delete category removes from list and storage**
    - **Validates: Requirements 1.8**
  - [ ]* 4.11 Write property test for delete category does not mutate transactions (Property 6)
    - **Property 6: Delete category does not mutate transactions**
    - **Validates: Requirements 1.9**

- [ ] 5. Checkpoint — Ensure custom categories and theme features work
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Sort Transactions in js/app.js
  - [x] 6.1 Add `timestamp` to `addTransaction()` and extend Transaction model
    - Set `timestamp: new Date().toISOString()` on every new transaction object
    - _Requirements: 3.5_
  - [x] 6.2 Implement `getSortedTransactions(txs, sort)`
    - Returns `[...txs]` sorted by the given key; treats missing `timestamp` as `"1970-01-01T00:00:00.000Z"`
    - Supports all five sort keys: `date-desc`, `date-asc`, `amount-asc`, `amount-desc`, `category-asc`
    - Add `let currentSort = "date-desc"` state variable
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6_
  - [x] 6.3 Update `renderList()` to call `getSortedTransactions(transactions, currentSort)` before rendering
    - _Requirements: 3.2, 3.7, 3.8_
  - [x] 6.4 Wire `#sort-select` change event
    - Update `currentSort`, call `renderList()`
    - _Requirements: 3.2, 3.9_
  - [ ]* 6.5 Write property test for sort correctness (Property 10)
    - **Property 10: Sort correctness**
    - **Validates: Requirements 3.2, 3.3, 3.4, 3.5**
  - [ ]* 6.6 Write property test for sort does not mutate source array (Property 11)
    - **Property 11: Sort does not mutate source array**
    - **Validates: Requirements 3.6**

- [x] 7. Implement Monthly Summary View in js/app.js
  - [x] 7.1 Implement `getTransactionsForMonth(txs, year, month)` and `formatMonthLabel(year, month)`
    - `getTransactionsForMonth` filters by matching `tx.timestamp` year+month (0-indexed); skips records without `timestamp`
    - `formatMonthLabel` returns a human-readable string e.g. `"June 2025"`
    - Add `let summaryVisible = false` and `let selectedMonth = { year, month }` state variables defaulting to current month
    - _Requirements: 2.2, 2.9_
  - [x] 7.2 Implement `renderMonthlySummary()`
    - If `!summaryVisible`, hide `.summary-section` and return early
    - Show `.summary-section`, set `#summary-month-label` via `formatMonthLabel`
    - Filter transactions, sum total, build per-category breakdown in `#summary-breakdown`
    - Show "No spending data for [month]." if no transactions match
    - _Requirements: 2.2, 2.3, 2.8_
  - [x] 7.3 Extend `render()` to call `renderMonthlySummary()`
    - _Requirements: 2.7_
  - [x] 7.4 Wire `#toggle-summary-btn`, `#prev-month-btn`, `#next-month-btn` events
    - Toggle: flip `summaryVisible`, call `renderMonthlySummary()`
    - Prev/next: decrement/increment `selectedMonth` with year wrap, call `renderMonthlySummary()`
    - _Requirements: 2.1, 2.5, 2.6_
  - [ ]* 7.5 Write property test for monthly total correctness (Property 7)
    - **Property 7: Monthly total correctness**
    - **Validates: Requirements 2.2, 2.7**
  - [ ]* 7.6 Write property test for monthly category breakdown correctness (Property 8)
    - **Property 8: Monthly category breakdown correctness**
    - **Validates: Requirements 2.3**
  - [ ]* 7.7 Write property test for month navigation round-trip (Property 9)
    - **Property 9: Month navigation round-trip**
    - **Validates: Requirements 2.5, 2.6**

- [x] 8. Implement Spending Limit Highlight in js/app.js
  - [x] 8.1 Implement `loadSpendingLimit()` and `saveSpendingLimit(value)`
    - `loadSpendingLimit()` reads `"expense-tracker-spending-limit"` from localStorage, returns parsed number or `null`
    - `saveSpendingLimit(null)` removes the key; `saveSpendingLimit(v)` stores the number
    - Add `let spendingLimit = loadSpendingLimit()` state variable; populate `#spending-limit-input` on init
    - _Requirements: 4.2, 4.3_
  - [x] 8.2 Extend `renderBalance()` to apply `.over-budget` class and warning message
    - If `spendingLimit !== null && total >= spendingLimit`: add `.over-budget` to `#total-balance`, append `⚠️ Budget exceeded!` element
    - Otherwise: remove `.over-budget` and the warning element
    - _Requirements: 4.4, 4.5, 4.6_
  - [x] 8.3 Wire `#save-limit-btn` click event
    - Validate input: reject non-numeric, zero, or negative values with `#limit-error`
    - On empty input: call `saveSpendingLimit(null)`, clear error, re-render balance
    - On valid input: call `saveSpendingLimit(value)`, clear error, re-render balance
    - _Requirements: 4.1, 4.7, 4.8_
  - [ ]* 8.4 Write property test for spending limit persistence round-trip (Property 12)
    - **Property 12: Spending limit persistence round-trip**
    - **Validates: Requirements 4.2, 4.3**
  - [ ]* 8.5 Write property test for budget warning state matches total vs limit (Property 13)
    - **Property 13: Budget warning state matches total vs limit**
    - **Validates: Requirements 4.4, 4.5**
  - [ ]* 8.6 Write property test for invalid spending limit rejected (Property 14)
    - **Property 14: Invalid spending limit rejected**
    - **Validates: Requirements 4.8**

- [x] 9. Final checkpoint — Verify all five features work end-to-end
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- CSS/HTML changes (tasks 1–2) are ordered before JS logic to avoid referencing missing elements
- Each task references specific requirements for traceability
- Property tests use fast-check with a minimum of 100 iterations each
- Sort state and monthly summary state are not persisted; they reset to defaults on page load
