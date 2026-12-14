import Agent from '#models/agent'
import AgentLanguage from '#models/agent_language'
import Language from '#models/language'
import { agentLanguageValidator, updateAgentLanguageValidator } from '#validators/agent_language'
import type { HttpContext } from '@adonisjs/core/http'

export default class AgentLanguageController {
  async show({ view, auth, request }: HttpContext) {
    const user = auth.user!
    await user.load('profil')
    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    const page = request.input('page', 1)
    const search = request.input('search', '').trim()
    const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')
    const languages = await Language.query().orderBy('name_language', 'asc')
    const query = AgentLanguage.query().preload('agent').preload('language').orderBy('id', 'asc')

    if (search) {
      query.where((builder) => {
        builder
          .whereHas('agent', (agentQuery) => {
            agentQuery
              .whereILike('last_name', `%${search}%`)
              .orWhereILike('first_name', `%${search}%`)
          })
          .orWhereHas('language', (languageQuery) => {
            languageQuery
              .whereILike('name_language', `%${search}%`)
              .orWhereILike('type_language', `%${search}%`)
          })
          .orWhereILike('level_language', `%${search}%`)
      })
    }

    // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
    const limit = await user.getItemsPerPage()

    // Exécute la requête avec pagination.
    const agentLanguages = await query.paginate(page, limit)

    return view.render('pages/agent_language/agent_language', {
      user,
      agentLanguages,
      agents,
      languages,
    })
  }

  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(agentLanguageValidator)
    const existing = await AgentLanguage.query()
      .where('agent_id', payload.agent_id)
      .where('language_id', payload.language_id)
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)
    // Construit le nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    if (existing) {
      // Message d'erreur.
      session.flash('error', `Cette langue est déjà enregistrée pour l'agent ${agentName}.`)
      return response.redirect().back()
    }

    await AgentLanguage.create({
      agentId: payload.agent_id,
      languageId: payload.language_id,
      levelLanguage: payload.level_language,
    })

    session.flash('success', `La langue a été ajoutée avec succès pour l’agent ${agentName}.`)
    return response.redirect().toRoute('show.agent.language')
  }

  async update({ request, response, params, session }: HttpContext) {
    const agentLanguage = await AgentLanguage.findOrFail(params.id)
    const payload = await request.validateUsing(updateAgentLanguageValidator)
    const existing = await AgentLanguage.query()
      .where('agent_id', payload.agent_id)
      .where('language_id', payload.language_id)
      .whereNot('id', agentLanguage.id)
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)
    // Nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    if (existing) {
      // Message d'erreur.
      session.flash('error', `Cette langue est déjà enregistrée pour l'agent ${agentName}.`)
      return response.redirect().back()
    }

    agentLanguage.agentId = payload.agent_id
    agentLanguage.languageId = payload.language_id
    agentLanguage.levelLanguage = payload.level_language
    await agentLanguage.save()

    session.flash('success', `La langue a été modifiée avec succès pour l’agent ${agentName}.`)
    return response.redirect().toRoute('show.agent.language')
  }

  async destroy({ params, response, session }: HttpContext) {
    try {
      const agentLanguage = await AgentLanguage.findOrFail(params.id)
      await agentLanguage.delete()

      session.flash('success', 'La langue parlée a été supprimée avec succès.')
      return response.redirect().toRoute('show.agent.language')
    } catch {
      session.flash('error', 'Impossible de supprimer la langue parlée sélectionnée.')
      return response.redirect().back()
    }
  }
}
