const STORAGE_KEY = "expense-tracker-transactions";

// Storage helpers

/**
 * Reads transactions from localStorage.
 * Returns [] if the key is absent or the stored value fails JSON.parse.
 */
function loadFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.warn("expense-tracker: failed to parse stored data, resetting.", e);
    return [];
  }
}

/**
 * Serializes the transactions array to JSON and writes it to localStorage.
 * @param {Array} transactions
 */
function saveToStorage(transactions) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

// ID generation

/**
 * Generates a unique string ID.
 * Uses crypto.randomUUID() when available, falls back to Date.now()+Math.random().
 * @returns {string}
 */
function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Data helpers

/**
 * Groups transactions by category, summing amounts per category.
 * Only categories present in the array appear as keys.
 * @param {Array<{category: string, amount: number}>} transactions
 * @returns {Record<string, number>}
 */
function groupByCategory(transactions) {
  return transactions.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] ?? 0) + tx.amount;
    return acc;
  }, {});
}

// Theme helpers

const THEME_KEY = "expense-tracker-theme";

/**
 * Reads the saved theme from localStorage.
 * @returns {"light"|"dark"}
 */
function loadTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light") return "light";
  return "dark"; // default to dark (fintech theme)
}

/**
 * Persists the given theme to localStorage.
 * @param {"light"|"dark"} theme
 */
function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
}

/**
 * Applies the theme to the document and updates the toggle button icon.
 * @param {"light"|"dark"} theme
 */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const btn = document.getElementById("theme-toggle-btn");
  if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  // Re-color chart legend text when theme changes
  if (chartInstance) {
    const legendColor = theme === "light" ? "#1e293b" : "#f1f5f9";
    chartInstance.options.plugins = chartInstance.options.plugins || {};
    chartInstance.options.plugins.legend = {
      labels: { color: legendColor, font: { family: "Poppins", size: 13 } }
    };
    chartInstance.update();
  }
}

/**
 * Returns a vibrant color for a given category label.
 * @param {string} category
 * @returns {string}
 */
function getCategoryColor(category) {
  const map = {
    food:      "#34d399",
    transport: "#60a5fa",
    fun:       "#a78bfa",
  };
  return map[category.toLowerCase()] ?? "#f59e0b";
}

/**
 * Returns the emoji icon and CSS class for a category.
 * @param {string} category
 * @returns {{ emoji: string, cls: string }}
 */
function getCategoryIcon(category) {
  const map = {
    food:      { emoji: "🍔", cls: "cat-food" },
    transport: { emoji: "🚗", cls: "cat-transport" },
    fun:       { emoji: "🎮", cls: "cat-fun" },
  };
  return map[category.toLowerCase()] ?? { emoji: "💡", cls: "cat-other" };
}

/**
 * Updates Chart.js dataset colors based on category labels.
 */
function updateChartColors() {
  if (!chartInstance) return;
  const colors = chartInstance.data.labels.map(getCategoryColor);
  chartInstance.data.datasets[0].backgroundColor = colors;
  chartInstance.options.plugins = chartInstance.options.plugins || {};
  chartInstance.options.plugins.legend = {
    labels: { color: "#f1f5f9", font: { family: "Poppins", size: 13 } }
  };
  chartInstance.update();
}

// Spending limit helpers

const SPENDING_LIMIT_KEY = "expense-tracker-spending-limit";

/**
 * Reads the spending limit from localStorage.
 * @returns {number|null}
 */
