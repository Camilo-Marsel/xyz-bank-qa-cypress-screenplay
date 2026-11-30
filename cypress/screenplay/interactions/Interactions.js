/**
 * INTERACTIONS
 *
 * Acciones atómicas sobre la UI. Son los bloques de construcción más
 * pequeños del Screenplay. Las Tasks se componen de Interactions.
 *
 * Cada Interaction sabe cómo ejecutarse con Cypress directamente.
 */

import { BrowseTheWeb } from '../abilities/BrowseTheWeb.js'

// ── Click ────────────────────────────────────────────────────────────────────

export class Click {
  constructor(selector) {
    this.selector = selector
  }

  static on(selector) {
    return new Click(selector)
  }

  performAs(actor) {
    cy.get(this.selector).click()
  }
}

// ── Type ─────────────────────────────────────────────────────────────────────

export class Type {
  constructor(text, selector) {
    this.text = text
    this.selector = selector
  }

  static theValue(text) {
    return {
      into(selector) {
        return new Type(text, selector)
      },
    }
  }

  performAs(actor) {
    cy.get(this.selector).clear()
    cy.get(this.selector).type(this.text)
  }
}

// ── Select ───────────────────────────────────────────────────────────────────

export class Select {
  constructor(value, selector) {
    this.value = value
    this.selector = selector
  }

  static theOption(value) {
    return {
      from(selector) {
        return new Select(value, selector)
      },
    }
  }

  performAs(actor) {
    cy.get(this.selector).select(this.value)
  }
}

// ── Navigate ─────────────────────────────────────────────────────────────────

export class Navigate {
  constructor(url) {
    this.url = url
  }

  static to(url) {
    return new Navigate(url)
  }

  performAs(actor) {
    cy.visit(this.url)
  }
}

// ── WaitForAngular ────────────────────────────────────────────────────────────

export class WaitForAngular {
  static toSettle() {
    return new WaitForAngular()
  }

  performAs(actor) {
    // AngularJS actualiza el DOM asíncronamente.
    // Esperamos que no haya peticiones en vuelo.
    cy.wait(300)
  }
}
