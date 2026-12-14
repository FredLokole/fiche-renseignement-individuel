import Agent from '#models/agent'
import AgentExpertise from '#models/agent_expertise'
import DomainExpertise from '#models/domain_expertise'
import { agentExpertiseValidator, updateAgentExpertiseValidator } from '#validators/agent_expertise'
import type { HttpContext } from '@adonisjs/core/http'

export default class AgentExpertiseController {
  async show({ view, auth, request }: HttpContext) {
    const user = auth.user!
    await user.load('profil')
    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    const page = request.input('page', 1)
    const search = request.input('search', '').trim()
    const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')
    const domains = await DomainExpertise.query().orderBy('name_domain', 'asc')
    const query = AgentExpertise.query().preload('agent').preload('domain').orderBy('id', 'asc')

    if (search) {
      query.where((builder) => {
        builder
          .whereHas('agent', (agentQuery) => {
            agentQuery
              .whereILike('last_name', `%${search}%`)
              .orWhereILike('first_name', `%${search}%`)
          })
          .orWhereHas('domain', (domainQuery) => {
            domainQuery.whereILike('name_domain', `%${search}%`)
          })
          .orWhereILike('level_expertise', `%${search}%`)
      })
    }

    // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
    const limit = await user.getItemsPerPage()

    // Exécute la requête avec pagination.
    const agentExpertises = await query.paginate(page, limit)

    return view.render('pages/agent_expertise/agent_expertise', {
      user,
      agentExpertises,
      agents,
      domains,
    })
  }

  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(agentExpertiseValidator)
    const existing = await AgentExpertise.query()
      .where('agent_id', payload.agent_id)
      .where('domain_id', payload.domain_id)
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)
    // Construit le nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    if (existing) {
      // Message d'erreur.
      session.flash(
        'error',
        `Ce domaine d’expertise est déjà enregistré pour l'agent ${agentName}.`
      )
      return response.redirect().back()
    }

    await AgentExpertise.create({
      agentId: payload.agent_id,
      domainId: payload.domain_id,
      levelExpertise: payload.level_expertise,
      yearsExperience: payload.years_experience,
    })

    session.flash(
      'success',
      `Le domaine d’expertise a été ajouté avec succès pour l’agent ${agentName}.`
    )
    return response.redirect().toRoute('show.agent.expertise')
  }

  async update({ request, response, params, session }: HttpContext) {
    const agentExpertise = await AgentExpertise.findOrFail(params.id)
    const payload = await request.validateUsing(updateAgentExpertiseValidator)
    const existing = await AgentExpertise.query()
      .where('agent_id', payload.agent_id)
      .where('domain_id', payload.domain_id)
      .whereNot('id', agentExpertise.id)
      .first()

    // Récupère l'agent concerné.
    const agent = await Agent.findOrFail(payload.agent_id)
    // Nom complet de l'agent.
    const agentName = `${agent.lastName} ${agent.firstName}`

    if (existing) {
      // Message d'erreur.
      session.flash(
        'error',
        `Ce domaine d’expertise est déjà enregistré pour l'agent ${agentName}.`
      )
      return response.redirect().back()
    }

    agentExpertise.agentId = payload.agent_id
    agentExpertise.domainId = payload.domain_id
    agentExpertise.levelExpertise = payload.level_expertise
    agentExpertise.yearsExperience = payload.years_experience
    await agentExpertise.save()

    session.flash(
      'success',
      `Le domaine d’expertise a été modifié avec succès pour l’agent ${agentName}.`
    )
    return response.redirect().toRoute('show.agent.expertise')
  }

  async destroy({ params, response, session }: HttpContext) {
    try {
      const agentExpertise = await AgentExpertise.findOrFail(params.id)
      await agentExpertise.delete()

      session.flash('success', 'L’expertise de l’agent a été supprimée.')
      return response.redirect().toRoute('show.agent.expertise')
    } catch {
      session.flash('error', 'Impossible de supprimer l’expertise sélectionnée.')
      return response.redirect().back()
    }
  }
}
