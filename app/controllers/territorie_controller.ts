import Province from '#models/province'
import Territorie from '#models/territorie'
import { territoireValidator, updateTerritoireValidator } from '#validators/territorie'
import type { HttpContext } from '@adonisjs/core/http'

export default class TerritorieController 
{
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!

        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')

        // Numéro de la page actuelle
        const page = request.input('page', 1)

        // Nombre de territoires par page
        const limit = 5

        // Récupérer le mot recherché
        const search = request.input('search', '').trim()

        // Récupère toutes les provinces pour le formulaire d'ajout de territoire
        const provinces = await Province.query().orderBy('name_province', 'asc')

        // Requête avec chargement de la relation province
        //preload('province') permet de récupérer la province associée à chaque territoire.
        const query = Territorie.query().preload('province').orderBy('id', 'asc')

        // Appliquer la recherche uniquement si un mot est saisi
        if (search) 
        {
            query.whereILike('name_territory', `%${search}%`)
        }

        // Pagination : 5 territoires par page
        const territories = await query.paginate(page, limit)

        // Affiche la vue "territory.edge" et lui transmet les données nécessaires.
        return view.render('pages/territory/territory', {
            // Envoie l'utilisateur connecté à la vue.
            user,
            // Envoie la liste paginée des territoires à la vue.
            territories,
            // Envoie la liste des provinces pour le modal d'ajout.
            provinces,
        })
    }

    // Méthode qui traite le formulaire d'ajout d'un territoire.
    async store({ request, response, session }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(territoireValidator)

        // Enregistrement dans la base de données
        await Territorie.create({
            // Nom du territoire
            nameTerritory: payload.name_territory,
            // Province à laquelle appartient le territoire
            provinceId: payload.province_id
        })

        // Message de succès
        session.flash('success', 'Le territoire a été ajouté avec succès.')

        // Retour à la page précédente
        return response.redirect().back()
    }

    // Méthode qui traite le formulaire de modification d'un territoire.
    async update({ request, response, params, session }: HttpContext)
    {
        // Recherche dans la base de données le territoire dont l'ID se trouve dans l'URL (params.id).
        // Si aucun territoire n'est trouvé, AdonisJS retourne automatiquement une erreur 404.
        const territories = await Territorie.findOrFail(params.id)

        // Récupère et valide les données envoyées par le formulaire
        const payload = await request.validateUsing(
            updateTerritoireValidator,
            {
                meta: {
                    territoryId: Number(territories.id),
                },
            }
        )

        // Met à jour la propriété nameTerritory du territoire.
        territories.nameTerritory = payload.name_territory
        // Met à jour la province du territoire.
        territories.provinceId = payload.province_id
        // Enregistre définitivement les modifications dans la base de données.
        await territories.save()

        // Message de succès
        session.flash('success', 'Le territoire a été modifié avec succès.')

        return response.redirect().toRoute('show.territory')
    }

    // Méthode qui traite la suppression d'un territoire.
    async destroy({ params, response, session }: HttpContext) 
    {
        // Rechercher le territoire grâce à son ID.
        const territories = await Territorie.findOrFail(params.id)

        // Supprimer le territoire.
        await territories.delete()

        // Message de succès.
        session.flash('success', 'Le territoire a été supprimé avec succès.')

        // Retourner vers la liste.
        return response.redirect().back()
    }
}