# Design Document: Expense Tracker Enhancements

## Overview

This document describes the technical design for five enhancements to the Expense & Budget Visualizer SPA. The app is a single-file vanilla JS application (`js/app.js`) with a single stylesheet (`css/styles.css`) and a static `index.html`. All enhancements must stay within those three files, use no new libraries, and store new data in separate localStorage keys.

The five features are:
1. Custom Categories — user-defined categories merged with defaults
2. Monthly Summary View — per-month spending breakdown with navigation
3. Sort Transactions — client-side sort without mutating stored data
4. Spending Limit Highlight — visual budget warning on the balance display
5. Dark/Light Mode Toggle — CSS-variable-based theming with persistence

---

## Architecture

The app follows a simple MVC-like pattern:

- **Model**: module-level variables (`transactions`, `customCategories`, `spendingLimit`, `currentSort`, `selectedMonth`, `currentTheme`) backed by localStorage
- **View**: `render*` functions that read model state and update the DOM
- **Controller**: event listeners that mutate model state, persist to localStorage, then call `render()`

The top-level `render()` orchestrator is extended to call all new view functions. No reactive framework is used; every state change triggers a full re-render of affected sections.

```mermaid
flowchart TD
    Event[User Event] --> Controller[Event Listener / Controller]
    Controller --> Model[Update Model State]
    Model --> Storage[Persist to localStorage]
    Model --> Render[render()]
    Render --> renderList
    Render --> renderBalance
    Render --> renderChart
    Render --> renderMonthlySummary
    Render --> renderCategoryManager
```

---

## Components and Interfaces

### 1. Custom Categories

**New HTML elements** (injected by JS into `.form-section` or a new `<section class="categories-section">`):
- `<input id="custom-category-input">` — text input for new category name
- `<button id="add-category-btn">` — submit the new category
- `<p id="category-error" class="hidden">` — inline validation error
- `<ul id="custom-category-list">` — list of custom categories, each with a delete button

**New JS functions**:
```
loadCustomCategories() → string[]
saveCustomCategories(cats: string[]) → void
addCustomCategory(name: string) → string | null   // returns error or null
deleteCustomCategory(name: string) → void
getAllCategories() → string[]                      // DEFAULT_CATEGORIES + customCategories
renderCategoryManager() → void
populateCategoryDropdown() → void
```

**State**:
```js
let customCategories = loadCustomCategories(); // string[]
```

**Key**: `"expense-tracker-custom-categories"`

**Validation** (in `addCustomCategory`):
- Trim input; reject if empty → `"Category name cannot be empty."`
- Case-insensitive check against `getAllCategories()` → `"Category already exists."`

**Category dropdown** is repopulated on init and after every add/delete by `populateCategoryDropdown()`, which clears and rebuilds `<option>` elements from `getAllCategories()`.

**`validateForm`** is updated to check against `getAllCategories()` instead of the hardcoded `ALLOWED_CATEGORIES`.

---

### 2. Monthly Summary View

**New HTML elements** (new `<section class="summary-section hidden">`):
- `<button id="toggle-summary-btn">Monthly Summary</button>` — placed after balance section
- Inside the section: `<button id="prev-month-btn">`, `<span id="summary-month-label">`, `<button id="next-month-btn">`
- `<p id="summary-total">`, `<ul id="summary-breakdown">`

**New JS functions**:
```
getTransactionsForMonth(txs: Transaction[], year: number, month: number) → Transaction[]
renderMonthlySummary() → void
formatMonthLabel(year: number, month: number) → string  // e.g. "June 2025"
```

**State**:
```js
let summaryVisible = false;
let selectedMonth = { year: new Date().getFullYear(), month: new Date().getMonth() }; // 0-indexed
```

**Month navigation**: prev/next buttons decrement/increment `selectedMonth`, wrapping year as needed. `renderMonthlySummary()` filters `transactions` by matching `tx.timestamp` year+month, sums total, and builds per-category breakdown.

**`render()`** calls `renderMonthlySummary()` so it auto-updates on transaction add/delete.

---

### 3. Sort Transactions

