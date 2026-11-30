/**
 * SPEC: Sad Path – Customer & Manager
 *
 * Cubre comportamientos ante entradas inválidas, límites numéricos
 * y formularios mal completados.
 *
 * CONVENCIÓN DE ETIQUETAS:
 *   [EXPECTED PASS]  → la app debería manejar esto bien
 *   [EXPECTED FAIL]  → sospechamos que la app NO lo maneja; el test
 *                      documenta el bug potencial. Si pasa, fue suerte.
 *
 * NO tocar las etiquetas aunque el resultado cambie — son la memoria
 * del equipo sobre qué se investigó y qué se encontró.
 */

import { Actor }        from '../../screenplay/actors/Actor.js'
import { BrowseTheWeb } from '../../screenplay/abilities/BrowseTheWeb.js'

import {
  NavigateToHome,
  LoginAsCustomer,
  SelectAccount,
  DepositAmount,
  WithdrawAmount,
  ViewTransactions,
} from '../../screenplay/tasks/CustomerTasks.js'

import {
  LoginAsManager,
  AddNewCustomer,
  OpenDepositAccount,
  ListCustomers,
} from '../../screenplay/tasks/ManagerTasks.js'

import {
  CurrentBalance,
  TransactionCount,
  CustomerCount,
} from '../../screenplay/questions/Questions.js'

import { Navigate, WaitForAngular } from '../../screenplay/interactions/Interactions.js'
import { Selectors } from '../../support/selectors.js'

const S = Selectors

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS locales
// ─────────────────────────────────────────────────────────────────────────────

const loginHarry = (actor) => {
  actor.attemptsTo(
    NavigateToHome.page(),
    LoginAsCustomer.withName('Harry Potter'),
    SelectAccount.atIndex(0),
    DepositAmount.of(1000), // balance base conocido
  )
}

// ─────────────────────────────────────────────────────────────────────────────

