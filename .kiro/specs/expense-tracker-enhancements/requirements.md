# Requirements Document

## Introduction

This document defines requirements for five optional enhancements to the existing Expense & Budget Visualizer single-page application. The app uses plain HTML, a single CSS file (`css/styles.css`), and a single JavaScript file (`js/app.js`) with localStorage for persistence. No new external libraries may be introduced beyond the already-used Chart.js. All new persistent data must be stored in localStorage. The UI must remain clean, mobile-friendly, and consistent with the existing design.

## Glossary

- **App**: The Expense & Budget Visualizer single-page application.
- **Transaction**: A recorded expense entry with a name, amount, category, and timestamp.
- **Category**: A label assigned to a transaction (e.g., Food, Transport, Fun, or a user-defined custom category).
- **Default_Categories**: The built-in set of categories: Food, Transport, and Fun.
- **Custom_Category**: A user-created category stored in localStorage alongside Default_Categories.
- **Category_Dropdown**: The `<select>` element used to assign a category when adding a transaction.
- **Transaction_List**: The rendered list of all transactions displayed on the page.
- **Balance_Display**: The UI element showing the current total spending amount.
- **Spending_Limit**: A user-defined numeric cap on total spending, persisted in localStorage.
- **Monthly_Summary**: A view that groups and displays transactions by calendar month.
- **Sort_Control**: A UI control that changes the display order of the Transaction_List.
- **Theme**: The active color scheme of the App, either "light" or "dark".
- **Chart**: The Chart.js pie chart displaying spending by category.
- **localStorage**: The browser Web Storage API used for all client-side persistence.

---

## Requirements

### Requirement 1: Custom Categories

**User Story:** As a user, I want to create and save my own spending categories, so that I can track expenses beyond the default Food, Transport, and Fun options.

#### Acceptance Criteria

1. THE App SHALL provide an input field and a submit control that allow the user to enter a new category name.
2. WHEN the user submits a non-empty category name, THE App SHALL add that name to the list of available categories and persist the updated list to localStorage under a dedicated key.
3. WHEN the App initializes, THE App SHALL load custom categories from localStorage and merge them with Default_Categories so that all categories appear in the Category_Dropdown.
4. WHEN a custom category is added, THE Category_Dropdown SHALL display the new category alongside Default_Categories without requiring a page reload.
5. IF the user submits an empty or whitespace-only category name, THEN THE App SHALL display an inline validation error and SHALL NOT add the category.
6. IF the user submits a category name that already exists (case-insensitive match against existing categories), THEN THE App SHALL display an inline duplicate error and SHALL NOT add the category.
7. WHERE the delete-custom-category feature is enabled, THE App SHALL render a remove control next to each custom category in the category management UI.
8. WHERE the delete-custom-category feature is enabled, WHEN the user activates the remove control for a custom category, THE App SHALL remove that category from localStorage and from the Category_Dropdown.
9. WHERE the delete-custom-category feature is enabled, IF a deleted custom category is assigned to one or more existing Transactions, THEN THE App SHALL retain those Transactions unchanged and SHALL NOT reassign their category.

---

### Requirement 2: Monthly Summary View

**User Story:** As a user, I want to view my spending grouped by month, so that I can understand my financial patterns over time.

#### Acceptance Criteria

1. THE App SHALL provide a toggle control labeled "Monthly Summary" that shows or hides the Monthly_Summary section.
2. WHEN the Monthly_Summary section is visible, THE App SHALL display the total spending for the currently selected calendar month.
3. WHEN the Monthly_Summary section is visible, THE App SHALL display a per-category spending breakdown for the currently selected calendar month.
4. THE App SHALL provide "Previous Month" and "Next Month" navigation controls within the Monthly_Summary section.
5. WHEN the user activates "Previous Month", THE App SHALL update the Monthly_Summary to display data for the calendar month immediately preceding the currently displayed month.
6. WHEN the user activates "Next Month", THE App SHALL update the Monthly_Summary to display data for the calendar month immediately following the currently displayed month.
7. WHEN a Transaction is added or deleted, THE App SHALL recalculate and re-render the Monthly_Summary if it is currently visible.
8. IF no Transactions exist for the currently selected month, THEN THE App SHALL display a message indicating no spending data is available for that month.
9. WHEN the App initializes, THE App SHALL default the Monthly_Summary to the current calendar month.