**New HTML elements** (injected above `#transaction-list` inside `.list-section`):
- `<select id="sort-select">` with options:
  - `date-desc` — "Date: Newest First" (default)
  - `date-asc` — "Date: Oldest First"
  - `amount-asc` — "Amount: Low to High"
  - `amount-desc` — "Amount: High to Low"
  - `category-asc` — "Category: A–Z"

**New JS functions**:
```
getSortedTransactions(txs: Transaction[], sort: string) → Transaction[]
```

**State**:
```js
let currentSort = "date-desc";
```

**`getSortedTransactions`** returns a shallow copy (`[...txs]`) sorted by the given key — never mutates the source array. `renderList` is updated to call `getSortedTransactions(transactions, currentSort)` before rendering.

**Timestamp fallback**: existing transactions without `timestamp` sort as if they were at epoch 0 (oldest), so they appear at the bottom of date-desc and top of date-asc.

---

### 4. Spending Limit Highlight

**New HTML elements** (appended to `.balance-section`):
- `<input type="number" id="spending-limit-input" placeholder="Set spending limit">` 
- `<button id="save-limit-btn">Save</button>`
- `<p id="limit-error" class="hidden">` — inline validation error

**New JS functions**:
```
loadSpendingLimit() → number | null
saveSpendingLimit(value: number | null) → void
```

**State**:
```js
let spendingLimit = loadSpendingLimit(); // number | null
```

**Key**: `"expense-tracker-spending-limit"`

**`renderBalance`** is extended: after computing `total`, if `spendingLimit !== null && total >= spendingLimit`, it adds class `.over-budget` to `#total-balance` and appends a `⚠️ Budget exceeded!` message element. Otherwise it removes `.over-budget` and the message.

**Clear behavior**: if the input is empty on save, `spendingLimit` is set to `null`, the key is removed from localStorage, and the balance display reverts to normal.

---

### 5. Dark/Light Mode Toggle

**New HTML elements** (added to `<main>` header area, or a `<header>` wrapper):
- `<button id="theme-toggle-btn" aria-label="Toggle theme">` — displays 🌙 in light mode, ☀️ in dark mode

**New JS functions**:
```
loadTheme() → "light" | "dark"
saveTheme(theme: string) → void
applyTheme(theme: string) → void
updateChartColors(theme: string) → void
```

**State**:
```js
let currentTheme = loadTheme(); // "light" | "dark"
```

**Key**: `"expense-tracker-theme"`

**`applyTheme`** sets `document.documentElement.setAttribute("data-theme", theme)` and updates the button icon. It is called before `render()` on init to prevent flash.

**CSS variables** are defined on `:root` (light defaults) and overridden on `[data-theme="dark"]`:

```css
:root {
  --bg: #f5f6fa;
  --surface: #fff;
  --text: #1a1a2e;
  --text-muted: #555;
  --border: #d1d5db;
  --accent: #2563eb;
  --tag-bg: #e5e7eb;
  --tag-text: #6b7280;
}

[data-theme="dark"] {
  --bg: #0f172a;
  --surface: #1e293b;
  --text: #f1f5f9;
  --text-muted: #94a3b8;
  --border: #334155;
  --accent: #60a5fa;
  --tag-bg: #334155;
  --tag-text: #cbd5e1;
}
```

All existing color literals in `styles.css` are replaced with their corresponding CSS variable. Chart.js colors are updated in `renderChart` based on `currentTheme`.

---

## Data Models

### Transaction (extended)

```ts
interface Transaction {
  id: string;          // crypto.randomUUID() or fallback
  name: string;        // trimmed, non-empty
  amount: number;      // positive float
  category: string;    // member of getAllCategories()
  timestamp: string;   // ISO 8601 — new Date().toISOString(); absent on legacy records
}
```

