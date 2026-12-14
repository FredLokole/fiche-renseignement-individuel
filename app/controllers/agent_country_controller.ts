// Importe le modèle Agent pour manipuler les agents.
import Agent from '#models/agent'

// Importe le modèle AgentCountry pour manipuler les visites des agents.
import AgentCountry from '#models/agent_countrie'

// Importe le modèle Countrie pour manipuler les pays.
import Countrie from '#models/countrie'

// Importe les validateurs utilisés pour créer et modifier une visite.
import { agentCountryValidator, updateAgentCountryValidator } from '#validators/agent_country'

// Importe le type HttpContext fourni par AdonisJS.
import type { HttpContext } from '@adonisjs/core/http'

// Déclare le contrôleur qui gère les pays visités par les agents.
export default class AgentCountryController {
  // Affiche la liste des visites des agents.
  async show({ view, auth, request }: HttpContext) {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!

    // Charge le profil associé à l'utilisateur connecté.
    await user.load('profil')

    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    // Récupère le numéro de page depuis l'URL.
    // Si aucune page n'est indiquée, la page 1 est utilisée.
    const page = request.input('page', 1)

    // Récupère le texte de recherche.
    // Si aucun texte n'est fourni, on utilise une chaîne vide.
    // trim() supprime les espaces inutiles.
    const search = request.input('search', '').trim()

    // Récupère tous les agents.
    // Les agents sont triés par nom puis par prénom.
    const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

    // Récupère tous les pays.
    // Les pays sont triés par ordre alphabétique.
    const countries = await Countrie.query().orderBy('name_country', 'asc')

    // Prépare la requête permettant de récupérer les visites.
    const query = AgentCountry.query()

      // Charge les informations de l'agent lié à chaque visite.
      .preload('agent')

      // Charge les informations du pays lié à chaque visite.
      .preload('country')

      // Trie les visites par ID croissant.
      .orderBy('id', 'asc')

    // Vérifie si l'utilisateur a effectué une recherche.
    if (search) {
      // Ajoute les conditions de recherche à la requête.
      query.where((builder) => {
        // Recherche dans les informations liées à l'agent.
        builder
          .whereHas('agent', (agentQuery) => {
            // Recherche le texte dans le nom de famille.
            agentQuery
              .whereILike('last_name', `%${search}%`)

              // Recherche également le texte dans le prénom.
              .orWhereILike('first_name', `%${search}%`)
          })

          // Recherche également dans les informations liées au pays.
          .orWhereHas('country', (countryQuery) => {
            // Recherche le texte dans le nom du pays.
            countryQuery.whereILike('name_country', `%${search}%`)
          })

          // Recherche également le texte dans le motif de visite.
          .orWhereILike('purpose', `%${search}%`)
      })
    }

    // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
    const limit = await user.getItemsPerPage()

    // Exécute la requête avec pagination.
    const agentCountries = await query.paginate(page, limit)

    // Affiche la page Edge contenant la liste des visites.
    return view.render('pages/agent_country/agent_country', {
      // Envoie l'utilisateur connecté à la vue.
      user,

      // Envoie la liste paginée des visites à la vue.
      agentCountries,

      // Envoie la liste des agents à la vue.
      agents,

      // Envoie la liste des pays à la vue.
      countries,
    })
  }

  // Ajoute une nouvelle visite d'un agent dans un pays.
  async store({ request, response, session }: HttpContext) {
    // Valide les données reçues du formulaire de création.
    const payload = await request.validateUsing(agentCountryValidator)

    // Récupère la date de visite validée.
    const visitDate = payload.visit_date

    // Recherche si une visite identique existe déjà.
    const existing = await AgentCountry.query()

      // Vérifie le même agent.
      .where('agent_id', payload.agent_id)

      // Vérifie le même pays.
      .where('country_id', payload.country_id)

      // Vérifie la même date.
      .where('visit_date', visitDate.toSQLDate()!)

      // Récupère le premier doublon trouvé.
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)

    // Construit le nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    // Vérifie si une visite identique existe déjà.
    if (existing) {
      // Enregistre un message d'erreur dans la session.
      session.flash(
        'error',
        `Cette visite dans ce pays est déjà enregistrée pour l'agent ${agentName} à la date du ${payload.visit_date}.`
      )

      // Retourne au formulaire précédent.
      return response.redirect().back()
    }

    // Crée une nouvelle visite dans la base de données.
    await AgentCountry.create({
      // Enregistre l'ID de l'agent.
      agentId: payload.agent_id,

      // Enregistre l'ID du pays.
      countryId: payload.country_id,

      // Enregistre la date de visite.
      visitDate,

      // Enregistre le motif.
      // Si aucun motif n'est fourni, on enregistre null.
      purpose: payload.purpose || null,
    })

    // Prépare un message de succès.
    session.flash(
      'success',
      `La visite dans le pays a été ajoutée avec succès pour l'agent ${agentName}.`
    )

    // Redirige vers la page contenant la liste des visites.
    return response.redirect().toRoute('show.agent.country')
  }

  // Modifie une visite existante.
  async update({ request, response, params, session }: HttpContext) {
    // Recherche la visite à modifier grâce à son ID.
    const agentCountry = await AgentCountry.findOrFail(params.id)

    // Valide les données du formulaire de modification.
    const payload = await request.validateUsing(updateAgentCountryValidator)

    // Récupère la nouvelle date de visite.
    const visitDate = payload.visit_date

    // Recherche un éventuel doublon.
    const existing = await AgentCountry.query()

      // Vérifie le même agent.
      .where('agent_id', payload.agent_id)

      // Vérifie le même pays.
      .where('country_id', payload.country_id)

      // Vérifie la même date.
      .where('visit_date', visitDate.toSQLDate()!)

      // Ignore la visite actuellement modifiée.
      .whereNot('id', agentCountry.id)

      // Récupère le premier doublon.
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)

    // Construit le nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    // Vérifie si une autre visite identique existe.
    if (existing) {
      // Affiche un message d'erreur.
      session.flash(
        'error',
        `Cette visite dans ce pays est déjà enregistrée pour l'agent ${agentName} à la date du ${payload.visit_date}.`
      )

      // Retourne au formulaire.
      return response.redirect().back()
    }

    // Modifie l'agent associé à la visite.
    agentCountry.agentId = payload.agent_id

    // Modifie le pays associé à la visite.
    agentCountry.countryId = payload.country_id

    // Modifie la date de visite.
    agentCountry.visitDate = visitDate

    // Modifie le motif de visite.
    // Si le motif est vide, on enregistre null.
    agentCountry.purpose = payload.purpose || null

    // Enregistre les modifications dans la base de données.
    await agentCountry.save()

    // Prépare un message de succès.
    session.flash(
      'success',
      `La visite dans le pays a été modifiée avec succès pour l'agent ${agentName}.`
    )

    // Redirige vers la liste des visites.
    return response.redirect().toRoute('show.agent.country')
  }

  // Supprime une visite existante.
  async destroy({ params, response, session }: HttpContext) {
    // Recherche la visite grâce à son ID.
    const agentCountry = await AgentCountry.findOrFail(params.id)

    // Supprime la visite de la base de données.
    await agentCountry.delete()

    // Prépare un message de succès.
    session.flash('success', 'La visite du pays a été supprimée avec succès.')

    // Redirige vers la liste des visites.
    return response.redirect().toRoute('show.agent.country')
  }
}
