import Agent from '#models/agent'
import LetterMission from '#models/letter_mission'
import Period from '#models/period'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import { letterValidator, updateLetterValidator } from '#validators/letter'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class LetterController 
{
    /**
    * Affiche la liste des lettres de mission avec pagination, recherche et filtres d'alertes.
    */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge le profil de l'utilisateur connecté.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupère le numéro de la page actuelle.
        const page = request.input('page', 1)
        // Définit le nombre de lettres à afficher par page.
        const limit = await user.getItemsPerPage()
        // Récupère le texte saisi dans la barre de recherche.
        const search = request.input('search', '').trim()

        // Récupère le type de filtre d'alerte transmis dans l'URL.
        const alert = request.input('alert', '')

        // Récupère les agents pour les listes déroulantes des formulaires.
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')
        // Récupère les périodes pour les listes déroulantes des formulaires.
        const periods = await Period.query().orderBy('start_date', 'asc')

        // Requête principale des lettres de mission avec chargement des relations
        // Prépare la requête principale des lettres de mission.
        const query = LetterMission.query().preload('agent').preload('period').orderBy('letter_date', 'asc').orderBy('id', 'asc')

        // Vérifie si l'utilisateur a cliqué sur l'alerte des lettres sans évaluation.
        if (alert === 'without_evaluation') 
        {
            // Récupère uniquement les lettres qui ne possèdent aucune évaluation.
            query.whereDoesntHave('evaluations', () => {})

        }

        // Vérifie si l'utilisateur a saisi un texte de recherche.
        if (search) 
        {
            // Regroupe les différentes conditions de recherche.
            query.where((builder) => {
                builder
                    // Recherche dans la référence de la lettre.
                    .whereILike('reference', `%${search}%`)
                    // Recherche dans l'objectif.
                    .orWhereILike('objective', `%${search}%`)
                    // Recherche dans le résultat attendu.
                    .orWhereILike('expected_result', `%${search}%`)
                    // Recherche dans la description.
                    .orWhereILike('description', `%${search}%`)
                    // Recherche dans la date de la lettre.
                    .orWhereRaw('CAST(letter_date AS TEXT) ILIKE ?', [`%${search}%`])

                // Recherche dans les informations de l'agent associé.
                .orWhereHas('agent', (agentQuery) => {
                    agentQuery
                        .whereILike('last_name', `%${search}%`)
                        .orWhereILike('first_name', `%${search}%`)
                })

                // Recherche dans les informations de la période associée.
                .orWhereHas('period', (periodQuery) => {
                    periodQuery
                        .whereILike('name_period', `%${search}%`)
                        .orWhereILike('type_period', `%${search}%`)
                })
            })
        }

        
        // Exécute la requête et récupère les lettres avec pagination.
        const letters = await query.paginate(page, limit)

        // Affiche la page des lettres de mission.
        return view.render('pages/letter/letter', {
           
            // Transmet l'utilisateur connecté.
            user,
            // Transmet les lettres récupérées.
            letters,
            // Transmet les agents.
            agents,
            // Transmet les périodes.
            periods,
            // Transmet le filtre d'alerte à la vue Edge.
            alert,
        })
    }

    /**
     * Traite l'enregistrement d'une nouvelle lettre de mission.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        const payload = await request.validateUsing(letterValidator)

       const letter = await LetterMission.create({
            reference: payload.reference,
            letterDate: payload.letter_date,
            objective: payload.objective,
            description: payload.description || null,
            expectedResult: payload.expected_result,
            agentId: payload.agent_id,
            periodId: payload.period_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'LetterMission',
            subjectId: letter.id,
            description: 'A ajouté une nouvelle lettre de mission',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les lettres de mission.
        await ActivityNotificationService.sendToUsersWithPermission('letters.view', {
            title: 'Nouvelle lettre de mission',
            message: `La lettre de mission ${letter.reference} a été ajoutée avec succès.`,
            type: 'success',
            link: null,
        })

        session.flash('success', 'La lettre de mission a été ajoutée avec succès.')
        return response.redirect().toRoute('show.letter')
    }

    /**
     * Traite la modification d'une lettre de mission existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const letter = await LetterMission.findOrFail(params.id)

        const payload = await request.validateUsing(updateLetterValidator, {
            meta: {
                letterId: Number(letter.id),
            },
        })

        letter.reference = payload.reference
        letter.letterDate = payload.letter_date
        letter.objective = payload.objective
        letter.description = payload.description || null
        letter.expectedResult = payload.expected_result
        letter.agentId = payload.agent_id
        letter.periodId = payload.period_id
        letter.updatedBy = auth.user!.id
        letter.updatedAt = DateTime.now()

        await letter.save()

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'LetterMission',
            subjectId: letter.id,
            description: 'A modifié une lettre de mission',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les lettres de mission.
        await ActivityNotificationService.sendToUsersWithPermission('letters.view', {
            title: 'Lettre de mission modifiée',
            message: `La lettre de mission ${letter.reference} a été modifiée.`,
            type: 'info',
            link: null,
        })

        session.flash('success', 'La lettre de mission a été modifiée avec succès.')
        return response.redirect().toRoute('show.letter')
    }

    /**
     * Traite la suppression d'une lettre de mission.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            const letter = await LetterMission.findOrFail(params.id)

            // Conserve la référence avant la suppression
            const reference = letter.reference

            // Enregistre l'activité dans le journal des activités
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'LetterMission',
                subjectId: letter.id,
                description: 'A supprimé une lettre de mission',
            })


            // Supprime la lettre de mission
            await letter.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les lettres de mission.
            await ActivityNotificationService.sendToUsersWithPermission('letters.view', {
                title: 'Lettre de mission supprimée',
                message: `La lettre de mission ${reference} a été supprimée.`,
                type: 'warning',
                link: null,
            })

            session.flash('success', 'La lettre de mission a été supprimée avec succès.')
            return response.redirect().toRoute('show.letter')
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', 'Impossible de supprimer cette lettre de mission car elle est liée à d’autres enregistrements.')
                return response.redirect().back()
            }

            session.flash('error', 'Impossible de supprimer la lettre de mission sélectionnée.')
            return response.redirect().back()
        }
    }
}