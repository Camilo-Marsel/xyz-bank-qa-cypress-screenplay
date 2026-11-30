/**
 * QUESTIONS
 *
 * Las Questions permiten al Actor observar el estado del sistema
 * y responder preguntas sobre él. Son la base de las assertions.
 *
 * Cada Question implementa: answeredBy(actor) → Chainable<any>
 *
 * Uso:
 *   actor.asks(CurrentBalance.shown()).should('eq', '1500')
 */

import { Selectors } from '../../support/selectors.js'

const S = Selectors

// ─────────────────────────────────────────────────────────────────────────────
// CurrentBalance
// ─────────────────────────────────────────────────────────────────────────────

export class CurrentBalance {
  static shown() {
    return new CurrentBalance()
  }

  answeredBy(actor) {
    // Retorna el Chainable de Cypress para encadenar .should(...)
    return cy.get(S.customer.balance).invoke('text').invoke('trim')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TransactionCount
// ─────────────────────────────────────────────────────────────────────────────

export class TransactionCount {
  static inTheTable() {
    return new TransactionCount()
  }

  answeredBy(actor) {
    return cy.get(S.transactions.table).then(($table) => $table.find('tbody tr'))
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// TransactionTableContent
// ─────────────────────────────────────────────────────────────────────────────

export class TransactionTableContent {
  static firstRow() {
    return new TransactionTableContent()
  }

  answeredBy(actor) {
    cy.get(S.transactions.table).should('be.visible')
    cy.get(S.transactions.table)
      .find('tbody tr')
      .first()
      .should(($row) => {
        expect($row.text().trim()).to.not.eq('')
      })

    return cy.get(S.transactions.table).find('tbody tr').first()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CustomerList
// ─────────────────────────────────────────────────────────────────────────────

export class CustomerList {
  static visible() {
    return new CustomerList()
  }

  answeredBy(actor) {
    return cy.get('table.table').then(($table) => $table.find('tbody tr'))
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CustomerCount
// ─────────────────────────────────────────────────────────────────────────────

export class CustomerCount {
  static inTheTable() {
    return new CustomerCount()
  }

  answeredBy(actor) {
    return cy.get('table.table').then(($table) => $table.find('tbody tr').length)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// PageTitle
// ─────────────────────────────────────────────────────────────────────────────

export class PageTitle {
  static ofTheApp() {
    return new PageTitle()
  }

  answeredBy(actor) {
    return cy.title()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// CurrentUrl
// ─────────────────────────────────────────────────────────────────────────────

export class CurrentUrl {
  static ofTheBrowser() {
    return new CurrentUrl()
  }

  answeredBy(actor) {
    return cy.url()
  }
}
