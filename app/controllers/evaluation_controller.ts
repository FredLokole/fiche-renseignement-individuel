import Evaluation from '#models/evaluation'
import LetterMission from '#models/letter_mission'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import EvaluationCalculatorService from '#services/evaluation_calculator_service'
import { evaluationValidator, updateEvaluationValidator } from '#validators/evaluation'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class EvaluationController 
{
    /**
     * Affiche la liste des évaluations avec pagination et recherche.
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

        // Récupère les lettres de mission avec agent et période associés pour la sélection
        const letters = await LetterMission.query()
            .preload('agent')
            .preload('period')
            .orderBy('letter_date', 'asc')
            .orderBy('id', 'asc')

        // Requête principale des évaluations avec chargement des relations
        const query = Evaluation.query()
            .preload('letterMission', (letterQuery) => {
                letterQuery.preload('agent').preload('period')
            }).orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('rating', `%${search}%`)
                    .whereILike('average_score', `%${search}%`)
                    .orWhereILike('results_obtained', `%${search}%`)
                    .orWhereILike('observation', `%${search}%`)
                    .orWhereRaw('CAST(evaluation_date AS TEXT) ILIKE ?', [`%${search}%`])

                // Recherche via la lettre de mission associée
                .orWhereHas('letterMission', (letterQuery) => {
                    letterQuery
                        .whereILike('reference', `%${search}%`)
                        .orWhereILike('objective', `%${search}%`)
                        .orWhereHas('agent', (agentQuery) => {
                            agentQuery
                                .whereILike('last_name', `%${search}%`)
                                .orWhereILike('first_name', `%${search}%`)
                        })
                        .orWhereHas('period', (periodQuery) => {
                            periodQuery
                                .whereILike('name_period', `%${search}%`)
                                .orWhereILike('type_period', `%${search}%`)
                        })
                })
            })
        }

        // Pagination
        const evaluations = await query.paginate(page, limit)

        return view.render('pages/evaluation/evaluation', {
            user,
            evaluations,
            letters,
        })
    }

    /**
     * Traite l'enregistrement d'une nouvelle évaluation.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        const payload = await request.validateUsing(evaluationValidator)

        // Vérifie si une évaluation existe déjà pour cette lettre de mission
        const existing = await Evaluation.query().where('letter_id', payload.letter_id).first()
        if (existing) 
        {
            session.flash('error', 'Une évaluation existe déjà pour cette lettre de mission.')
            return response.redirect().back()
        }

        const evaluation = await Evaluation.create({
            letterId: payload.letter_id,
            evaluationDate: payload.evaluation_date,

            // Calculés automatiquement après la saisie des notes.
            averageScore: null,
            rating: null,

            resultsObtained: payload.results_obtained || null,
            observation: payload.observation || null,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Evaluation',
            subjectId: evaluation.id,
            description: 'A enregistré une nouvelle évaluation',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les évaluations.
        await ActivityNotificationService.sendToUsersWithPermission('evaluations.view', {
            title: 'Nouvelle évaluation enregistrée',
            message: 'Une nouvelle évaluation a été enregistrée avec succès.',
            type: 'success',
            link: null,
        })
        

        session.flash('success', "L'évaluation a été crée avec succès.")
        return response.redirect().toRoute('show.evaluation')
    }

    /**
     * Traite la modification d'une évaluation existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const evaluation = await Evaluation.findOrFail(params.id)

        const payload = await request.validateUsing(updateEvaluationValidator)

        // Vérifie les doublons pour la même lettre de mission en ignorant l'évaluation actuelle
        const existing = await Evaluation.query()
            .where('letter_id', payload.letter_id)
            .whereNot('id', evaluation.id)
            .first()

        if (existing) 
        {
            session.flash('error', 'Une évaluation existe déjà pour cette lettre de mission.')
            return response.redirect().back()
        }

        // Met à jour les informations de l'évaluation.
        evaluation.letterId = payload.letter_id
        evaluation.evaluationDate = payload.evaluation_date
        evaluation.resultsObtained = payload.results_obtained || null
        evaluation.observation = payload.observation || null
        evaluation.updatedBy = auth.user!.id
        evaluation.updatedAt = DateTime.now()

        // Enregistre les modifications.
        await evaluation.save()

        // Recalcule la moyenne et l'appréciation.
        const calculator = new EvaluationCalculatorService()
        await calculator.calculate(evaluation.id)

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Evaluation',
            subjectId: evaluation.id,
            description: 'A modifié une évaluation',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les évaluations.
        await ActivityNotificationService.sendToUsersWithPermission('evaluations.view', {
            title: 'Évaluation modifiée',
            message: 'Une évaluation a été modifiée avec succès.',
            type: 'info',
            link: null,
        })

        session.flash('success', "L'évaluation a été modifiée avec succès.")
        return response.redirect().toRoute('show.evaluation')
    }

    /**
     * Traite la suppression d'une évaluation.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Recherche l'évaluation à supprimer.
            const evaluation = await Evaluation.findOrFail(params.id)

            // Enregistre l'activité avant la suppression
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Evaluation',
                subjectId: evaluation.id,
                description: 'A supprimé une évaluation',
            })

            // Supprime l'évaluation.
            await evaluation.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les évaluations.
            await ActivityNotificationService.sendToUsersWithPermission('evaluations.view', {
                title: 'Évaluation supprimée',
                message: 'Une évaluation a été supprimée.',
                type: 'warning',
                link: null,
            })

            session.flash('success', "L'évaluation a été supprimée avec succès.")
            return response.redirect().toRoute('show.evaluation')
        } 
        catch (error: any) 
        {
            // Erreur PostgreSQL : violation d'une contrainte de clé étrangère.
            if (error.code === '23503') 
            {
                session.flash('error', "Impossible de supprimer cette évaluation car elle est liée à d'autres enregistrements.")
                return response.redirect().back()
            }

            session.flash('error', "Impossible de supprimer l'évaluation sélectionnée.")
            return response.redirect().back()
        }
    }
}