---

### Requirement 3: Sort Transactions

**User Story:** As a user, I want to sort my transaction list by amount, category, or date, so that I can find and review entries more easily.

#### Acceptance Criteria

1. THE App SHALL provide a Sort_Control above the Transaction_List with the following options: "Amount: Low to High", "Amount: High to Low", "Category: A–Z", "Date: Newest First", and "Date: Oldest First".
2. WHEN the user selects a sort option, THE App SHALL re-render the Transaction_List in the chosen order immediately.
3. WHEN sorting by amount, THE App SHALL order Transactions by their numeric amount value in the selected direction.
4. WHEN sorting by category, THE App SHALL order Transactions alphabetically by category name (A–Z).
5. WHEN sorting by date, THE App SHALL order Transactions by their recorded timestamp in the selected direction.
6. THE App SHALL NOT modify or reorder the Transactions array stored in localStorage when a sort option is applied.
7. WHEN a new Transaction is added, THE App SHALL re-render the Transaction_List applying the currently active sort option.
8. WHEN a Transaction is deleted, THE App SHALL re-render the Transaction_List applying the currently active sort option.
9. WHEN the App initializes, THE App SHALL default the Sort_Control to "Date: Newest First".

---

### Requirement 4: Spending Limit Highlight

**User Story:** As a user, I want to set a spending limit and receive a visual warning when I exceed it, so that I can stay within my budget.

#### Acceptance Criteria

1. THE App SHALL provide an input field where the user can enter a numeric Spending_Limit value.
2. WHEN the user saves a Spending_Limit, THE App SHALL persist the value to localStorage under a dedicated key.
3. WHEN the App initializes, THE App SHALL load the Spending_Limit from localStorage and populate the Spending_Limit input field with the stored value.
4. WHEN the total spending across all Transactions equals or exceeds the Spending_Limit, THE App SHALL apply a visual warning state to the Balance_Display (e.g., red text color or a "⚠️ Budget exceeded!" message).
5. WHEN the total spending is below the Spending_Limit, THE App SHALL display the Balance_Display in its normal visual state without any warning indicators.
6. WHEN a Transaction is added or deleted, THE App SHALL immediately re-evaluate the total spending against the Spending_Limit and update the Balance_Display visual state accordingly.
7. IF the user clears the Spending_Limit input and saves, THEN THE App SHALL remove the Spending_Limit from localStorage and SHALL display the Balance_Display in its normal visual state.
8. IF the user enters a non-positive or non-numeric value as the Spending_Limit, THEN THE App SHALL display an inline validation error and SHALL NOT update the stored Spending_Limit.

---

### Requirement 5: Dark / Light Mode Toggle

**User Story:** As a user, I want to switch between dark and light color schemes, so that I can use the app comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE App SHALL provide a toggle button in the header area that switches the Theme between "light" and "dark".
2. WHEN the user activates the toggle button, THE App SHALL apply the selected Theme to the entire page by updating background colors, text colors, card surfaces, and input field styles.
3. WHEN the Theme is set to "dark", THE App SHALL ensure the Chart and all UI elements remain legible against the dark background.
4. WHEN the user activates the toggle button, THE App SHALL persist the selected Theme value to localStorage under a dedicated key.
5. WHEN the App initializes, THE App SHALL read the Theme value from localStorage and apply it before rendering any content, preventing a flash of the wrong theme.
6. WHEN no Theme value is stored in localStorage, THE App SHALL default to the "light" Theme.
7. THE toggle button SHALL display a visual indicator (e.g., a sun icon for light mode and a moon icon for dark mode) that reflects the currently active Theme.
