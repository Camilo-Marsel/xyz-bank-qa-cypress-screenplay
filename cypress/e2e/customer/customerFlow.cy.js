/**
 * SPEC: Customer Banking Flow
 *
 * Cubre:
 *  ✅ Login como cliente
 *  ✅ Depósito de dinero
 *  ✅ Retiro de dinero
 *  ✅ Verificación de balance (estado de resultados)
 *  ✅ Visualización de transacciones
 *  ✅ Logout
 *
 * Patrón: Screenplay puro (Actor → Tasks → Questions)
 */

import { Actor }           from '../../screenplay/actors/Actor.js'
import { BrowseTheWeb }    from '../../screenplay/abilities/BrowseTheWeb.js'

import {
  NavigateToHome,
  LoginAsCustomer,
  SelectAccount,
  DepositAmount,
  WithdrawAmount,
  ViewTransactions,
  ResetTransactions,
  Logout,
} from '../../screenplay/tasks/CustomerTasks.js'

import {
  CurrentBalance,
  TransactionCount,
  TransactionTableContent,
  CurrentUrl,
} from '../../screenplay/questions/Questions.js'

// ─────────────────────────────────────────────────────────────────────────────

describe('XYZ Bank – Customer Flow', () => {
  let data
  let harry  // Actor principal

  before(() => {
    cy.fixture('bank').then((json) => { data = json })
  })

  beforeEach(() => {
    harry = Actor.named('Harry Potter').whoCan(BrowseTheWeb.using(cy))
    harry.attemptsTo(NavigateToHome.page())
  })

  // ── TC-01: Login ──────────────────────────────────────────────────────────

  it('TC-01 | Harry puede hacer login como cliente', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
    )

    harry.asks(CurrentUrl.ofTheBrowser())
      .should('include', 'account')
  })

  // ── TC-02: Depósito ───────────────────────────────────────────────────────

  it('TC-02 | Harry puede depositar dinero y ver el balance actualizado', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(data.depositAmount),
    )

    // El mensaje de éxito aparece brevemente — validamos el balance
    harry.asks(CurrentBalance.shown())
      .should('eq', String(data.depositAmount))
  })

  // ── TC-03: Retiro ─────────────────────────────────────────────────────────

  it('TC-03 | Harry puede retirar dinero y el balance disminuye correctamente', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(data.depositAmount),
      WithdrawAmount.of(data.withdrawAmount),
    )

    harry.asks(CurrentBalance.shown())
      .should('eq', String(data.expectedBalanceAfterBoth))
  })

  // ── TC-04: Balance (Estado de resultados) ─────────────────────────────────

  it('TC-04 | El balance refleja correctamente múltiples operaciones', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(2000),
      DepositAmount.of(500),
      WithdrawAmount.of(300),
    )

    // Balance esperado: 2000 + 500 - 300 = 2200
    harry.asks(CurrentBalance.shown())
      .should('eq', '2200')
  })

  // ── TC-05: Ver transacciones ──────────────────────────────────────────────

  it('TC-05 | Harry puede ver el historial de transacciones', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(1000),
      WithdrawAmount.of(200),
      ViewTransactions.ofCurrentAccount(),
    )

    // Debe haber exactamente 2 filas: un crédito y un débito
    harry.asks(TransactionCount.inTheTable())
      .should('have.length', 2)
  })

  // ── TC-06: Tipo de transacción Credit ─────────────────────────────────────

  it('TC-06 | Un depósito se registra como transacción tipo "Credit"', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(750),
      ViewTransactions.ofCurrentAccount(),
    )

    harry.asks(TransactionTableContent.firstRow())
      .should('contain.text', 'Credit')
      .and('contain.text', '750')
  })

  // ── TC-07: Tipo de transacción Debit ──────────────────────────────────────

  it('TC-07 | Un retiro se registra como transacción tipo "Debit"', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(1000),
      WithdrawAmount.of(400),
      ViewTransactions.ofCurrentAccount(),
    )

    // La última fila debe ser el Debit
    cy.get('table.table tbody tr').last()
      .should('contain.text', 'Debit')
      .and('contain.text', '400')
  })

  // ── TC-08: Reset de transacciones ─────────────────────────────────────────

  it('TC-08 | Harry puede resetear el historial de transacciones', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(500),
      ViewTransactions.ofCurrentAccount(),
      ResetTransactions.ofCurrentAccount(),
    )

    harry.asks(TransactionCount.inTheTable())
      .should('have.length', 0)
  })

  // ── TC-09: No se puede retirar más del balance ────────────────────────────

  it('TC-09 | Un retiro mayor al balance es rechazado y el balance no cambia', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      DepositAmount.of(100),
      WithdrawAmount.of(9999),
    )

    // El balance no debe cambiar — el retiro fue rechazado
    harry.asks(CurrentBalance.shown())
      .should('eq', '100')
  })

  // ── TC-10: Logout ─────────────────────────────────────────────────────────

  it('TC-10 | Harry puede cerrar sesión y volver al selector de cliente', () => {
    harry.attemptsTo(
      LoginAsCustomer.withName('Harry Potter'),
      SelectAccount.atIndex(0),
      Logout.fromAccount(),
    )

    harry.asks(CurrentUrl.ofTheBrowser())
      .should('include', 'customer')
  })
})
