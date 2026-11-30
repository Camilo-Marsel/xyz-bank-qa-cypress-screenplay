/**
 * SUPPORT – e2e.js
 *
 * Archivo de soporte global de Cypress.
 * Aquí se expone el factory de Actores como comando personalizado
 * para que los tests lo usen sin imports repetitivos.
 */

import { Actor } from '../screenplay/actors/Actor.js'
import { BrowseTheWeb } from '../screenplay/abilities/BrowseTheWeb.js'

/**
 * cy.actor('Nombre') → Actor listo con BrowseTheWeb
 *
 * Uso en tests:
 *   const harry = cy.actor('Harry Potter')
 */
Cypress.Commands.add('actor', (name) => {
  return Actor.named(name).whoCan(BrowseTheWeb.using(cy))
})

// Ignorar errores de AngularJS (uncaught exceptions en la app demo)
Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes('$digest') || err.message.includes('angular')) {
    return false
  }
})
