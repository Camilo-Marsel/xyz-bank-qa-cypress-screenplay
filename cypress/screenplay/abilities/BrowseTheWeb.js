/**
 * ABILITY: BrowseTheWeb
 *
 * Representa la capacidad de un Actor de interactuar con el navegador.
 * En Screenplay puro, las Abilities son el puente entre el Actor y
 * las herramientas concretas (aquí: Cypress).
 *
 * Uso:
 *   Actor.whoCan(BrowseTheWeb.using(cy))
 */

export class BrowseTheWeb {
  constructor(browser) {
    this.browser = browser
  }

  static using(browser) {
    return new BrowseTheWeb(browser)
  }

  /** Navega a una URL (relativa o absoluta) */
  visit(url) {
    this.browser.visit(url)
  }

  /** Retorna el objeto cy para uso interno en Tasks */
  get driver() {
    return this.browser
  }
}
