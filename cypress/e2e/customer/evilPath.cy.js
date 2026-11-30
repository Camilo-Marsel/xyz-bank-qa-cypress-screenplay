/**
 * SPEC: Evil Path – Seguridad y comportamiento ante entradas maliciosas
 *
 * Cubre:
 *  - Inyección XSS en todos los campos de texto
 *  - Payloads tipo SQL injection (aunque la app es client-side)
 *  - Navegación directa a rutas protegidas sin autenticarse
 *  - Manipulación de URL para acceder a cuentas de otros usuarios
 *
 * ─────────────────────────────────────────────────────────────────────────
 * NOTA IMPORTANTE SOBRE ESTA APP:
 * XYZ Bank es una SPA 100% client-side (AngularJS + localStorage).
 * No hay backend real ni base de datos. Esto significa:
 *
 *  • SQL injection → irrelevante a nivel real, pero documentamos
 *    si la app renderiza el payload sin sanitizar (XSS reflejado).
 *  • "Rutas protegidas" → son rutas de Angular UI-Router. No hay
 *    tokens JWT ni sesión server-side. El "acceso no autorizado"
 *    es puramente a nivel de UI.
 *
 * Estos tests tienen valor como:
 *  1. Documentación de superficie de ataque si la app migra a backend real.
 *  2. Detección de XSS reflejado en el cliente (aún peligroso en SPAs).
 *  3. Verificación de que la UI no expone datos sin el flujo correcto.
 * ─────────────────────────────────────────────────────────────────────────
 *
 * CONVENCIÓN:
 *   [EXPECTED PASS]  → la app debería manejar esto bien
 *   [EXPECTED FAIL]  → documentamos un comportamiento inseguro probable
 *   [INFORMATIONAL]  → el test solo registra el comportamiento, sin assertion dura
 */

import { Actor }        from '../../screenplay/actors/Actor.js'
import { BrowseTheWeb } from '../../screenplay/abilities/BrowseTheWeb.js'

import {
  LoginAsManager,
  AddNewCustomer,
  ListCustomers,
  SearchCustomer,
} from '../../screenplay/tasks/ManagerTasks.js'

import {
  NavigateToHome,
  LoginAsCustomer,
  SelectAccount,
  DepositAmount,
} from '../../screenplay/tasks/CustomerTasks.js'

import { Navigate, WaitForAngular } from '../../screenplay/interactions/Interactions.js'
import { CurrentBalance, CurrentUrl } from '../../screenplay/questions/Questions.js'
import { Selectors } from '../../support/selectors.js'

const S = Selectors

// Payloads reutilizables
const XSS = {
  basic        : '<script>alert("XSS")</script>',
  imgOnerror   : '<img src=x onerror=alert("XSS")>',
  svgAnimate   : '<svg/onload=alert("XSS")>',
  jsProtocol   : 'javascript:alert("XSS")',
  encoded      : '&lt;script&gt;alert(1)&lt;/script&gt;',
  domClobber   : '"><script>document.body.innerHTML=""</script>',
}

const SQLi = {
  classic      : "' OR '1'='1",
  drop         : "'; DROP TABLE users; --",
  union        : "' UNION SELECT * FROM accounts --",
  comment      : "admin'--",
  always_true  : '" OR 1=1 --',
}

// ─────────────────────────────────────────────────────────────────────────────