function loadSpendingLimit() {
  const raw = localStorage.getItem(SPENDING_LIMIT_KEY);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

/**
 * Persists the spending limit to localStorage.
 * Passing null removes the key.
 * @param {number|null} value
 */
function saveSpendingLimit(value) {
  if (value === null) {
    localStorage.removeItem(SPENDING_LIMIT_KEY);
  } else {
    localStorage.setItem(SPENDING_LIMIT_KEY, JSON.stringify(value));
  }
}

// Custom categories helpers

const CUSTOM_CATEGORIES_KEY = "expense-tracker-custom-categories";
const DEFAULT_CATEGORIES = ["Food", "Transport", "Fun"];

function loadCustomCategories() {
  const raw = localStorage.getItem(CUSTOM_CATEGORIES_KEY);
  if (raw === null) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.warn("expense-tracker: failed to parse custom categories, resetting.", e);
    return [];
  }
}

function saveCustomCategories() {
  localStorage.setItem(CUSTOM_CATEGORIES_KEY, JSON.stringify(customCategories));
}

function getAllCategories() {
  return [...DEFAULT_CATEGORIES, ...customCategories];
}

/**
 * Adds a new custom category after validation.
 * @param {string} name
 * @returns {string|null} error message, or null on success
 */
function addCustomCategory(name) {
  const trimmed = name.trim();
  if (!trimmed) return "Category name cannot be empty.";
  const lower = trimmed.toLowerCase();
  if (getAllCategories().some(c => c.toLowerCase() === lower)) {
    return "Category already exists.";
  }
  customCategories.push(trimmed);
  saveCustomCategories();
  return null;
}

/**
 * Removes a custom category by name.
 * @param {string} name
 */
function deleteCustomCategory(name) {
  customCategories = customCategories.filter(c => c !== name);
  saveCustomCategories();
}

// Model

let transactions = loadFromStorage();
let currentTheme = loadTheme();
let currentSort = "date-desc";
let summaryVisible = false;
let selectedMonth = { year: new Date().getFullYear(), month: new Date().getMonth() };
let spendingLimit = loadSpendingLimit();
let customCategories = loadCustomCategories();

/**
 * Validates form inputs before adding a transaction.
 * @param {string} name
 * @param {string} amount
 * @param {string} category
 * @returns {string|null} null if valid, error message otherwise
 */
function validateForm(name, amount, category) {
  if (!name || name.trim() === "") return "Name is required.";
  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed <= 0) return "Amount must be a positive number.";
  if (!getAllCategories().includes(category)) return "Invalid category.";
  return null;
}

/**
 * Creates a new transaction and appends it to the in-memory array.
 * @param {string} name
 * @param {number} amount
 * @param {string} category
 * @returns {{ id: string, name: string, amount: number, category: string, timestamp: string }}
 */
function addTransaction(name, amount, category) {
  const tx = { id: generateId(), name, amount, category, timestamp: new Date().toISOString() };
  transactions.push(tx);
  return tx;
}

/**
 * Removes the transaction with the given id from the in-memory array.
 * @param {string} id
 */
function deleteTransaction(id) {
  transactions = transactions.filter(tx => tx.id !== id);
}

/**
 * Returns a sorted shallow copy of the transactions array.
 * Never mutates the source array.
 * Missing timestamp is treated as "1970-01-01T00:00:00.000Z".
 * @param {Array} txs
 * @param {string} sort - one of: date-desc, date-asc, amount-asc, amount-desc, category-asc
 * @returns {Array}
 */
function getSortedTransactions(txs, sort) {
  const EPOCH = "1970-01-01T00:00:00.000Z";
  return [...txs].sort((a, b) => {
    switch (sort) {
      case "date-asc":
        return (a.timestamp || EPOCH).localeCompare(b.timestamp || EPOCH);
      case "amount-asc":
        return a.amount - b.amount;
      case "amount-desc":
        return b.amount - a.amount;
      case "category-asc":
        return a.category.localeCompare(b.category);
      case "date-desc":
      default:
        return (b.timestamp || EPOCH).localeCompare(a.timestamp || EPOCH);
    }
  });
}

/**
 * Filters transactions to those whose timestamp falls within the given year/month.
 * Skips records without a timestamp.
 * @param {Array} txs
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {Array}
 */
