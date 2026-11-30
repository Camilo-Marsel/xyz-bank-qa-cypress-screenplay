/**
 * TASKS – Bank Manager
 *
 * Tasks de alto nivel para el rol de Bank Manager.
 */

import { Click, Type, Select, Navigate, WaitForAngular } from '../interactions/Interactions.js'
import { Selectors } from '../../support/selectors.js'

const S = Selectors

// ─────────────────────────────────────────────────────────────────────────────
// LoginAsManager
// ─────────────────────────────────────────────────────────────────────────────

export class LoginAsManager {
  static withCredentials() {
    return new LoginAsManager()
  }

  performAs(actor) {
    actor.attemptsTo(
      Navigate.to('/#/login'),
      WaitForAngular.toSettle(),
      Click.on(S.home.managerLoginBtn),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// AddNewCustomer
// ─────────────────────────────────────────────────────────────────────────────

export class AddNewCustomer {
  constructor({ firstName, lastName, postCode }) {
    this.firstName = firstName
    this.lastName  = lastName
    this.postCode  = postCode
  }

  /**
   * @param {{ firstName: string, lastName: string, postCode: string }} data
   */
  static withData(data) {
    return new AddNewCustomer(data)
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.manager.addCustomerTab),
      WaitForAngular.toSettle(),
      Type.theValue(this.firstName).into(S.manager.firstNameInput),
      Type.theValue(this.lastName).into(S.manager.lastNameInput),
      Type.theValue(this.postCode).into(S.manager.postCodeInput),
      Click.on(S.manager.addCustomerBtn),
      WaitForAngular.toSettle(),
    )
    // La app muestra un alert nativo con el ID del nuevo cliente
    cy.on('window:alert', (msg) => {
      expect(msg).to.include('Customer added successfully')
    })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// OpenDepositAccount
// ─────────────────────────────────────────────────────────────────────────────

export class OpenDepositAccount {
  constructor(customerName, currency) {
    this.customerName = customerName
    this.currency     = currency
  }

  /**
   * @param {string} customerName - Nombre visible en el dropdown
   * @param {string} currency     - 'Dollar', 'Pound' o 'Rupee'
   */
  static forCustomer(customerName) {
    return {
      withCurrency(currency) {
        return new OpenDepositAccount(customerName, currency)
      },
    }
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.manager.openAccountTab),
      WaitForAngular.toSettle(),
      Select.theOption(this.customerName).from(S.manager.customerSelect),
      Select.theOption(this.currency).from(S.manager.currencySelect),
      Click.on(S.manager.processBtn),
      WaitForAngular.toSettle(),
    )
    cy.on('window:alert', (msg) => {
      expect(msg).to.match(/Account created successfully with account Number/)
    })
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ListCustomers
// ─────────────────────────────────────────────────────────────────────────────

export class ListCustomers {
  static inTheSystem() {
    return new ListCustomers()
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.manager.customersTab),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SearchCustomer
// ─────────────────────────────────────────────────────────────────────────────

export class SearchCustomer {
  constructor(name) {
    this.name = name
  }

  static byName(name) {
    return new SearchCustomer(name)
  }

  performAs(actor) {
    actor.attemptsTo(
      Type.theValue(this.name).into(S.manager.searchInput),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DeleteFirstCustomerInList
// ─────────────────────────────────────────────────────────────────────────────

export class DeleteFirstCustomerInList {
  static visible() {
    return new DeleteFirstCustomerInList()
  }

  performAs(actor) {
    cy.get(S.manager.customerRows)
      .first()
      .find(S.manager.deleteBtn)
      .click()
    actor.attemptsTo(WaitForAngular.toSettle())
  }
}
