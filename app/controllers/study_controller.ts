import Agent from '#models/agent'
import Study from '#models/study'
import { studyValidator, updateStudyValidator } from '#validators/study'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class StudyController 
{
    /**
     * Affiche la liste des études faites avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupère l'année actuelle
        const currentYear = new Date().getFullYear()
        // Crée un tableau contenant toutes les années
        const years = Array.from
        ({
            // Calcule le nombre d'années à créer
            length: currentYear + 1 - 1950 + 1 
        },
        // Pour chaque élément du tableau, calcule l'année correspondante 
        (_, index) => currentYear + 1 - index)

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = await user.getItemsPerPage()
        const search = request.input('search', '').trim()

        // Récupère la liste des agents pour les formulaires modaux
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Requête principale des études avec chargement de l'agent
        const query = Study.query().preload('agent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('field_of_study', `%${search}%`)
                    .orWhereILike('level', `%${search}%`)
                    .orWhereILike('institution_name', `%${search}%`)
                    .orWhereILike('location_study', `%${search}%`)
                    .orWhereILike('title_obtained', `%${search}%`)

                const searchNumber = Number.parseInt(search, 10)
                if (!Number.isNaN(searchNumber)) 
                {
                    builder.orWhere('year_study', searchNumber)
                }
            })
        }

        // Pagination
        const studies = await query.paginate(page, limit)

        return view.render('pages/study/study', {
            user,
            studies,
            agents,
            years,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle étude.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données envoyées par le formulaire.
        const payload = await request.validateUsing(studyValidator)

        // Vérifie si cette même étude existe déjà pour le même agent.
        const studyExists = await Study.query()
        .where('agent_id', payload.agent_id)
        .where('field_of_study', payload.field_of_study)
        .where('level', payload.level)
        .where('institution_name', payload.institution_name)
        .where('title_obtained', payload.title_obtained)
        .where('year_study', payload.year_study)
        .first()

        // Si l'étude existe déjà.
        if (studyExists) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Cette étude existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Crée l'enregistrement dans la table studies
        await Study.create({
            fieldOfStudy: payload.field_of_study,
            level: payload.level,
            institutionName: payload.institution_name,
            locationStudy: payload.location_study,
            titleObtained: payload.title_obtained,
            yearStudy: payload.year_study,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', "L'étude a été ajoutée avec succès.")
        return response.redirect().toRoute('show.study')
    }

    /**
     * Traite la modification d'une étude.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        // Recherche l'étude à modifier.
        const study = await Study.findOrFail(params.id)

        // Valide les nouvelles données.
        const payload = await request.validateUsing(updateStudyValidator)

        // Vérifie si une autre étude possède déjà
        // exactement la même combinaison.
        const studyExists = await Study.query()
        .where('agent_id', payload.agent_id)
        .where('field_of_study', payload.field_of_study)
        .where('level', payload.level)
        .where('institution_name', payload.institution_name)
        .where('title_obtained', payload.title_obtained)
        .where('year_study', payload.year_study)
        .whereNot('id', study.id)
        .first()

        // Si un doublon existe.
        if (studyExists) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Cette étude existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Mise à jour des informations.
        study.fieldOfStudy = payload.field_of_study
        study.level = payload.level
        study.institutionName = payload.institution_name
        study.locationStudy = payload.location_study
        study.titleObtained = payload.title_obtained
        study.yearStudy = payload.year_study
        study.agentId = payload.agent_id
        study.updatedBy = auth.user!.id
        study.updatedAt = DateTime.now()

        // Sauvegarde.
        await study.save()

        session.flash('success', "L'étude a été modifiée avec succès.")
        return response.redirect().toRoute('show.study')
    }

    /**
     * Traite la suppression d'une étude.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const study = await Study.findOrFail(params.id)
            await study.delete()

            session.flash('success', "L'étude a été supprimée avec succès.")
            return response.redirect().toRoute('show.study')
        } 
        catch 
        {
            session.flash('error', "Impossible de supprimer l'étude sélectionnée.")
            return response.redirect().back()
        }
    }
}