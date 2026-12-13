import Agent from '#models/agent'
import ProfessionalExperience from '#models/professional_experience'
import { experienceValidator, updateExperienceValidator } from '#validators/experience'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class ExperienceController 
{
    /**
     * Affiche la liste des expériences professionnelles avec pagination et recherche.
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
        const limit = await user.getItemsPerPage()
        const search = request.input('search', '').trim()

        // Récupère la liste des agents pour les formulaires modaux
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Requête principale des expériences professionnelles avec chargement de l'agent
        const query = ProfessionalExperience.query().preload('agent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('institution_previous', `%${search}%`)
                    .orWhereILike('position_held', `%${search}%`)
                    .orWhereILike('localization_previous', `%${search}%`)
                    .orWhereILike('reason_for_leaving', `%${search}%`)
            })
        }

        // Pagination
        const experiences = await query.paginate(page, limit)

        return view.render('pages/experience/experience', {
            user,
            experiences,
            agents,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle expérience professionnelle.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données envoyées par le formulaire.
        const payload = await request.validateUsing(experienceValidator)

        // Vérifie si cette même expérience existe déjà pour le même agent.
        const experienceExists = await ProfessionalExperience.query()
        .where('agent_id', payload.agent_id)
        .where('institution_previous', payload.institution_previous)
        .where('position_held', payload.position_held)
        .where('start_date', payload.start_date.toFormat('yyyy-MM-dd'))
        .first()

        // Si l'expérience existe déjà.
        if (experienceExists) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Cette expérience professionnelle est déjà enregistrée pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Crée l'enregistrement dans la table professional_experiences
        await ProfessionalExperience.create({
            institutionPrevious: payload.institution_previous,
            positionHeld: payload.position_held,
            localizationPrevious: payload.localization_previous,
            startDate: payload.start_date,
            endDate: payload.end_date,
            reasonForLeaving: payload.reason_for_leaving,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', "L'expérience professionnelle a été ajoutée avec succès.")
        return response.redirect().toRoute('show.experience')
       
    }

    /**
     * Traite la modification d'une expérience professionnelle.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        // Recherche l'expérience à modifier.
        const experience = await ProfessionalExperience.findOrFail(params.id)

        // Valide les nouvelles données.
        const payload = await request.validateUsing(updateExperienceValidator)

        // Vérifie si une autre expérience possède exactement la même combinaison.
        const experienceExists = await ProfessionalExperience.query()
        .where('agent_id', payload.agent_id)
        .where('institution_previous', payload.institution_previous)
        .where('position_held', payload.position_held)
        .where('start_date', payload.start_date.toFormat('yyyy-MM-dd'))
        .whereNot('id', experience.id)
        .first()

        // Si un doublon existe.
        if (experienceExists) {

            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Cette expérience professionnelle est déjà enregistrée pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Mise à jour des informations.
        experience.institutionPrevious = payload.institution_previous
        experience.positionHeld = payload.position_held
        experience.localizationPrevious = payload.localization_previous
        experience.startDate = payload.start_date
        experience.endDate = payload.end_date
        experience.reasonForLeaving = payload.reason_for_leaving
        experience.agentId = payload.agent_id
        experience.updatedBy = auth.user!.id
        experience.updatedAt = DateTime.now()

        // Sauvegarde.
        await experience.save()

        session.flash('success', "L'expérience professionnelle a été modifiée avec succès.")
        return response.redirect().toRoute('show.experience')
        
    }

    /**
     * Traite la suppression d'une expérience professionnelle.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const experience = await ProfessionalExperience.findOrFail(params.id)
            await experience.delete()

            session.flash('success', "L'expérience professionnelle a été supprimée avec succès.")
            return response.redirect().toRoute('show.experience')
        } 
        catch 
        {
            session.flash('error', "Impossible de supprimer l'expérience professionnelle.")
            return response.redirect().back()
        }
    }
}