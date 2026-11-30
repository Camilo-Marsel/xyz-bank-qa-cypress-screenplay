/**
 * TASKS – Customer
 *
 * Las Tasks representan objetivos de negocio del actor.
 * Son de alto nivel y se componen de Interactions atómicas.
 *
 * Cada Task implementa: performAs(actor)
 */

import { Click, Type, Select, Navigate, WaitForAngular } from '../interactions/Interactions.js'
import { Selectors } from '../../support/selectors.js'

const S = Selectors

// ─────────────────────────────────────────────────────────────────────────────
// NavigateToHome
// ─────────────────────────────────────────────────────────────────────────────

export class NavigateToHome {
  static page() {
    return new NavigateToHome()
  }

  performAs(actor) {
    actor.attemptsTo(Navigate.to('/#/login'))
    cy.url().should('include', 'login')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LoginAsCustomer
// ─────────────────────────────────────────────────────────────────────────────

export class LoginAsCustomer {
  constructor(customerName) {
    this.customerName = customerName
  }

  /**
   * @param {string} customerName - Nombre exacto del dropdown, ej: 'Harry Potter'
   */
  static withName(customerName) {
    return new LoginAsCustomer(customerName)
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.home.customerLoginBtn),
      WaitForAngular.toSettle(),
      Select.theOption(this.customerName).from(S.customer.userSelect),
      Click.on(S.customer.loginBtn),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// SelectAccount
// ─────────────────────────────────────────────────────────────────────────────

export class SelectAccount {
  constructor(index) {
    this.index = index
  }

  /** Selecciona la cuenta por su posición en el dropdown (0 = primera) */
  static atIndex(index = 0) {
    return new SelectAccount(index)
  }

  performAs(actor) {
    cy.get(S.customer.accountSelect)
      .find('option')
      .eq(this.index)
      .then((option) => {
        cy.get(S.customer.accountSelect).select(option.val())
      })
    actor.attemptsTo(WaitForAngular.toSettle())
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// DepositAmount
// ─────────────────────────────────────────────────────────────────────────────

export class DepositAmount {
  constructor(amount) {
    this.amount = String(amount)
  }

  static of(amount) {
    return new DepositAmount(amount)
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.customer.depositTab),
      WaitForAngular.toSettle(),
      Type.theValue(this.amount).into(S.customer.amountInput),
      Click.on(S.customer.submitBtn),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// WithdrawAmount
// ─────────────────────────────────────────────────────────────────────────────

export class WithdrawAmount {
  constructor(amount) {
    this.amount = String(amount)
  }

  static of(amount) {
    return new WithdrawAmount(amount)
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.customer.withdrawTab),
      WaitForAngular.toSettle(),
      Type.theValue(this.amount).into(S.customer.amountInput),
      Click.on(S.customer.submitBtn),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ViewTransactions
// ─────────────────────────────────────────────────────────────────────────────

export class ViewTransactions {
  static ofCurrentAccount() {
    return new ViewTransactions()
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.customer.txTab),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ResetTransactions
// ─────────────────────────────────────────────────────────────────────────────

export class ResetTransactions {
  static ofCurrentAccount() {
    return new ResetTransactions()
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.transactions.resetBtn),
      WaitForAngular.toSettle(),
    )
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Logout
// ─────────────────────────────────────────────────────────────────────────────

export class Logout {
  static fromAccount() {
    return new Logout()
  }

  performAs(actor) {
    actor.attemptsTo(
      Click.on(S.customer.logoutBtn),
      WaitForAngular.toSettle(),
    )
  }
}
