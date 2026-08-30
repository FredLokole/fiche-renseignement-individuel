import Province from '#models/province'
import { provinceValidator, updateProvinceValidator } from '#validators/province'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProvinceController 
{
    async show({ view, auth, request }: HttpContext)
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!
        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')
        // Numéro de la page actuelle
        const page = request.input('page', 1)
        // Nombre de nationalités par page
        const limit = 5
        // Récupérer le mot recherché
        const search = request.input('search', '').trim()
        // Requête
        const query = Province.query().orderBy('id', 'asc')
    
        // Appliquer la recherche uniquement si un mot est saisi
        if (search) 
        {
            query.whereILike('name_province',`%${search}%`)
        }
       
        // Pagination : 5 nationalités par page
        const provinces = await query.paginate(page, limit)
           
        // Affiche la vue "nationality.edge" et lui transmet les données nécessaires.
        return view.render('pages/province/province',{
            // Envoie l'utilisateur connecté à la vue.
            user,
            // Envoie la liste paginée des provinces à la vue.
            provinces
        })
    }

    // Méthode qui traite le formulaire d'ajout d'une province.
    async store({ request, response, session }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(provinceValidator)
    
        // Enregistrement dans la base de données
        await Province.create
        ({
            nameProvince : payload.name_province
        })
    
        // Message de succès
        session.flash('success','La province a été ajoutée avec succès.')
    
        // Retour à la page précédente
        return response.redirect().back()
    }

    // Méthode qui traite le formulaire de modification d'une province.
    async update({ request, response, params, session }: HttpContext)
    {
        // Recherche dans la base de données la nationalité dont l'ID
        // se trouve dans l'URL (params.id).
        // Si aucune nationalité n'est trouvée, AdonisJS retourne automatiquement une erreur 404.
        const provinces = await Province.findOrFail(params.id)
    
        // Récupère et valide les données envoyées par le formulaire
        const payload = await request.validateUsing(
            // Utilise le validateur spécialement créé pour la modification d'une province.
            updateProvinceValidator,
            {
                // Les métadonnées permettent d'envoyer des informations supplémentaires au validateur.
                meta: {
                    // Envoie l'ID de la province actuelle au validateur sous forme de nombre.
                    // Cela est utile pour vérifier que le nom est unique
                    // sans considérer la province elle-même comme un doublon.
                    provinceId: Number(provinces.id),
                },
            }
        )
    
        // Met à jour la propriété nameProvince de la province.
        // payload.name_province contient la nouvelle valeur envoyée par le formulaire.
        provinces.nameProvince = payload.name_province
        // Enregistre définitivement les modifications dans la base de données.
        await provinces.save()
        // Message de succès
        session.flash('success', 'La province a été modifiée avec succès.')
        return response.redirect().toRoute('show.province')
    }

    // Méthode qui traite le formulaire de suppression d'une nationalité.
    async destroy({ params, response, session }: HttpContext) 
    {
        // Rechercher la nationalité grâce à son ID
        const provinces = await Province.findOrFail(params.id)
    
        // Supprimer la nationalité
        await provinces.delete()
    
        // Message de succès
        session.flash('success', 'La province a été supprimée avec succès.')
    
        // Retourner vers la liste
        return response.redirect().back()
    }
}