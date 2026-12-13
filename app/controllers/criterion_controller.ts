import CriteriaEvaluation from '#models/criteria_evaluation'
import { criterionValidator, updateCriterionValidator } from '#validators/criterion'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class CriterionController 
{
    /**
     * Affiche la liste des critères d'évaluation avec pagination et recherche.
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

        const query = CriteriaEvaluation.query().orderBy('id', 'asc')

        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('label_criterion', `%${search}%`)
                    .orWhereILike('description', `%${search}%`)
                    .orWhereRaw('CAST(maximum_score AS TEXT) ILIKE ?', [`%${search}%`])
                    .orWhereRaw('CAST(weighting AS TEXT) ILIKE ?', [`%${search}%`])
            })
        }

        const criteria = await query.paginate(page, limit)

        return view.render('pages/criterion/criterion', {
            user,
            criteria,
        })
    }

    /**
     * Traite l'enregistrement d'un nouveau critère d'évaluation.
     */
    async store({ request, response, session }: HttpContext) 
    {
        const payload = await request.validateUsing(criterionValidator)

        await CriteriaEvaluation.create({
            labelCriterion: payload.label_criterion,
            maximumScore: String(payload.maximum_score),
            weighting: String(payload.weighting),
            description: payload.description || null,
            createdAt: DateTime.now(),
        })

        session.flash('success', "Le critère d'évaluation a été ajouté avec succès.")
        return response.redirect().toRoute('show.criterion')
    }

    /**
     * Traite la modification d'un critère d'évaluation existant.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const criterion = await CriteriaEvaluation.findOrFail(params.id)

        const payload = await request.validateUsing(updateCriterionValidator, {
            meta: { criterionId: Number(criterion.id) },
        })

        criterion.labelCriterion = payload.label_criterion
        criterion.maximumScore = String(payload.maximum_score)
        criterion.weighting = String(payload.weighting)
        criterion.description = payload.description || null
        criterion.updatedAt = DateTime.now()

        await criterion.save()

        session.flash('success', "Le critère d'évaluation a été modifié avec succès.")
        return response.redirect().toRoute('show.criterion')
    }

    /**
     * Traite la suppression d'un critère d'évaluation.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const criterion = await CriteriaEvaluation.findOrFail(params.id)
            await criterion.delete()

            session.flash('success', "Le critère d'évaluation a été supprimé avec succès.")
            return response.redirect().toRoute('show.criterion')
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', "Impossible de supprimer ce critère car il est lié à d'autres enregistrements.")
                return response.redirect().back()
            }

            session.flash('error', "Impossible de supprimer le critère d'évaluation sélectionné.")
            return response.redirect().back()
        }
    }
}