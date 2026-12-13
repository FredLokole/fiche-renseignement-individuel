import Agent from '#models/agent'
import AgentTraining from '#models/agent_training'
import TrainingContinuou from '#models/training_continuou'
import { agentTrainingValidator, updateAgentTrainingValidator } from '#validators/agent_training'
import type { HttpContext } from '@adonisjs/core/http'

export default class AgentTrainingController 
{
    /**
     * Affiche la liste des formations suivies par les agents avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        
        const search = request.input('search', '').trim()

        // Récupère les données associées pour les listes déroulantes des formulaires
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')
        const trainings = await TrainingContinuou.query().orderBy('title', 'asc')

        // Requête principale des formations suivies avec chargement des relations
        const query = AgentTraining.query().preload('agent').preload('training').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    // Recherche dans les informations de l'agent
                    .whereHas('agent', (agentQuery) => {
                        agentQuery
                            .whereILike('last_name', `%${search}%`)
                            .orWhereILike('first_name', `%${search}%`)
                    })

                    // Recherche dans les informations de la formation continue
                    .orWhereHas('training', (trainingQuery) => {
                        trainingQuery
                            .whereILike('title', `%${search}%`)
                            .orWhereILike('category', `%${search}%`)
                            .orWhereILike('type_training', `%${search}%`)
                            .orWhereILike('organization', `%${search}%`)
                            .orWhereILike('localization_training', `%${search}%`)
                    })

                    // Recherche par année de formation
                    .orWhereRaw('CAST(year_training AS TEXT) ILIKE ?', [`%${search}%`])
            })
        }

        // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
        const limit = await user.getItemsPerPage()
        // Exécute la requête avec pagination.
        const agentTrainings = await query.paginate(page, limit)

        return view.render('pages/agent_training/agent_training', {
            user,
            agentTrainings,
            agents,
            trainings,
        })
    }

    /**
     * Traite l'ajout d'une formation suivie par un agent.
     */
    async store({ request, response, session }: HttpContext) 
    {
        // Valide les données envoyées par le formulaire
        const payload = await request.validateUsing(agentTrainingValidator)

        // Vérifie si l'agent a déjà suivi cette formation cette même année
        const existing = await AgentTraining.query()
            .where('agent_id', payload.agent_id)
            .where('training_id', payload.training_id)
            .where('year_training', payload.year_training)
            .first()

        // Récupère l'agent concerné.
        const agent = await Agent.findOrFail(payload.agent_id)
        // Construit le nom complet de l'agent.
        const agentName = `${agent.lastName} ${agent.firstName}`

        if (existing) 
        {
            // Message d'erreur.
            session.flash('error', `L’agent ${agentName} est déjà enregistré pour cette formation au titre de l’année ${payload.year_training}.`)
            return response.redirect().back()
        }

        // Enregistre la formation suivie
        await AgentTraining.create({
            agentId: payload.agent_id,
            trainingId: payload.training_id,
            yearTraining: payload.year_training,
            certificateObtained: payload.certificate_obtained !== undefined ? Boolean(payload.certificate_obtained) : false,
        })

        session.flash('success', `La formation a été ajoutée avec succès pour l’agent ${agentName}.`)
        return response.redirect().toRoute('show.agent.training')
    }

    /**
     * Traite la modification d'une formation suivie existante.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const agentTraining = await AgentTraining.findOrFail(params.id)

        const payload = await request.validateUsing(updateAgentTrainingValidator)

        // Vérifie les doublons pour le même agent, même formation et même année
        const existing = await AgentTraining.query()
            .where('agent_id', payload.agent_id)
            .where('training_id', payload.training_id)
            .where('year_training', payload.year_training)
            .whereNot('id', agentTraining.id)
            .first()
        // Récupère l'agent concerné.
        const agent = await Agent.findOrFail(payload.agent_id)
        // Construit le nom complet de l'agent.
        const agentName = `${agent.lastName} ${agent.firstName}`

        if (existing) 
        {
            // Message d'erreur.
            session.flash('error', `L’agent ${agentName} est déjà enregistré pour cette formation au titre de l’année ${payload.year_training}.`)
            return response.redirect().back()
        }

        agentTraining.agentId = payload.agent_id
        agentTraining.trainingId = payload.training_id
        agentTraining.yearTraining = payload.year_training
        agentTraining.certificateObtained = payload.certificate_obtained !== undefined ? Boolean(payload.certificate_obtained) : false

        await agentTraining.save()

        session.flash('success', `La formation a été modifiée avec succès pour l’agent ${agentName}.`)
        return response.redirect().toRoute('show.agent.training')
    }

    /**
     * Traite la suppression d'une formation suivie.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const agentTraining = await AgentTraining.findOrFail(params.id)
            await agentTraining.delete()

            session.flash('success', 'La formation suivie a été supprimée avec succès.')
            return response.redirect().toRoute('show.agent.training')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la formation suivie sélectionnée.')
            return response.redirect().back()
        }
    }
}