import Language from '#models/language'
import { languageValidator, updateLanguageValidator } from '#validators/language'
import type { HttpContext } from '@adonisjs/core/http'

export default class LanguageController 
{
    /**
     * Affiche la liste des langues avec pagination et recherche.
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

        // Requête principale des langues
        const query = Language.query().orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('name_language', `%${search}%`)
                    .orWhereILike('type_language', `%${search}%`)
            })
        }

        // Pagination
        const languages = await query.paginate(page, limit)

        return view.render('pages/language/language', {
            user,
            languages,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle langue.
     */
    async store({ request, response, session }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(languageValidator)

        // Enregistre la langue
        await Language.create({
            nameLanguage: payload.name_language,
            typeLanguage: payload.type_language,
        })

        session.flash('success', 'La langue a été ajoutée avec succès.')
        return response.redirect().toRoute('show.language')
    }

    /**
     * Traite la modification d'une langue existante.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const language = await Language.findOrFail(params.id)

        const payload = await request.validateUsing(updateLanguageValidator, {
            meta: {
                languageId: Number(language.id),
            },
        })

        language.nameLanguage = payload.name_language
        language.typeLanguage = payload.type_language

        await language.save()

        session.flash('success', 'La langue a été modifiée avec succès.')
        return response.redirect().toRoute('show.language')
    }

    /**
     * Traite la suppression d'une langue.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const language = await Language.findOrFail(params.id)
            await language.delete()

            session.flash('success', 'La langue a été supprimée avec succès.')
            return response.redirect().toRoute('show.language')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la langue sélectionnée.')
            return response.redirect().back()
        }
    }
}