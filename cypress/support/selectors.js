/**
 * SELECTORS – fuente única de verdad para toda la UI de XYZ Bank.
 * Si GlobalSQA cambia un selector, solo se toca aquí.
 */

export const Selectors = {

  // ── Login / Home ────────────────────────────────────────────────
  home: {
    customerLoginBtn : 'button[ng-click="customer()"]',
    managerLoginBtn  : 'button[ng-click="manager()"]',
  },

  // ── Customer flow ───────────────────────────────────────────────
  customer: {
    userSelect  : 'select[ng-model="custId"]',
    loginBtn    : 'button[type="submit"]',
    accountSelect : 'select[ng-model="accountNo"]',
    balance     : '.center > strong:nth-child(2)',   // balance dinámico
    depositTab  : 'button[ng-click="deposit()"]',
    withdrawTab : 'button[ng-click="withdrawl()"]',
    txTab       : 'button[ng-click="transactions()"]',
    amountInput : 'input[ng-model="amount"]',
    submitBtn   : 'button[type="submit"]',
    logoutBtn   : '.logout',
  },

  // ── Transacciones ───────────────────────────────────────────────
  transactions: {
    table       : 'table.table',
    rows        : 'table.table tbody tr',
    dateHeader  : 'a[ng-click="sortType = \'date\'; sortReverse = !sortReverse"]',
    resetBtn    : 'button[ng-click="reset()"]',
  },

  // ── Manager flow ────────────────────────────────────────────────
  manager: {
    addCustomerTab  : 'button[ng-click="addCust()"]',
    openAccountTab  : 'button[ng-click="openAccount()"]',
    customersTab    : 'button[ng-click="showCust()"]',

    // Add Customer form
    firstNameInput  : 'input[ng-model="fName"]',
    lastNameInput   : 'input[ng-model="lName"]',
    postCodeInput   : 'input[ng-model="postCd"]',
    addCustomerBtn  : 'button[type="submit"]',

    // Open Account form
    customerSelect  : 'select[ng-model="custId"]',
    currencySelect  : 'select[ng-model="currency"]',
    processBtn      : 'button[type="submit"]',

    // Customer list
    searchInput     : 'input[ng-model="searchCustomer"]',
    customerRows    : 'table.table tbody tr',
    deleteBtn       : 'button[ng-click="deleteCust(cust)"]',
  },
}
