import TrainingContinuou from '#models/training_continuou'
import { trainingValidator, updateTrainingValidator } from '#validators/training'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class TrainingController 
{
    /**
     * Affiche la liste des formations continues avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = 5
        const search = request.input('search', '').trim()

        // Requête principale des formations continues
        const query = TrainingContinuou.query().orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('title', `%${search}%`)
                    .orWhereILike('category', `%${search}%`)
                    .orWhereILike('type_training', `%${search}%`)
                    .orWhereILike('theme', `%${search}%`)
                    .orWhereILike('organization', `%${search}%`)
                    .orWhereILike('localization_training', `%${search}%`)
            })
        }

        // Pagination
        const trainings = await query.paginate(page, limit)

        return view.render('pages/training/training', {
            user,
            trainings,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle formation continue.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données envoyées par le formulaire
        const payload = await request.validateUsing(trainingValidator)

        // Enregistre la formation continue
        await TrainingContinuou.create({
            category: payload.category,
            typeTraining: payload.type_training,
            title: payload.title,
            theme: payload.theme || null,
            organization: payload.organization,
            localizationTraining: payload.localization_training,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', 'La formation continue a été ajoutée avec succès.')
        return response.redirect().toRoute('show.training')
    }

    /**
     * Traite la modification d'une formation continue existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const training = await TrainingContinuou.findOrFail(params.id)

        const payload = await request.validateUsing(updateTrainingValidator)

        training.category = payload.category
        training.typeTraining = payload.type_training
        training.title = payload.title
        training.theme = payload.theme || null
        training.organization = payload.organization
        training.localizationTraining = payload.localization_training
        training.updatedBy = auth.user!.id
        training.updatedAt = DateTime.now()

        await training.save()

        session.flash('success', 'La formation continue a été modifiée avec succès.')
        return response.redirect().toRoute('show.training')
    }

    /**
     * Traite la suppression d'une formation continue.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const training = await TrainingContinuou.findOrFail(params.id)
            await training.delete()

            session.flash('success', 'La formation continue a été supprimée avec succès.')
            return response.redirect().toRoute('show.training')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la formation continue sélectionnée.')
            return response.redirect().back()
        }
    }
}