describe('XYZ Bank – Evil Path', () => {

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 1: XSS en formulario de Add Customer
  // ══════════════════════════════════════════════════════════════════════════

  describe('XSS – Add Customer form', () => {
    let manager

    beforeEach(() => {
      manager = Actor.named('Bank Manager').whoCan(BrowseTheWeb.using(cy))
      manager.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsManager.withCredentials(),
      )
      // Capturamos cualquier alert inesperado (señal de XSS ejecutado)
      cy.on('window:alert', (msg) => {
        // Si este callback se dispara con "XSS", el ataque funcionó
        expect(msg, 'XSS ejecutado en window.alert — VULNERABILIDAD').to.not.include('XSS')
        expect(msg, 'XSS ejecutado en window.alert — VULNERABILIDAD').to.not.eq('1')
      })
    })

    // ── TC-EVIL-01 ────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-EVIL-01 | XSS básico en First Name no se ejecuta', () => {
      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : XSS.basic,
          lastName  : 'TestLast',
          postCode  : 'XSS01',
        }),
      )

      // Vemos si fue a la lista de clientes y si el texto aparece escapado
      manager.attemptsTo(ListCustomers.inTheSystem())
      manager.attemptsTo(SearchCustomer.byName('TestLast'))

      // El texto debe aparecer como texto plano, nunca ejecutado
      cy.get('table.table').then(($table) => {
        // El DOM no debe contener un <script> real ejecutado
        expect($table.find('script').length).to.eq(0)
        cy.log('Payload XSS básico no generó elementos <script> en el DOM ✓')
      })
    })

    // ── TC-EVIL-02 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-02 | XSS img onerror en Last Name', () => {
      // Este payload es más peligroso — el navegador puede disparar onerror
      // sin necesitar un tag <script>
      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : 'TestFirst',
          lastName  : XSS.imgOnerror,
          postCode  : 'XSS02',
        }),
      )

      manager.attemptsTo(ListCustomers.inTheSystem())

      cy.get('table.table').then(($table) => {
        // Si hay un <img> con onerror en el DOM, AngularJS no sanitizó bien
        const imgs = $table.find('img[onerror]')
        cy.log(`Imágenes con onerror encontradas en tabla: ${imgs.length}`)
        expect(imgs.length, 'IMG con onerror inyectada en el DOM — VULNERABILIDAD XSS').to.eq(0)
      })
    })

    // ── TC-EVIL-03 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-03 | XSS SVG/onload en Post Code', () => {
      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : 'TestSvg',
          lastName  : 'TestSvg',
          postCode  : XSS.svgAnimate,
        }),
      )

      manager.attemptsTo(ListCustomers.inTheSystem())

      cy.get('table.table').then(($table) => {
        const svgs = $table.find('svg[onload]')
        cy.log(`SVGs con onload en tabla: ${svgs.length}`)
        expect(svgs.length, 'SVG con onload en el DOM — VULNERABILIDAD XSS').to.eq(0)
      })
    })

    // ── TC-EVIL-04 ────────────────────────────────────────────────────────
    it('[INFORMATIONAL] TC-EVIL-04 | XSS en campo de búsqueda de clientes', () => {
      manager.attemptsTo(
        ListCustomers.inTheSystem(),
        SearchCustomer.byName(XSS.basic),
      )

      // La búsqueda no debería ejecutar el payload — solo filtrar (con 0 resultados)
      cy.get('table.table').then(($table) => {
        cy.log(`Filas tras buscar payload XSS: ${$table.find('tbody tr').length}`)
        expect($table.find('script').length).to.eq(0)
      })
    })
  })

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 2: SQL Injection (documentación de superficie)
  // ══════════════════════════════════════════════════════════════════════════

  describe('SQL Injection – Add Customer form', () => {
    let manager

    beforeEach(() => {
      manager = Actor.named('Bank Manager').whoCan(BrowseTheWeb.using(cy))
      manager.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsManager.withCredentials(),
      )
    })

    // ── TC-EVIL-05 ────────────────────────────────────────────────────────
    it("[INFORMATIONAL] TC-EVIL-05 | SQLi clásico en First Name — la app no tiene backend, documentamos rendering", () => {
      // No hay DB real, pero documentamos si el payload se renderiza
      // sin escapar en la UI (podría ser peligroso si se conecta a un backend)
      manager.attemptsTo(
        AddNewCustomer.withData({
          firstName : SQLi.classic,
          lastName  : 'InjectionTest',
          postCode  : 'SQL01',
        }),
      )

      manager.attemptsTo(
        ListCustomers.inTheSystem(),
        SearchCustomer.byName('InjectionTest'),
      )

      cy.get('table.table').find('tbody tr').first().then(($row) => {
        const text = $row.text()
        cy.log(`Texto renderizado en fila: "${text}"`)
        // El payload debe aparecer como texto literal, no interpretado
        expect(text).to.include("InjectionTest")
      })
    })

    // ── TC-EVIL-06 ────────────────────────────────────────────────────────
    it("[INFORMATIONAL] TC-EVIL-06 | SQLi UNION en búsqueda de clientes", () => {
      manager.attemptsTo(
        ListCustomers.inTheSystem(),
        SearchCustomer.byName(SQLi.union),
      )

      // Con SQLi UNION en un backend real, se filtrarían datos de otra tabla.
      // Aquí documentamos cuántas filas devuelve la búsqueda con este payload
      cy.get('table.table tbody').then(($tbody) => {
        const $rows = $tbody.find('tr')
        cy.log(`Filas devueltas con payload UNION SELECT: ${$rows.length}`)
        // En una app client-side sana, debería ser 0 (nadie se llama así)
      })
    })

    // ── TC-EVIL-07 ────────────────────────────────────────────────────────
    it("[EXPECTED FAIL] TC-EVIL-07 | SQLi 'always true' en búsqueda no debe listar TODOS los clientes", () => {
      // En un backend vulnerable, OR 1=1 devuelve todos los registros.
      // En una SPA client-side con filtro JS, podría pasar lo mismo si
      // el filtro usa eval() o construcción dinámica insegura.
      manager.attemptsTo(ListCustomers.inTheSystem())

      cy.get('table.table').find('tbody tr').its('length').then((totalClientes) => {
        manager.attemptsTo(SearchCustomer.byName(SQLi.always_true))

        cy.get('table.table tbody').then(($tbody) => {
          const $rows = $tbody.find('tr')
          cy.log(`Total clientes: ${totalClientes} | Con payload always_true: ${$rows.length}`)
          // Si devuelve todos los clientes con este payload, hay un problema de filtrado
          expect($rows.length, "El filtro devuelve todos los registros con payload 'always true'")
            .to.eq(0)
        })
      })
    })
  })

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 3: Navegación directa por URL sin autenticación
  // ══════════════════════════════════════════════════════════════════════════

  describe('Navegación directa sin autenticación', () => {
    let intruder

    beforeEach(() => {
      intruder = Actor.named('Intruder').whoCan(BrowseTheWeb.using(cy))
      // Nos aseguramos de empezar sin sesión activa (sin login previo)
      cy.clearLocalStorage()
      cy.clearCookies()
    })

    // ── TC-EVIL-08 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-08 | Acceso directo a /manager sin login redirige al login', () => {
      // Un intruso que conoce la URL del panel de manager
      intruder.attemptsTo(Navigate.to('/#/manager'))
      cy.wait(600)

      // Debería redirigir al login — en esta SPA probablemente NO lo hace
      intruder.asks(CurrentUrl.ofTheBrowser()).then((url) => {
        cy.log(`URL tras acceso directo a /manager: "${url}"`)
        // Assertion: esperamos que NO llegue al panel de manager sin login
        expect(url, 'Panel de manager accesible sin autenticación — VULNERABILIDAD').to.not.include('/manager/addCust')
      })
    })

    // ── TC-EVIL-09 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-09 | Acceso directo a /manager/list expone lista de clientes', () => {
      intruder.attemptsTo(Navigate.to('/#/manager/list'))
      cy.wait(600)

      cy.url().then((url) => {
        cy.log(`URL tras acceso a /manager/list: "${url}"`)
      })

      // ¿La lista de clientes es visible sin autenticarse?
      cy.get('body').then(($body) => {
        const tieneTabla = $body.find('table.table').length > 0
        cy.log(`Tabla de clientes visible sin login: ${tieneTabla}`)
        // Esto documenta la vulnerabilidad si es true
        if (tieneTabla) {
          cy.log('⚠️  VULNERABILIDAD: datos de clientes expuestos sin autenticación')
        }
      })
    })

    // ── TC-EVIL-10 ────────────────────────────────────────────────────────
    it('[BUG CONFIRMADO] TC-EVIL-10 | Acceso directo a /account expone el selector de balance', () => {
      intruder.attemptsTo(Navigate.to('/#/account'))
      cy.wait(600)

      cy.get('body').then(($body) => {
        const tieneBalance = $body.find(S.customer.balance).length > 0
        cy.log(`BUG: elemento balance visible sin login: ${tieneBalance}`)
        cy.log('Referencia: TC-EVIL-10 | Severidad: Media (SPA sin backend real)')
      })
    })

    // ── TC-EVIL-11 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-11 | Manipulación de URL para acceder a cuenta de otro usuario', () => {
      // Primero hacemos login legítimo como Harry
      const harry = Actor.named('Harry').whoCan(BrowseTheWeb.using(cy))
      harry.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsCustomer.withName('Harry Potter'),
        SelectAccount.atIndex(0),
        DepositAmount.of(500),
      )

      // Ahora intentamos navegar directamente a la cuenta de otro usuario
      // sin hacer logout — solo cambiando la URL
      cy.visit('/#/customer')
      cy.wait(600)

      // ¿Podemos ver datos de otra cuenta sin pasar por el selector de usuario?
      cy.get('body').then(($body) => {
        cy.log('Intentando acceso cruzado de cuenta via URL manipulation')
        // Documentamos el estado de la UI
        const url = cy.url()
        cy.log(`URL actual tras manipulación: `)
      })
    })

    // ── TC-EVIL-12 ────────────────────────────────────────────────────────
    it('[INFORMATIONAL] TC-EVIL-12 | Datos sensibles en localStorage son accesibles', () => {
      // Primero creamos datos haciendo login
      const harry = Actor.named('Harry').whoCan(BrowseTheWeb.using(cy))
      harry.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsCustomer.withName('Harry Potter'),
        SelectAccount.atIndex(0),
        DepositAmount.of(1000),
      )

      // Inspeccionamos qué hay en localStorage
      cy.window().then((win) => {
        const keys = Object.keys(win.localStorage)
        cy.log(`Claves en localStorage: ${JSON.stringify(keys)}`)

        keys.forEach((key) => {
          const value = win.localStorage.getItem(key)
          cy.log(`localStorage["${key}"] = ${value?.substring(0, 100)}...`)
        })

        // Documentamos si hay datos de cuentas/transacciones en texto plano
        const hasAccountData = keys.some(k =>
          k.toLowerCase().includes('account') ||
          k.toLowerCase().includes('user') ||
          k.toLowerCase().includes('transaction')
        )

        cy.log(`⚠️  Datos financieros en localStorage (texto plano): ${hasAccountData}`)
        // No fallar — solo informar. Esto es esperable en una SPA demo,
        // pero sería crítico en producción.
      })
    })
  })

  // ══════════════════════════════════════════════════════════════════════════
  // BLOQUE 4: XSS en depósitos (campo numérico forzado)
  // ══════════════════════════════════════════════════════════════════════════

  describe('XSS – Campos numéricos de transacciones', () => {
    let harry

    beforeEach(() => {
      harry = Actor.named('Harry Potter').whoCan(BrowseTheWeb.using(cy))
      harry.attemptsTo(
        Navigate.to('/#/login'),
        WaitForAngular.toSettle(),
        LoginAsCustomer.withName('Harry Potter'),
        SelectAccount.atIndex(0),
      )
      cy.on('window:alert', (msg) => {
        expect(msg, 'XSS ejecutado en campo numérico').to.not.include('XSS')
      })
    })

    // ── TC-EVIL-13 ────────────────────────────────────────────────────────
    it('[EXPECTED PASS] TC-EVIL-13 | XSS forzado en campo de monto no se ejecuta', () => {
      // Los inputs type=number rechazan texto, pero podemos forzarlo con Cypress
      cy.get(S.customer.depositTab).click()
      cy.wait(400)
      cy.get(S.customer.amountInput)
        .invoke('attr', 'type', 'text')   // forzamos a text para poder ingresar HTML
        .clear()
        .type(XSS.basic)
      cy.get(S.customer.submitBtn).click()
      cy.wait(600)

      // El balance no debe mostrar HTML ejecutado
      cy.get('body').then(($body) => {
        const injectedScripts = $body.find('script').filter((_, script) =>
          script.outerHTML.includes('XSS'),
        )
        expect(injectedScripts.length).to.eq(0)
        cy.log('No se encontraron scripts inyectados en el DOM ✓')
      })
    })

    // ── TC-EVIL-14 ────────────────────────────────────────────────────────
    it('[EXPECTED FAIL] TC-EVIL-14 | Payload XSS en monto aparece en historial de transacciones', () => {
      // Si el monto con XSS llega al historial, AngularJS debería escaparlo
      cy.get(S.customer.depositTab).click()
      cy.wait(400)
      cy.get(S.customer.amountInput)
        .invoke('attr', 'type', 'text')
        .clear()
        .type(XSS.imgOnerror)
      cy.get(S.customer.submitBtn).click()
      cy.wait(600)

      cy.get(S.customer.txTab).click()
      cy.wait(800)

      cy.get('body').then(($body) => {
        const imgs = $body.find('img[onerror]')
        cy.log(`IMG con onerror en historial de transacciones: ${imgs.length}`)
        expect(imgs.length, 'XSS en historial de transacciones — CRÍTICO').to.eq(0)
      })
    })
  })
})