function getTransactionsForMonth(txs, year, month) {
  return txs.filter(tx => {
    if (!tx.timestamp) return false;
    const d = new Date(tx.timestamp);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}

/**
 * Returns a human-readable month label, e.g. "June 2025".
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {string}
 */
function formatMonthLabel(year, month) {
  return new Date(year, month, 1).toLocaleString("default", { month: "long", year: "numeric" });
}

// View

let chartInstance = null;
let _lastDisplayedTotal = null; // used for count-up animation

/**
 * Animates a numeric value counting up in an element.
 * @param {HTMLElement} el
 * @param {number} from
 * @param {number} to
 */
function animateCountUp(el, from, to) {
  const duration = 600;
  const start = performance.now();
  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const value = from + (to - from) * eased;
    el.textContent = "$" + value.toFixed(2);
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

/**
 * Sums all transaction amounts and writes the formatted value to #total-balance.
 * Applies .over-budget class and a warning message when the spending limit is exceeded.
 * @param {Array<{amount: number}>} transactions
 */
function renderBalance(transactions) {
  const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const el = document.getElementById("total-balance");
  if (!el) return;

  // Count-up animation
  const from = _lastDisplayedTotal ?? total;
  if (from !== total) {
    animateCountUp(el, from, total);
  } else {
    el.textContent = "$" + total.toFixed(2);
  }
  _lastDisplayedTotal = total;

  // Remove any existing warning
  const existingWarning = el.closest(".balance-card-inner").querySelector(".budget-warning");
  if (existingWarning) existingWarning.remove();

  if (spendingLimit !== null && total >= spendingLimit) {
    el.classList.add("over-budget");
    const warning = document.createElement("span");
    warning.className = "budget-warning";
    warning.textContent = "⚠️ Budget exceeded!";
    el.insertAdjacentElement("afterend", warning);
  } else {
    el.classList.remove("over-budget");
  }
}

/**
 * Clears and repopulates #transaction-list.
 * Each item shows a category icon, name, amount, category pill, and a delete button.
 * Shows an empty-state message when the array is empty.
 * @param {Array<{id: string, name: string, amount: number, category: string}>} transactions
 */
function renderList(transactions) {
  const list = document.getElementById("transaction-list");
  if (!list) return;

  const sorted = getSortedTransactions(transactions, currentSort);
  list.innerHTML = "";

  if (sorted.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "No transactions yet. Add one above!";
    list.appendChild(empty);
    return;
  }

  sorted.forEach(tx => {
    const { emoji, cls } = getCategoryIcon(tx.category);
    const item = document.createElement("li");
    item.className = "transaction-item";
    item.dataset.id = tx.id;
    item.innerHTML = `
      <span class="tx-icon ${cls}">${emoji}</span>
      <span class="tx-name">${tx.name}</span>
      <span class="tx-amount">$${tx.amount.toFixed(2)}</span>
      <span class="tx-category">${tx.category}</span>
      <button class="delete-btn" data-id="${tx.id}" aria-label="Delete ${tx.name}">🗑️</button>
    `;
    list.appendChild(item);
  });
}

/**
 * Updates or creates a Chart.js pie chart on #spending-chart.
 * Guards against Chart.js not being loaded.
 * Shows placeholder text when no transactions exist.
 * @param {Array<{category: string, amount: number}>} transactions
 */
function renderChart(transactions) {
  const canvas = document.getElementById("spending-chart");
  if (!canvas) return;

  if (typeof Chart === "undefined") return;

  const grouped = groupByCategory(transactions);
  const labels = Object.keys(grouped);
  const data = Object.values(grouped);

  if (labels.length === 0) {
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    canvas.style.display = "none";
    let placeholder = canvas.parentElement.querySelector(".chart-placeholder");
    if (!placeholder) {
      placeholder = document.createElement("p");
      placeholder.className = "chart-placeholder";
      canvas.parentElement.appendChild(placeholder);
    }
    placeholder.textContent = "No spending data yet.";
    return;
  }

  // Hide placeholder and show canvas when there is data
  canvas.style.display = "";
  const placeholder = canvas.parentElement.querySelector(".chart-placeholder");
  if (placeholder) placeholder.remove();

  const legendColor = currentTheme === "light" ? "#1e293b" : "#f1f5f9";
  const chartColors = labels.map(getCategoryColor);

  if (chartInstance) {
    chartInstance.data.labels = labels;
    chartInstance.data.datasets[0].data = data;
    chartInstance.data.datasets[0].backgroundColor = chartColors;
    chartInstance.options.plugins.legend.labels.color = legendColor;
    chartInstance.update();
  } else {
    chartInstance = new Chart(canvas, {
      type: "pie",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: chartColors,
          borderWidth: 2,
          borderColor: "rgba(0,0,0,0.15)"
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: legendColor,
              font: { family: "Poppins", size: 13 },
              padding: 16
            }
          }
        }
      }
    });
  }
}

