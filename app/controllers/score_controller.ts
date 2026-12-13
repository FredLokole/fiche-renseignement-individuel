import CriteriaEvaluation from '#models/criteria_evaluation'
import Evaluation from '#models/evaluation'
import EvaluationScore from '#models/evaluation_score'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import EvaluationCalculatorService from '#services/evaluation_calculator_service'
import { scoreValidator, updateScoreValidator } from '#validators/score'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class ScoreController 
{
    /**
     * Affiche la liste des notes d'évaluation avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        const user = auth.user!
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        const page = request.input('page', 1)
        const limit = await user.getItemsPerPage()
        const search = request.input('search', '').trim()

        // Récupère les évaluations avec lettre de mission, agent et période pour les formulaires
        const evaluations = await Evaluation.query()
            .preload('letterMission', (lQuery) => {
                lQuery.preload('agent').preload('period')
            })
            .orderBy('evaluation_date', 'asc')
            .orderBy('id', 'asc')

        // Récupère les critères disponibles
        const criteria = await CriteriaEvaluation.query()
            .orderBy('label_criterion', 'asc')

        // Requête principale des notes d'évaluation
        const query = EvaluationScore.query()
            .preload('evaluation', (evalQuery) => {
                evalQuery.preload('letterMission', (lQuery) => {
                    lQuery.preload('agent').preload('period')
                })
            })
            .preload('criterion')
            .preload('creator')
            .orderBy('id', 'asc')

        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereRaw('CAST(value AS TEXT) ILIKE ?', [`%${search}%`])
                    .orWhereHas('criterion', (critQuery) => {
                        critQuery
                            .whereILike('label_criterion', `%${search}%`)
                            .orWhereRaw('CAST(maximum_score AS TEXT) ILIKE ?', [`%${search}%`])
                    })
                    .orWhereHas('evaluation', (evalQuery) => {
                        evalQuery
                            .whereILike('rating', `%${search}%`)
                            .orWhereHas('letterMission', (letterQuery) => {
                                letterQuery
                                    .whereILike('reference', `%${search}%`)
                                    .orWhereHas('agent', (agentQuery) => {
                                        agentQuery
                                            .whereILike('last_name', `%${search}%`)
                                            .orWhereILike('first_name', `%${search}%`)
                                    })
                                    .orWhereHas('period', (periodQuery) => {
                                        periodQuery.whereILike('name_period', `%${search}%`)
                                    })
                            })
                    })
            })
        }

        const scores = await query.paginate(page, limit)

        return view.render('pages/score/score', {
            user,
            scores,
            evaluations,
            criteria,
        })
    }

    /**
     * Traite l'enregistrement d'une nouvelle note d'évaluation.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        const payload = await request.validateUsing(scoreValidator)

        // Vérifie si une note existe déjà pour cette évaluation et ce critère
        const existing = await EvaluationScore.query()
            .where('evaluation_id', payload.evaluation_id)
            .where('criterion_id', payload.criterion_id)
            .first()

        if (existing) 
        {
            session.flash('error', 'Une note a déjà été attribuée à ce critère pour cette évaluation.')
            return response.redirect().back()
        }

        // Vérifie que la note ne dépasse pas le barème maximal du critère
        const criterion = await CriteriaEvaluation.findOrFail(payload.criterion_id)
        if (payload.value > Number(criterion.maximumScore)) 
        {
            session.flash('error', `La note (${payload.value}) ne peut pas dépasser la note maximale autorisée (${criterion.maximumScore}) pour ce critère.`)
            return response.redirect().back()
        }

        const score = await EvaluationScore.create({
            evaluationId: payload.evaluation_id,
            criterionId: payload.criterion_id,
            value: String(payload.value),
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        // Recalcul automatique de la moyenne et de la mention.
        const calculator = new EvaluationCalculatorService()
        await calculator.calculate(payload.evaluation_id)

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'EvaluationScore',
            subjectId: score.id,
            description: 'A ajouté une nouvelle note d’évaluation',
        })

        // notifie uniquement les utilisateurs autorisés à consulter les notes d'évaluation.
        await ActivityNotificationService.sendToUsersWithPermission('scores.view', {
            title: 'Nouvelle note enregistrée',
            message: `Une note de ${score.value} a été attribuée au critère « ${criterion.labelCriterion} ».`,
            type: 'success',
            link: null,
        })

        session.flash('success', "La note a été enregistrée et la moyenne a été recalculée.")
        return response.redirect().toRoute('show.score')
    }

    /**
     * Traite la modification d'une note d'évaluation existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const score = await EvaluationScore.findOrFail(params.id)
        const payload = await request.validateUsing(updateScoreValidator)

        // Vérifie les doublons en ignorant l'enregistrement actuel
        const existing = await EvaluationScore.query()
            .where('evaluation_id', payload.evaluation_id)
            .where('criterion_id', payload.criterion_id)
            .whereNot('id', score.id)
            .first()

        if (existing) 
        {
            session.flash('error', 'Une note a déjà été attribuée à ce critère pour cette évaluation.')
            return response.redirect().back()
        }

        // Vérifie que la note ne dépasse pas le barème maximal du critère
        const criterion = await CriteriaEvaluation.findOrFail(payload.criterion_id)
        if (payload.value > Number(criterion.maximumScore)) 
        {
            session.flash('error', `La note (${payload.value}) ne peut pas dépasser la note maximale autorisée (${criterion.maximumScore}) pour ce critère.`)
            return response.redirect().back()
        }

        score.evaluationId = payload.evaluation_id
        score.criterionId = payload.criterion_id
        score.value = String(payload.value)
        score.updatedBy = auth.user!.id
        score.updatedAt = DateTime.now()

        await score.save()

        const calculator = new EvaluationCalculatorService()
        await calculator.calculate(score.evaluationId)

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'EvaluationScore',
            subjectId: score.id,
            description: 'A modifié une note d’évaluation',
        })

        // notifie uniquement les utilisateurs autorisés à consulter les notes d'évaluation.
        await ActivityNotificationService.sendToUsersWithPermission('scores.view', {
            title: 'Note d’évaluation modifiée',
            message: `La note du critère « ${criterion.labelCriterion} » a été modifiée. Nouvelle note : ${score.value}.`,
            type: 'info',
            link: null,
        })

        session.flash('success', "La note a été modifiée et la moyenne a été recalculée.")
        return response.redirect().toRoute('show.score')
    }

    /**
     * Traite la suppression d'une note d'évaluation.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Récupère la note à supprimer.
            const score = await EvaluationScore.findOrFail(params.id)

            // Récupère l'identifiant de l'évaluation avant la suppression.
            const evaluationId = score.evaluationId
            const scoreValue = score.value

            const criterion = await CriteriaEvaluation.find(score.criterionId)
            const criterionName = criterion?.labelCriterion ?? 'Critère inconnu'

            // Enregistre l'activité dans le journal des activités
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'EvaluationScore',
                subjectId: score.id,
                description: 'A supprimé une note d’évaluation',
            })

            // Supprime la note.
            await score.delete()

            // Recalcul de la moyenne après la suppression.
            const calculator = new EvaluationCalculatorService()
            await calculator.calculate(evaluationId)

            // Notifie uniquement les utilisateurs autorisés à consulter les notes d'évaluation.
            await ActivityNotificationService.sendToUsersWithPermission('scores.view', {
                title: 'Note d’évaluation supprimée',
                message: `La note ${scoreValue} du critère « ${criterionName} » a été supprimée.`,
                type: 'warning',
                link: null,
            })

            session.flash('success', "La note d'évaluation a été supprimée avec succès.")
            return response.redirect().toRoute('show.score')
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', "Impossible de supprimer cette note car elle est liée à d'autres enregistrements.")
                return response.redirect().back()
            }

            session.flash('error', "Impossible de supprimer la note d'évaluation sélectionnée.")
            return response.redirect().back()
        }
    }
}