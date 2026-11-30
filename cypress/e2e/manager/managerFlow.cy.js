/**
 * SPEC: Bank Manager Flow
 *
 * Cubre:
 *  ✅ Login como Manager
 *  ✅ Agregar nuevo cliente financiero
 *  ✅ Abrir cuenta de depósito para un cliente
 *  ✅ Listar todos los clientes
 *  ✅ Buscar cliente en la lista
 *  ✅ Eliminar cliente
 *
 * Patrón: Screenplay puro (Actor → Tasks → Questions)
 */

import { Actor }        from '../../screenplay/actors/Actor.js'
import { BrowseTheWeb } from '../../screenplay/abilities/BrowseTheWeb.js'

import {
  LoginAsManager,
  AddNewCustomer,
  OpenDepositAccount,
  ListCustomers,
  SearchCustomer,
  DeleteFirstCustomerInList,
} from '../../screenplay/tasks/ManagerTasks.js'

import {
  CustomerList,
  CustomerCount,
  CurrentUrl,
} from '../../screenplay/questions/Questions.js'

// ─────────────────────────────────────────────────────────────────────────────

describe('XYZ Bank – Manager Flow', () => {
  let data
  let manager

  before(() => {
    cy.fixture('bank').then((json) => { data = json })
  })

  beforeEach(() => {
    manager = Actor.named('Bank Manager').whoCan(BrowseTheWeb.using(cy))
    manager.attemptsTo(LoginAsManager.withCredentials())
  })

  // ── TC-M01: Login Manager ─────────────────────────────────────────────────

  it('TC-M01 | El Manager puede acceder al panel de administración', () => {
    manager.asks(CurrentUrl.ofTheBrowser())
      .should('include', 'manager')
  })

  // ── TC-M02: Agregar nuevo cliente ─────────────────────────────────────────

  it('TC-M02 | El Manager puede agregar un nuevo cliente financiero', () => {
    // Obtenemos conteo inicial
    manager.attemptsTo(ListCustomers.inTheSystem())

    cy.get('table.table tbody tr').its('length').then((initialCount) => {
      // Volvemos al panel y agregamos cliente
      manager.attemptsTo(
        AddNewCustomer.withData(data.newCustomer),
      )

      // Verificamos que aparece en la lista
      manager.attemptsTo(ListCustomers.inTheSystem())

      manager.asks(CustomerCount.inTheTable())
        .should('be.greaterThan', initialCount)
    })
  })

  // ── TC-M03: No se puede agregar cliente duplicado ─────────────────────────

  it('TC-M03 | El sistema rechaza agregar un cliente duplicado', () => {
    // Intentamos agregar un cliente que ya existe
    manager.attemptsTo(
      AddNewCustomer.withData({
        firstName : 'Harry',
        lastName  : 'Potter',
        postCode  : 'E1W 2RG',
      }),
    )

    // El alert debe indicar que el cliente ya existe
    cy.on('window:alert', (msg) => {
      expect(msg).to.include('already')
    })
  })

  // ── TC-M04: Abrir cuenta de depósito ─────────────────────────────────────

  it('TC-M04 | El Manager puede abrir una cuenta de depósito en Dólares', () => {
    manager.attemptsTo(
      OpenDepositAccount
        .forCustomer('Harry Potter')
        .withCurrency('Dollar'),
    )
    // La validación del alert ocurre dentro de la Task
  })

  // ── TC-M05: Abrir cuenta en Libras ───────────────────────────────────────

  it('TC-M05 | El Manager puede abrir una cuenta de depósito en Libras', () => {
    manager.attemptsTo(
      OpenDepositAccount
        .forCustomer('Hermoine Granger')
        .withCurrency('Pound'),
    )
  })

  // ── TC-M06: Abrir cuenta en Rupias ───────────────────────────────────────

  it('TC-M06 | El Manager puede abrir una cuenta de depósito en Rupias', () => {
    manager.attemptsTo(
      OpenDepositAccount
        .forCustomer('Neville Longbottom')
        .withCurrency('Rupee'),
    )
  })

  // ── TC-M07: Listar clientes ───────────────────────────────────────────────

  it('TC-M07 | El Manager puede listar todos los clientes registrados', () => {
    manager.attemptsTo(ListCustomers.inTheSystem())

    // La app carga con 5 clientes precargados
    manager.asks(CustomerList.visible())
      .should('have.length.at.least', 5)
  })

  // ── TC-M08: Buscar cliente ────────────────────────────────────────────────

  it('TC-M08 | El Manager puede buscar un cliente por nombre', () => {
    manager.attemptsTo(
      ListCustomers.inTheSystem(),
      SearchCustomer.byName('Harry'),
    )

    // Solo deben aparecer clientes que contengan "Harry"
    manager.asks(CustomerList.visible()).each(($row) => {
      cy.wrap($row).should('contain.text', 'Harry')
    })
  })

  // ── TC-M09: Búsqueda con resultado vacío ─────────────────────────────────

  it('TC-M09 | Una búsqueda sin resultados muestra tabla vacía', () => {
    manager.attemptsTo(
      ListCustomers.inTheSystem(),
      SearchCustomer.byName('xyzNoExiste99'),
    )

    manager.asks(CustomerList.visible())
      .should('have.length', 0)
  })

  // ── TC-M10: Eliminar cliente ──────────────────────────────────────────────

  it('TC-M10 | El Manager puede eliminar un cliente de la lista', () => {
    manager.attemptsTo(ListCustomers.inTheSystem())

    cy.get('table.table tbody tr').its('length').then((initialCount) => {
      manager.attemptsTo(
        DeleteFirstCustomerInList.visible(),
      )

      manager.asks(CustomerCount.inTheTable())
        .should('eq', initialCount - 1)
    })
  })
})
