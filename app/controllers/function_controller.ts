import Function from '#models/function'
import { functionValidator, updateFunctionValidator } from '#validators/function'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class FunctionController 
{
    /**
     * Affiche la liste des fonctions avec pagination et recherche.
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

        // Requête principale
        const query = Function.query().orderBy('id', 'asc')

        // Recherche par nom de fonction
        if (search) 
        {
            query.whereILike('name_function', `%${search}%`)
        }

        // Pagination
        const functions = await query.paginate(page, limit)

        return view.render('pages/function/function', {user, functions})
    }

    /**
     * Traite l'ajout d'une nouvelle fonction.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(functionValidator)

        // Enregistre la fonction
        const func = await Function.create({
            nameFunction: payload.name_function
        })

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Function',
            subjectId: func.id,
            description: 'A ajouté une nouvelle fonction',
        })
                
        // Notifie uniquement les utilisateurs autorisés à consulter les fonctions.
        await ActivityNotificationService.sendToUsersWithPermission('functions.view', {
            title: 'Nouvelle fonction ajoutée',
            message: `La fonction « ${func.nameFunction} » a été ajoutée avec succès.`,
            type: 'success',
            link: null,
        })

        session.flash('success', 'La fonction a été ajoutée avec succès.')
        return response.redirect().toRoute('show.function')
    }

    /**
     * Traite la modification d'une fonction existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const func = await Function.findOrFail(params.id)

        const payload = await request.validateUsing(updateFunctionValidator, {
            meta: {
                functionId: Number(func.id),
            },
        })

        func.nameFunction = payload.name_function
        
        await func.save()

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Function',
            subjectId: func.id,
            description: 'A modifié une fonction',
        })
                
        // Notifie uniquement les utilisateurs autorisés à consulter les fonctions.
        await ActivityNotificationService.sendToUsersWithPermission('functions.view', {
            title: 'Fonction modifiée',
            message: `La fonction « ${func.nameFunction} » a été modifiée.`,
            type: 'info',
            link: null,
        })

        session.flash('success', 'La fonction a été modifiée avec succès.')
        return response.redirect().toRoute('show.function')
    }

    /**
     * Traite la suppression d'une fonction.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            const func = await Function.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const functionName = func.nameFunction

            // Enregistrement de l'activité
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Function',
                subjectId: func.id,
                description: 'A supprimé une fonction',
            })

            await func.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les fonctions.
            await ActivityNotificationService.sendToUsersWithPermission('functions.view', {
                title: 'Fonction supprimée',
                message: `La fonction « ${functionName} » a été supprimée.`,
                type: 'warning',
                link: null,
            })

            session.flash('success', 'La fonction a été supprimée avec succès.')
            return response.redirect().toRoute('show.function')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la fonction sélectionnée.')
            return response.redirect().back()
        }
    }
}