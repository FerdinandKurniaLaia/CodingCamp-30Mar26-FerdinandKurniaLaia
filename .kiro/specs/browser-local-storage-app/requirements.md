# Requirements Document

## Introduction

A client-side expense tracker web app built with HTML, CSS, and Vanilla JavaScript. Users can log transactions with a name, amount, and category, view a scrollable transaction list, see their total balance, and visualize spending by category in a pie chart. All data is persisted in the browser's Local Storage — no backend or account required.

## Glossary

- **App**: The expense tracker web application running in the browser.
- **Transaction**: A single financial record with an item name, amount, and category.
- **Category**: A label assigned to a Transaction — one of: Food, Transport, or Fun.
- **Balance**: The running total calculated as the sum of all Transaction amounts.
- **Storage**: The browser's Local Storage API used to persist all app data.
- **Chart**: A pie chart visualizing total spending grouped by Category.

---

## Requirements

### Requirement 1: Add a Transaction

**User Story:** As a user, I want to fill out a form and add a transaction, so that I can record my spending.

#### Acceptance Criteria

1. THE App SHALL provide a form with fields for: Item Name (text), Amount (positive number), and Category (one of: Food, Transport, Fun).
2. WHEN the user submits the form with all fields filled and valid, THE App SHALL add the Transaction to the list and persist it in Storage.
3. IF the user submits the form with any field missing or invalid, THEN THE App SHALL display a validation error and prevent saving.
4. WHEN a Transaction is saved, THE App SHALL update the transaction list, Balance, and Chart without requiring a page reload.

---

### Requirement 2: View Transaction List

**User Story:** As a user, I want to see all my transactions in a scrollable list, so that I can review what I've recorded.

#### Acceptance Criteria

1. THE App SHALL display all stored Transactions in a scrollable list.
2. WHILE the transaction list is displayed, THE App SHALL show each Transaction's item name, amount, and category.
3. WHEN no Transactions exist in Storage, THE App SHALL display an empty-state message prompting the user to add a transaction.

---

### Requirement 3: Delete a Transaction

**User Story:** As a user, I want to delete a transaction, so that I can remove incorrect or unwanted entries.

#### Acceptance Criteria

1. WHEN the user activates the delete control on a Transaction, THE App SHALL remove that Transaction from Storage and from the list.
2. WHEN a Transaction is deleted, THE App SHALL update the Balance and Chart immediately.

---

### Requirement 4: Total Balance

**User Story:** As a user, I want to see my total balance at the top of the page, so that I know my overall spending at a glance.

#### Acceptance Criteria

1. THE App SHALL display the total Balance at the top of the page, calculated as the sum of all Transaction amounts.
2. WHEN Transactions are added or deleted, THE App SHALL recalculate and re-render the Balance immediately.

---

### Requirement 5: Spending Chart

**User Story:** As a user, I want to see a pie chart of my spending by category, so that I can understand where my money is going.

#### Acceptance Criteria

1. THE App SHALL render a pie Chart grouping total Transaction amounts by Category.
2. WHEN Transactions are added or deleted, THE App SHALL update the Chart to reflect the current data.
3. WHEN no Transactions exist, THE App SHALL display a placeholder message in place of the Chart.
4. THE App SHALL render the Chart using a charting library such as Chart.js.

---

### Requirement 6: Data Persistence

**User Story:** As a user, I want my data to survive page refreshes, so that I don't lose my transaction history.

#### Acceptance Criteria

1. WHEN the App loads, THE App SHALL read all Transactions from Storage and restore the full UI state.
2. THE App SHALL serialize Transactions as a JSON array and store them under a single Storage key.
3. FOR ALL valid sets of Transactions, writing Transactions to Storage then reading them back SHALL produce an equivalent set of Transactions (round-trip property).
