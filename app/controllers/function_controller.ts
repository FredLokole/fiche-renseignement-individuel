import Function from '#models/function'
import { functionValidator, updateFunctionValidator } from '#validators/function'
import type { HttpContext } from '@adonisjs/core/http'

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
        const limit = 5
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
    async store({ request, response, session }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(functionValidator)

        // Enregistre la fonction
        await Function.create({nameFunction: payload.name_function})

        session.flash('success', 'La fonction a été ajoutée avec succès.')
        return response.redirect().toRoute('show.function')
    }

    /**
     * Traite la modification d'une fonction existante.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const func = await Function.findOrFail(params.id)

        const payload = await request.validateUsing(updateFunctionValidator, {
            meta: {
                functionId: Number(func.id),
            },
        })

        func.nameFunction = payload.name_function
        await func.save()

        session.flash('success', 'La fonction a été modifiée avec succès.')
        return response.redirect().toRoute('show.function')
    }

    /**
     * Traite la suppression d'une fonction.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const func = await Function.findOrFail(params.id)
            await func.delete()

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