Existing records without `timestamp` are handled gracefully: sort functions treat a missing timestamp as `"1970-01-01T00:00:00.000Z"`, and the monthly filter skips them (they won't match any month).

### Custom Categories

```ts
type CustomCategories = string[]; // stored as JSON array
```

localStorage key: `"expense-tracker-custom-categories"`  
Default: `[]`

### Spending Limit

```ts
type SpendingLimit = number | null; // stored as JSON number string, or absent
```

localStorage key: `"expense-tracker-spending-limit"`  
Default: `null` (key absent)

### Theme

```ts
type Theme = "light" | "dark"; // stored as plain string
```

localStorage key: `"expense-tracker-theme"`  
Default: `"light"` (key absent → light)

### Sort State

Not persisted. Resets to `"date-desc"` on every page load.

### Monthly Summary State

Not persisted. Resets to current month on every page load.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Category add round-trip

*For any* valid (non-empty, non-duplicate) category name, after calling `addCustomCategory(name)`, the name should appear in `getAllCategories()`, in the `customCategories` array, in localStorage under `"expense-tracker-custom-categories"`, and as an `<option>` in the category dropdown.

**Validates: Requirements 1.2, 1.4**

---

### Property 2: Category load on init

*For any* array of custom category names stored in localStorage under `"expense-tracker-custom-categories"`, after calling `loadCustomCategories()`, `getAllCategories()` should return exactly `DEFAULT_CATEGORIES` concatenated with those stored names.

**Validates: Requirements 1.3**

---

### Property 3: Whitespace/empty category rejected

*For any* string composed entirely of whitespace characters (including the empty string), calling `addCustomCategory` with that string should return a non-null error message and leave `customCategories` unchanged.

**Validates: Requirements 1.5**

---

### Property 4: Duplicate category rejected

*For any* category name already present in `getAllCategories()` (compared case-insensitively), calling `addCustomCategory` with any case variation of that name should return a non-null error message and leave `customCategories` unchanged.

**Validates: Requirements 1.6**

---

### Property 5: Delete category removes from list and storage

*For any* custom category name that exists in `customCategories`, after calling `deleteCustomCategory(name)`, the name should not appear in `getAllCategories()` and should not appear in the value stored in localStorage under `"expense-tracker-custom-categories"`.

**Validates: Requirements 1.8**

---

### Property 6: Delete category does not mutate transactions

*For any* set of transactions where one or more have a category matching a custom category, after calling `deleteCustomCategory` for that category, every transaction's `category` field should remain exactly as it was before the deletion.

**Validates: Requirements 1.9**

---

### Property 7: Monthly total correctness

*For any* array of transactions and any `(year, month)` pair, `getTransactionsForMonth(transactions, year, month)` summed should equal the sum of amounts of all transactions whose `timestamp` falls within that calendar month.

**Validates: Requirements 2.2, 2.7**

---

### Property 8: Monthly category breakdown correctness

*For any* array of transactions and any selected month, the per-category breakdown rendered by `renderMonthlySummary` should show exactly the categories present in that month's transactions, each with the correct summed amount.

**Validates: Requirements 2.3**

---

### Property 9: Month navigation round-trip

*For any* `selectedMonth` value, navigating to the previous month and then to the next month should return `selectedMonth` to its original `(year, month)` value.

**Validates: Requirements 2.5, 2.6**

---

### Property 10: Sort correctness

*For any* non-empty array of transactions and any valid sort key (`date-desc`, `date-asc`, `amount-asc`, `amount-desc`, `category-asc`), `getSortedTransactions(txs, sort)` should return an array where every adjacent pair satisfies the ordering relation for that sort key.

**Validates: Requirements 3.2, 3.3, 3.4, 3.5**

---

### Property 11: Sort does not mutate source array

*For any* array of transactions and any sort key, calling `getSortedTransactions(txs, sort)` should not change the order or contents of the original `txs` array.

**Validates: Requirements 3.6**

---

### Property 12: Spending limit persistence round-trip

*For any* positive numeric value `v`, calling `saveSpendingLimit(v)` followed by `loadSpendingLimit()` should return `v`. Calling `saveSpendingLimit(null)` followed by `loadSpendingLimit()` should return `null`.

**Validates: Requirements 4.2, 4.3**

---

### Property 13: Budget warning state matches total vs limit

*For any* array of transactions and any spending limit value (or null), after `renderBalance` runs: if `total >= limit` the balance element should have the `.over-budget` class; if `total < limit` or `limit` is null the `.over-budget` class should be absent.

**Validates: Requirements 4.4, 4.5**

---

### Property 14: Invalid spending limit rejected

*For any* input value that is non-numeric, zero, or negative, the save-limit handler should display a validation error and leave the stored spending limit unchanged.

**Validates: Requirements 4.8**

---

### Property 15: Theme toggle applies and persists

*For any* current theme value, activating the theme toggle should switch `document.documentElement`'s `data-theme` attribute to the opposite theme, update the button icon accordingly, and store the new theme in localStorage under `"expense-tracker-theme"`.

**Validates: Requirements 5.2, 5.4, 5.7**

---

### Property 16: Theme init from storage

*For any* theme value stored in localStorage under `"expense-tracker-theme"` (including the absent-key case which defaults to `"light"`), calling `applyTheme(loadTheme())` before render should set `data-theme` on `<html>` to that value.

**Validates: Requirements 5.5, 5.6**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `localStorage.getItem` returns `null` | All `load*` functions return safe defaults (`[]`, `null`, `"light"`) |
| `JSON.parse` throws on corrupt data | Wrapped in try/catch; returns safe default and logs a warning |
| `Chart` global not loaded (CDN failure) | `renderChart` guards with `typeof Chart === "undefined"` check |
| Transaction without `timestamp` | Sort treats missing timestamp as `"1970-01-01T00:00:00.000Z"`; monthly filter skips the record |
| Empty transaction list for selected month | `renderMonthlySummary` shows "No spending data for [month]." message |
| Spending limit input is empty on save | Treated as clear: removes key from localStorage, sets `spendingLimit = null` |
| Non-positive/non-numeric spending limit | Inline error shown; stored value unchanged |
| Empty/whitespace category name | Inline error shown; `customCategories` unchanged |
| Duplicate category name (case-insensitive) | Inline error shown; `customCategories` unchanged |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. They are complementary:
- **Unit tests** cover specific examples, initialization behavior, DOM presence checks, and edge cases
- **Property tests** verify universal correctness across randomly generated inputs

### Property-Based Testing Library

Use **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript). It is a mature, well-documented PBT library with no runtime dependencies beyond the test environment.

