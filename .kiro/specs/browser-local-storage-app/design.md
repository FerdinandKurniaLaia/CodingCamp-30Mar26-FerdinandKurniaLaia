# Design Document: Browser Local Storage Expense Tracker

## Overview

A single-page, client-side expense tracker built with plain HTML, CSS, and Vanilla JavaScript. There is no build step, no backend, and no account system. All state lives in the browser's `localStorage` under a single JSON key. The app renders a transaction form, a scrollable transaction list, a running balance, and a Chart.js pie chart — all kept in sync through a simple event-driven update cycle.

## Architecture

The app follows a minimal MVC-like pattern entirely within one JS file:

- **Model** — the in-memory `transactions` array, serialized to/from `localStorage`
- **View** — DOM manipulation functions that re-render the list, balance, and chart
- **Controller** — event listeners on the form and list that call model mutations then trigger view updates

Every mutation follows the same flow:

```
User Action → mutate transactions[] → saveToStorage() → render()
```

`render()` is a single top-level function that calls all three view updaters, keeping the UI always consistent with the model.

```mermaid
flowchart TD
    A[Page Load] --> B[loadFromStorage]
    B --> C[render]
    C --> D[renderList]
    C --> E[renderBalance]
    C --> F[renderChart]
    G[Form Submit] --> H[validateForm]
    H -->|valid| I[addTransaction]
    I --> J[saveToStorage]
    J --> C
    K[Delete Click] --> L[deleteTransaction]
    L --> J
```

## Components and Interfaces

### File Structure

```
/
├── index.html
├── css/
│   └── styles.css
└── js/
    └── app.js
```

### index.html

- Transaction form (`#transaction-form`) with fields: `#item-name`, `#amount`, `#category`
- Inline validation error container (`#form-error`)
- Balance display (`#total-balance`)
- Transaction list (`#transaction-list`)
- Chart canvas (`#spending-chart`)
- Chart.js loaded via CDN `<script>` tag

### js/app.js — Key Function Signatures

```js
// Storage
function loadFromStorage(): Transaction[]
function saveToStorage(transactions: Transaction[]): void

// Model mutations
function addTransaction(name: string, amount: number, category: string): Transaction
function deleteTransaction(id: string): void

// Validation
function validateForm(name: string, amount: string, category: string): string | null
// returns null if valid, or an error message string

// View
function render(): void
function renderList(transactions: Transaction[]): void
function renderBalance(transactions: Transaction[]): void
function renderChart(transactions: Transaction[]): void

// Helpers
function generateId(): string
function groupByCategory(transactions: Transaction[]): Record<string, number>
```

### Event Listeners

| Event | Target | Handler |
|---|---|---|
| `submit` | `#transaction-form` | validate → addTransaction → saveToStorage → render |
| `click` | `#transaction-list` (delegated) | deleteTransaction → saveToStorage → render |

## Data Models

### Transaction

```js
{
  id: string,        // UUID-like, generated via crypto.randomUUID() or Date.now() fallback
  name: string,      // non-empty item name
  amount: number,    // positive number (stored as float)
  category: string   // one of: "Food" | "Transport" | "Fun"
}
```

### localStorage Schema

```
Key:   "expense-tracker-transactions"
Value: JSON.stringify(Transaction[])
```

Example:
```json
[
  { "id": "abc123", "name": "Coffee", "amount": 4.50, "category": "Food" }
]
```

On load, if the key is absent or the value fails `JSON.parse`, the app initializes with an empty array.


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Validation rejects invalid inputs

*For any* combination of form field values where at least one field is empty, amount is non-positive, or category is not one of the allowed values, `validateForm` should return a non-null error string; and for any combination where all fields are valid, it should return `null`.

**Validates: Requirements 1.2**

### Property 2: Rendered list items contain required fields

*For any* non-empty array of transactions, every item rendered into the transaction list should contain the transaction's name, formatted amount, and category.

**Validates: Requirements 2.1, 3.1**

### Property 3: Balance equals sum of amounts

*For any* array of transactions, the value rendered as the total balance should equal the arithmetic sum of all transaction amounts.

**Validates: Requirements 4.1, 4.2, 3.2**

### Property 4: Category grouping is correct

*For any* array of transactions, `groupByCategory` should return an object where each key is a category present in the array and each value equals the sum of amounts for transactions in that category, with no extra keys.

**Validates: Requirements 5.1, 5.2**

### Property 5: Storage round-trip preserves data

*For any* array of `Transaction` objects, calling `saveToStorage` followed by `loadFromStorage` should return an array that is deeply equal to the original.

**Validates: Requirements 6.1, 6.2, 6.3, 1.3**

## Error Handling

| Scenario | Behavior |
|---|---|
| `localStorage` key absent on load | Initialize with `[]` |
| `JSON.parse` throws on load | Catch, log warning, initialize with `[]` |
| `crypto.randomUUID` unavailable | Fall back to `Date.now() + Math.random()` string |
| Amount field is non-numeric or ≤ 0 | `validateForm` returns error message; form not submitted |
| Any required field empty | `validateForm` returns error message; form not submitted |
| Category not in allowed list | `validateForm` returns error message |
| Chart.js not loaded (CDN failure) | `renderChart` guards with `typeof Chart !== 'undefined'` check; chart area shows fallback text |

## Testing Strategy

### Unit Tests

Focus on specific examples, edge cases, and integration points:

- `validateForm("")` returns an error (empty name)
- `validateForm("Coffee", "-1", "Food")` returns an error (negative amount)
- `validateForm("Coffee", "4.50", "Food")` returns `null` (valid)
- `loadFromStorage` returns `[]` when key is absent
- `loadFromStorage` returns `[]` when stored value is malformed JSON
- `groupByCategory([])` returns `{}`
- Empty transaction list renders the empty-state message
- Chart placeholder is shown when transactions array is empty

### Property-Based Tests

Use a property-based testing library (e.g., **fast-check** for JavaScript) with a minimum of **100 iterations per property**.

Each test must be tagged with a comment in this format:
`// Feature: browser-local-storage-app, Property {N}: {property_text}`

**Property 1 — Validation rejects invalid inputs**
Generate random combinations of blank/whitespace names, non-positive amounts, and invalid categories. Assert `validateForm` returns a non-null string. Also generate valid triples and assert it returns `null`.
`// Feature: browser-local-storage-app, Property 1: validateForm rejects invalid inputs`

**Property 2 — Rendered list items contain required fields**
Generate random arrays of valid transactions, call `renderList`, then query the resulting DOM. Assert every rendered item contains the transaction name, amount, and category.
`// Feature: browser-local-storage-app, Property 2: rendered list items contain required fields`

**Property 3 — Balance equals sum of amounts**
Generate random arrays of valid transactions, call `renderBalance`, then read the displayed text. Assert it equals the sum of all amounts.
`// Feature: browser-local-storage-app, Property 3: balance equals sum of amounts`

**Property 4 — Category grouping is correct**
Generate random arrays of valid transactions, call `groupByCategory`. Assert each category key maps to the correct sum and no extra keys exist.
`// Feature: browser-local-storage-app, Property 4: category grouping is correct`

**Property 5 — Storage round-trip preserves data**
Generate random arrays of valid `Transaction` objects, call `saveToStorage` then `loadFromStorage`. Assert deep equality with the original array.
`// Feature: browser-local-storage-app, Property 5: storage round-trip preserves data`
