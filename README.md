# XYZ Bank · QA E2E con Cypress y patrón Screenplay

Suite de pruebas end-to-end para la aplicación de demostración **XYZ Bank** ([GlobalSQA](https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login)), escrita en **Cypress + JavaScript** con el patrón **Screenplay** implementado desde cero (sin librerías externas de Screenplay).

Cubre los flujos principales de **cliente** y **gerente**, casos límite (*sad path*) y pruebas de seguridad básicas (*evil path*: XSS, SQL injection y acceso sin autenticación).

![Cypress](https://img.shields.io/badge/Cypress-13-17202C?logo=cypress) ![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E?logo=javascript&logoColor=black) ![Patrón](https://img.shields.io/badge/Patrón-Screenplay-6E40C9) ![Tests](https://img.shields.io/badge/casos-51-2EA44F)

---

## Qué se prueba

| Suite | Archivo | Casos | Enfoque |
|---|---|---|---|
| Customer Flow | `customer/customerFlow.cy.js` | 10 | Login, depósitos, retiros, balance, historial, reset, logout |
| Manager Flow | `manager/managerFlow.cy.js` | 10 | Alta de clientes, duplicados, cuentas en 3 monedas, búsqueda, eliminación |
| Sad Path | `customer/sadPath.cy.js` | 17 | Montos en 0, negativos, decimales, *overflow*, texto en campos numéricos, formularios incompletos |
| Evil Path | `customer/evilPath.cy.js` | 14 | XSS en formularios y montos, SQLi en búsqueda, acceso directo a rutas sin login, datos en `localStorage` |
| **Total** | | **51** | |

Los casos de sad y evil path están etiquetados según el resultado esperado:

- `[EXPECTED PASS]`: la aplicación se comporta correctamente.
- `[EXPECTED FAIL]`: la prueba documenta un defecto de la aplicación (por ejemplo, permite depositar montos negativos).
- `[BUG CONFIRMADO]`: defecto verificado, como el acceso directo a `/account` sin autenticación.
- `[INFORMATIONAL]`: comportamiento documentado sin criterio de aprobado o fallido.

Así la suite sirve también como **reporte de hallazgos** sobre la aplicación bajo prueba.

---

## Patrón Screenplay

En lugar de Page Objects, las pruebas se escriben desde el punto de vista de un **actor** que tiene **habilidades**, realiza **tareas** y hace **preguntas** sobre el sistema:

```js
harry.attemptsTo(
  LoginAsCustomer.withName('Harry Potter'),
  SelectAccount.atIndex(0),
  DepositAmount.of(1500),
)
harry.asks(CurrentBalance.shown()).should('eq', '1500')
```

```
SPEC (.cy.js)        → "Harry intenta depositar 1500"
   └─ ACTOR          → attemptsTo(...) / asks(...)
        ├─ ABILITIES     → BrowseTheWeb (puente con el navegador)
        ├─ TASKS         → DepositAmount, AddNewCustomer (lenguaje de negocio)
        │    └─ INTERACTIONS → Click, Type, Select (acciones atómicas)
        └─ QUESTIONS     → CurrentBalance, CustomerCount (observan sin modificar)
```

```
cypress/
├── e2e/                 # Especificaciones (customer, manager, sad, evil)
├── screenplay/
│   ├── actors/          # Actor: whoCan, attemptsTo, asks
│   ├── abilities/       # BrowseTheWeb
│   ├── tasks/           # CustomerTasks, ManagerTasks
│   ├── interactions/    # Click, Type, Select, Navigate
│   └── questions/       # CurrentBalance, CustomerCount, CurrentUrl...
├── support/
│   ├── e2e.js           # Setup global y comando cy.actor()
│   └── selectors.js     # Selectores centralizados (un solo lugar si cambia la UI)
└── fixtures/bank.json   # Datos de prueba
```

---

## Cómo ejecutarlo

Requisitos: Node.js 18 o superior.

```bash
npm install

npm run cy:open           # modo interactivo
npm run cy:run            # todas las pruebas en modo headless
npm run cy:run:customer   # solo flujo de cliente
npm run cy:run:manager    # solo flujo de gerente
npm run cy:run:sad        # solo sad path
npm run cy:run:evil       # solo evil path
```

> La aplicación bajo prueba es un sitio público de demostración; algunos resultados pueden variar si el sitio cambia o está lento.

---

## Proyectos relacionados

- [xyz-bank-qa-screenplay-serenity](https://github.com/Camilo-Marsel/xyz-bank-qa-screenplay-serenity): la misma aplicación automatizada con Screenplay en Java (Serenity BDD + Cucumber).

**Autor:** [Camilo Céspedes](https://github.com/Camilo-Marsel), estudiante de Ingeniería de Sistemas en la Universidad de Antioquia, enfocado en QA Automation.