Each property test must run a minimum of **100 iterations**.

Each property test must include a comment tag in the format:
```
// Feature: expense-tracker-enhancements, Property N: <property_text>
```

Each correctness property must be implemented by exactly one property-based test.

### Unit Test Coverage

Focus unit tests on:
- DOM presence checks (sort select exists with correct options, theme button exists, summary toggle exists, limit input exists)
- Initialization defaults (`currentSort === "date-desc"`, `selectedMonth` equals current month, `currentTheme === "light"` when no key stored)
- Integration: form submit with custom category succeeds; delete transaction updates summary
- Edge cases: empty transaction list renders empty state; missing timestamp falls back gracefully; clearing limit removes warning

### Property Test Coverage

| Test | Property | Arbitraries |
|---|---|---|
| Category add round-trip | P1 | `fc.string({ minLength: 1 })` filtered to non-whitespace, non-duplicate |
| Category load on init | P2 | `fc.array(fc.string({ minLength: 1 }))` |
| Whitespace category rejected | P3 | `fc.string()` mapped to whitespace-only strings |
| Duplicate category rejected | P4 | Pick random existing category, vary case |
| Delete removes from list/storage | P5 | `fc.array(fc.string())` for custom cats, pick one to delete |
| Delete does not mutate transactions | P6 | `fc.array(transactionArb)` with category from custom list |
| Monthly total correctness | P7 | `fc.array(transactionArb)`, `fc.integer({min:2020,max:2030})`, `fc.integer({min:0,max:11})` |
| Monthly breakdown correctness | P8 | Same as P7 |
| Month navigation round-trip | P9 | `fc.record({year: fc.integer({min:2000,max:2100}), month: fc.integer({min:0,max:11})})` |
| Sort correctness | P10 | `fc.array(transactionArb, {minLength:2})`, `fc.constantFrom(...sortKeys)` |
| Sort no mutation | P11 | `fc.array(transactionArb)`, `fc.constantFrom(...sortKeys)` |
| Spending limit round-trip | P12 | `fc.float({min:0.01, max:1e6})` |
| Budget warning state | P13 | `fc.array(transactionArb)`, `fc.option(fc.float({min:0.01}))` |
| Invalid limit rejected | P14 | `fc.oneof(fc.constant(""), fc.constant("abc"), fc.float({max:0}))` |
| Theme toggle applies/persists | P15 | `fc.constantFrom("light", "dark")` as initial theme |
| Theme init from storage | P16 | `fc.constantFrom("light", "dark", null)` as stored value |
