/**
 * ACTOR
 *
 * El Actor es el centro del patrón Screenplay.
 * Tiene Abilities, ejecuta Tasks y formula Questions.
 *
 * Uso:
 *   const harry = Actor.named('Harry').whoCan(BrowseTheWeb.using(cy))
 *   harry.attemptsTo(NavigateToHome.page())
 *   harry.asks(CurrentBalance.ofAccount())
 */

export class Actor {
  constructor(name) {
    this.name = name
    this.abilities = {}
  }

  static named(name) {
    return new Actor(name)
  }

  /** Otorga abilities al actor */
  whoCan(...abilities) {
    abilities.forEach((ability) => {
      this.abilities[ability.constructor.name] = ability
    })
    return this
  }

  /** Recupera una ability por clase */
  abilityTo(AbilityClass) {
    const ability = this.abilities[AbilityClass.name]
    if (!ability) {
      throw new Error(
        `El actor "${this.name}" no tiene la ability "${AbilityClass.name}". ` +
        `Usa actor.whoCan(${AbilityClass.name}.using(...)) primero.`
      )
    }
    return ability
  }

  /**
   * El actor intenta realizar una lista de Tasks.
   * Cada Task recibe al actor para que pueda usar sus abilities.
   */
  attemptsTo(...tasks) {
    tasks.forEach((task) => task.performAs(this))
    return this
  }

  /**
   * El actor formula una Question sobre el estado del sistema.
   * Las Questions retornan el valor para ser usado en assertions.
   */
  asks(question) {
    return question.answeredBy(this)
  }
}