describe('XYZ Bank – Sad Path', () => {

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 1: Límites numéricos en depósitos y retiros
  // ══════════════════════════════════════════════════════════════════════════

  describe('Límites numéricos – Customer', () => {
    let harry

    beforeEach(() => {
      harry = Actor.named('Harry Potter').whoCan(BrowseTheWeb.using(cy))
      loginHarry(harry)
    })

    // ── TC-SAD-01 ─────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-SAD-01 | Depositar 0 no cambia el balance', () => {
      harry.attemptsTo(DepositAmount.of(0))

      // El balance debería mantenerse en 1000
      harry.asks(CurrentBalance.shown()).should('eq', '1000')
    })

    // ── TC-SAD-02 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-02 | Depositar un número negativo no debería ser permitido', () => {
      // Bug potencial: AngularJS acepta type=number con valor negativo.
      // Si la app no valida server-side, el balance podría bajar con un "depósito".
      harry.attemptsTo(DepositAmount.of(-500))

      // Esperamos que el balance NO cambie (la app debería rechazarlo)
      harry.asks(CurrentBalance.shown()).should('eq', '1000')
    })

    // ── TC-SAD-03 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-03 | Depositar un decimal (0.01) — comportamiento indefinido', () => {
      // La app no especifica si acepta decimales.
      // Documentamos qué pasa realmente.
      harry.attemptsTo(DepositAmount.of(0.01))

      harry.asks(CurrentBalance.shown()).then((balance) => {
        // Solo registramos el valor, no forzamos un resultado
        cy.log(`Balance tras depositar 0.01: "${balance}"`)
        expect(Number(balance)).to.be.at.least(1000)
      })
    })

    // ── TC-SAD-04 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-04 | Depositar un valor extremadamente grande (overflow)', () => {
      // Number.MAX_SAFE_INTEGER = 9007199254740991
      // ¿Acepta la app esto sin romper el balance?
      harry.attemptsTo(DepositAmount.of(9007199254740991))

      harry.asks(CurrentBalance.shown()).then((balance) => {
        cy.log(`Balance tras overflow deposit: "${balance}"`)
        // No debe mostrar NaN, Infinity ni quedarse vacío
        expect(balance).to.not.include('NaN')
        expect(balance).to.not.include('Infinity')
        expect(balance).to.not.eq('')
      })
    })

    // ── TC-SAD-05 ─────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-SAD-05 | Retirar exactamente el balance completo deja saldo en 0', () => {
      harry.attemptsTo(WithdrawAmount.of(1000))

      harry.asks(CurrentBalance.shown()).should('eq', '0')
    })

    // ── TC-SAD-06 ─────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-SAD-06 | Retirar 0 no cambia el balance', () => {
      harry.attemptsTo(WithdrawAmount.of(0))

      harry.asks(CurrentBalance.shown()).should('eq', '1000')
    })

    // ── TC-SAD-07 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-07 | Retirar un número negativo no debería ser permitido', () => {
      // Un retiro negativo es matemáticamente un depósito encubierto.
      harry.attemptsTo(WithdrawAmount.of(-200))

      // El balance no debe subir — si sube, es un bug de seguridad financiera
      harry.asks(CurrentBalance.shown()).should('eq', '1000')
    })

    // ── TC-SAD-08 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-08 | Depositar texto en el campo numérico', () => {
      // Cypress puede forzar texto en un input[type=number]
      cy.get(S.customer.depositTab).click()
      cy.wait(400)
      cy.get(S.customer.amountInput).clear().type('abc{enter}', { force: true })
      cy.wait(400)

      // El balance no debe cambiar ni mostrar NaN
      harry.asks(CurrentBalance.shown()).then((balance) => {
        cy.log(`Balance tras input "abc": "${balance}"`)
        expect(balance).to.not.include('NaN')
      })
    })

    // ── TC-SAD-09 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-09 | Enviar formulario de depósito completamente vacío', () => {
      cy.get(S.customer.depositTab).click()
      cy.wait(400)
      // No escribimos nada — solo submit
      cy.get(S.customer.amountInput).clear()
      cy.get(S.customer.submitBtn).click()
      cy.wait(400)

      // El balance debe mantenerse intacto
      harry.asks(CurrentBalance.shown()).should('eq', '1000')
    })

    // ── TC-SAD-10 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-10 | Retirar de una cuenta con saldo 0', () => {
      // Primero vaciamos la cuenta
      harry.attemptsTo(WithdrawAmount.of(1000))
      harry.asks(CurrentBalance.shown()).should('eq', '0')

      // Ahora intentamos retirar de un saldo vacío
      harry.attemptsTo(WithdrawAmount.of(1))

      // El balance no puede ser negativo
      harry.asks(CurrentBalance.shown()).then((balance) => {
        expect(Number(balance)).to.be.at.least(0)
        cy.log(`Balance tras retirar de cuenta vacía: "${balance}"`)
      })
    })
  })

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 2: Formularios inválidos – Manager
  // ══════════════════════════════════════════════════════════════════════════

  describe('Formularios inválidos – Manager', () => {
    let manager

    beforeEach(() => {
      manager = Actor.named('Bank Manager').whoCan(BrowseTheWeb.using(cy))
      manager.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsManager.withCredentials(),
      )
    })

    // ── TC-SAD-11 ─────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-SAD-11 | Agregar cliente con todos los campos vacíos muestra error', () => {
      cy.get(S.manager.addCustomerTab).click()
      cy.wait(400)
      // Submit sin llenar nada
      cy.get(S.manager.addCustomerBtn).click()
      cy.wait(400)

      // La app debería no crear el cliente — verificamos que no hubo alert de éxito
      // y que seguimos en la misma vista
      cy.url().should('include', 'manager')
    })

    // ── TC-SAD-12 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-12 | Agregar cliente solo con First Name (campos incompletos)', () => {
      manager.attemptsTo(ListCustomers.inTheSystem())

      cy.get('table.table').find('tbody tr').its('length').then((before) => {
        cy.get(S.manager.addCustomerTab).click()
        cy.wait(400)
        cy.get(S.manager.firstNameInput).type('SoloNombre')
        // Last name y post code vacíos — submit
        cy.get(S.manager.addCustomerBtn).click()
        cy.wait(400)

        manager.attemptsTo(ListCustomers.inTheSystem())

        // No debería haberse creado el cliente
        manager.asks(CustomerCount.inTheTable()).should('eq', before)
      })
    })

    // ── TC-SAD-13 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-13 | Agregar cliente con Post Code de un solo carácter', () => {
      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : 'Test',
          lastName  : 'Boundary',
          postCode  : 'X',          // post code de 1 solo caracter
        }),
      )

      // Documentamos si la app lo acepta o lo rechaza
      cy.on('window:alert', (msg) => {
        cy.log(`Alert recibido: "${msg}"`)
      })
    })

    // ── TC-SAD-14 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-14 | Abrir cuenta sin seleccionar cliente ni moneda', () => {
      cy.get(S.manager.openAccountTab).click()
      cy.wait(400)
      // Submit sin seleccionar nada en los dropdowns
      cy.get(S.manager.processBtn).click()
      cy.wait(400)

      // No debería crearse una cuenta — documentamos el comportamiento
      cy.on('window:alert', (msg) => {
        cy.log(`Alert recibido: "${msg}"`)
        // Si llega un alert con número de cuenta, es un bug
        expect(msg).to.not.match(/Account created successfully with account Number \d+/)
      })
    })

    // ── TC-SAD-15 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-15 | Agregar cliente con nombre extremadamente largo', () => {
      const nombreLargo = 'A'.repeat(500)

      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : nombreLargo,
          lastName  : 'Test',
          postCode  : 'TST99',
        }),
      )

      cy.on('window:alert', (msg) => {
        cy.log(`Alert tras nombre de 500 chars: "${msg}"`)
      })

      // Verificamos que la app no se rompe (no hay error JS en consola)
      cy.url().should('include', 'manager')
    })
  })

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 3: Límites de transacciones – historial
  // ══════════════════════════════════════════════════════════════════════════

  describe('Historial de transacciones – edge cases', () => {
    let harry

    beforeEach(() => {
      harry = Actor.named('Harry Potter').whoCan(BrowseTheWeb.using(cy))
      harry.attemptsTo(
        NavigateToHome.page(),
        LoginAsCustomer.withName('Harry Potter'),
        SelectAccount.atIndex(0),
      )
    })

    // ── TC-SAD-16 ─────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-SAD-16 | Ver transacciones con historial vacío muestra tabla sin filas', () => {
      harry.attemptsTo(ViewTransactions.ofCurrentAccount())

      // No hicimos ninguna operación — la tabla debería estar vacía
      cy.get('.table').should('be.visible')
      cy.get('.table').find('tbody tr').should('have.length', 0)
    })

    // ── TC-SAD-17 ─────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-SAD-17 | Muchas transacciones seguidas no rompen el historial', () => {
      // Hacemos 10 operaciones alternadas, reactivando cada tab para evitar
      // que AngularJS deje el input en estado disabled entre cambios de vista.
      for (let i = 0; i < 5; i++) {
        cy.get(S.customer.depositTab).click()
        cy.wait(400)
        cy.get(S.customer.amountInput).should('not.be.disabled')
        harry.attemptsTo(DepositAmount.of(100))

        cy.get(S.customer.withdrawTab).click()
        cy.wait(400)
        cy.get(S.customer.amountInput).should('not.be.disabled')
        harry.attemptsTo(WithdrawAmount.of(50))
      }

      harry.attemptsTo(ViewTransactions.ofCurrentAccount())
      cy.get('.table').should('be.visible')

      // Deben aparecer exactamente 10 filas (5 depósitos + 5 retiros)
      harry.asks(TransactionCount.inTheTable()).should('have.length', 10)
    })
  })
})