/**
 * Renders the custom category list in #custom-category-list.
 * Each item is a pill badge with a ✕ delete button.
 */
function renderCategoryManager() {
  const list = document.getElementById("custom-category-list");
  if (!list) return;
  list.innerHTML = "";
  customCategories.forEach(cat => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${cat}</span><button class="delete-category-btn" data-category="${cat}" aria-label="Remove ${cat}">✕</button>`;
    list.appendChild(li);
  });
}

/**
 * Clears and rebuilds <option> elements in the category <select> from getAllCategories().
 */
function populateCategoryDropdown() {
  const select = document.getElementById("category");
  if (!select) return;
  const current = select.value;
  select.innerHTML = "";
  getAllCategories().forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });
  // Restore previous selection if still valid
  if (getAllCategories().includes(current)) select.value = current;
}

/**
 * Renders the monthly summary section.
 * Hides the section when summaryVisible is false.
 */
function renderMonthlySummary() {
  const section = document.querySelector(".summary-section");
  if (!section) return;

  if (!summaryVisible) {
    section.classList.add("hidden");
    return;
  }

  section.classList.remove("hidden");

  const label = document.getElementById("summary-month-label");
  if (label) label.textContent = formatMonthLabel(selectedMonth.year, selectedMonth.month);

  const monthTxs = getTransactionsForMonth(transactions, selectedMonth.year, selectedMonth.month);
  const total = monthTxs.reduce((sum, tx) => sum + tx.amount, 0);

  const totalEl = document.getElementById("summary-total");
  if (totalEl) totalEl.textContent = "Total: " + total.toFixed(2);

  const breakdown = document.getElementById("summary-breakdown");
  if (!breakdown) return;
  breakdown.innerHTML = "";

  if (monthTxs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No spending data for " + formatMonthLabel(selectedMonth.year, selectedMonth.month) + ".";
    breakdown.appendChild(li);
    return;
  }

  const grouped = groupByCategory(monthTxs);
  Object.entries(grouped).forEach(([cat, amount]) => {
    const li = document.createElement("li");
    li.textContent = cat + ": " + amount.toFixed(2);
    breakdown.appendChild(li);
  });
}

/**
 * Top-level render orchestrator — calls all view updaters in sequence.
 */
function render() {
  renderList(transactions);
  renderBalance(transactions);
  renderChart(transactions);
  renderCategoryManager();
  renderMonthlySummary();
}

// Event listeners and initialization

// 6.1 Form submit: validate → addTransaction → saveToStorage → render
document.getElementById("transaction-form").addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("item-name").value;
  const amount = document.getElementById("amount").value;
  const category = document.getElementById("category").value;
  const errorEl = document.getElementById("form-error");

  const error = validateForm(name, amount, category);

  if (error) {
    errorEl.textContent = error;
    errorEl.classList.remove("hidden");
    return;
  }

  errorEl.textContent = "";
  errorEl.classList.add("hidden");

  addTransaction(name.trim(), parseFloat(amount), category);
  saveToStorage(transactions);
  render();
  e.target.reset();
});

// 6.2 Delegated delete click on #transaction-list
document.getElementById("transaction-list").addEventListener("click", function (e) {
  const btn = e.target.closest("[data-id]");
  if (!btn) return;

  const id = btn.dataset.id;
  // Animate the row out before removing
  const row = btn.closest(".transaction-item");
  if (row) {
    row.classList.add("tx-removing");
    row.addEventListener("animationend", () => {
      deleteTransaction(id);
      saveToStorage(transactions);
      render();
    }, { once: true });
  } else {
    deleteTransaction(id);
    saveToStorage(transactions);
    render();
  }
});

// 6.3 Initialize UI from storage on page load
applyTheme(currentTheme);
populateCategoryDropdown();

// Populate spending limit input from stored value
const limitInput = document.getElementById("spending-limit-input");
if (limitInput && spendingLimit !== null) {
  limitInput.value = spendingLimit;
}

render();

// Theme toggle
document.getElementById("theme-toggle-btn").addEventListener("click", function () {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  saveTheme(currentTheme);
  applyTheme(currentTheme);
  renderChart(transactions); // re-render chart with updated legend color
});

// Add custom category
document.getElementById("add-category-btn").addEventListener("click", function () {
  const input = document.getElementById("custom-category-input");
  const errorEl = document.getElementById("category-error");
  const error = addCustomCategory(input.value);
  if (error) {
    errorEl.textContent = error;
    errorEl.classList.remove("hidden");
  } else {
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
    input.value = "";
    populateCategoryDropdown();
    render();
  }
});

// Delete custom category (delegated click on #custom-category-list)
document.getElementById("custom-category-list").addEventListener("click", function (e) {
  const btn = e.target.closest(".delete-category-btn");
  if (!btn) return;
  deleteCustomCategory(btn.dataset.category);
  populateCategoryDropdown();
  render();
});

// Sort select change
document.getElementById("sort-select").addEventListener("change", function (e) {
  currentSort = e.target.value;
  renderList(transactions);
});

// Monthly summary toggle
document.getElementById("toggle-summary-btn").addEventListener("click", function () {
  summaryVisible = !summaryVisible;
  renderMonthlySummary();
});

// Previous month
document.getElementById("prev-month-btn").addEventListener("click", function () {
  if (selectedMonth.month === 0) {
    selectedMonth = { year: selectedMonth.year - 1, month: 11 };
  } else {
    selectedMonth = { year: selectedMonth.year, month: selectedMonth.month - 1 };
  }
  renderMonthlySummary();
});

// Next month
document.getElementById("next-month-btn").addEventListener("click", function () {
  if (selectedMonth.month === 11) {
    selectedMonth = { year: selectedMonth.year + 1, month: 0 };
  } else {
    selectedMonth = { year: selectedMonth.year, month: selectedMonth.month + 1 };
  }
  renderMonthlySummary();
});

// Save spending limit
document.getElementById("save-limit-btn").addEventListener("click", function () {
  const input = document.getElementById("spending-limit-input");
  const errorEl = document.getElementById("limit-error");
  const raw = input.value.trim();

  if (raw === "") {
    // Empty input: clear the spending limit
    saveSpendingLimit(null);
    spendingLimit = null;
    errorEl.textContent = "";
    errorEl.classList.add("hidden");
    renderBalance(transactions);
    return;
  }

  const parsed = parseFloat(raw);
  if (isNaN(parsed) || parsed <= 0) {
    errorEl.textContent = "Please enter a positive number.";
    errorEl.classList.remove("hidden");
    return;
  }

  saveSpendingLimit(parsed);
  spendingLimit = parsed;
  errorEl.textContent = "";
  errorEl.classList.add("hidden");
  renderBalance(transactions);
});
