import Province from '#models/province'
import Territorie from '#models/territorie'
import TerritoryService, { type OpenAdminTerritory } from '#services/territory_service'
import { territoireValidator, updateTerritoireValidator } from '#validators/territorie'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class TerritorieController 
{
    async show({ view, auth, request, session }: HttpContext) 
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!

        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Numéro de la page actuelle
        const page = request.input('page', 1)

        // Nombre de territoires par page
        const limit = await user.getItemsPerPage()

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

         // =====================================================
        // TERRITOIRES DE L'API
        // =====================================================

        let apiTerritories: OpenAdminTerritory[] = []

        try 
        {
            apiTerritories =await TerritoryService.getTerritories()
        } 
        catch (error) 
        {
            console.error('Erreur récupération territoires API :', error)

            session.flash('error', 'Impossible de récupérer les territoires depuis Open Admin Data.')
        }
       

        // Affiche la vue "territory.edge" et lui transmet les données nécessaires.
        return view.render('pages/territory/territory', {
            // Envoie l'utilisateur connecté à la vue.
            user,
            // Envoie la liste paginée des territoires à la vue.
            territories,
            // Envoie la liste des provinces pour le modal d'ajout.
            provinces,

            // afficher la liste des territoires provenant de l'API
            apiTerritories
        })
    }

    // Méthode qui traite le formulaire d'ajout d'un territoire.
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(territoireValidator)

        // Enregistrement dans la base de données
        const territory =  await Territorie.create({

            // Nom du territoire
            nameTerritory: payload.name_territory,
            // Province à laquelle appartient le territoire
            provinceId: payload.province_id

        })

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Territorie',
            subjectId: territory.id,
            description: 'A ajouté un nouveau territoire',
        })
        
        // Notifie uniquement les utilisateurs autorisés à consulter les territoires.
        await ActivityNotificationService.sendToUsersWithPermission('territories.view', {
            title: 'Nouveau territoire ajouté',
            message: `Le territoire « ${territory.nameTerritory} » a été ajouté avec succès.`,
            type: 'success',
            link: null,
        })

        // Message de succès
        session.flash('success', 'Le territoire a été ajouté avec succès.')

        // Retour à la page précédente
        return response.redirect().back()
    }

    // Méthode qui traite le formulaire de modification d'un territoire.
    async update({ request, response, params, session, auth }: HttpContext)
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

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Territorie',
            subjectId: territories.id,
            description: 'A modifié un territoire',
        })
                
        // Notifie uniquement les utilisateurs autorisés à consulter les territoires.
        await ActivityNotificationService.sendToUsersWithPermission('territories.view', {
            title: 'Territoire modifié',
            message: `Le territoire « ${territories.nameTerritory} » a été modifié.`,
            type: 'info',
            link: null,
        })

        // Message de succès
        session.flash('success', 'Le territoire a été modifié avec succès.')

        return response.redirect().toRoute('show.territory')
    }

    // Méthode qui traite la suppression d'un territoire.
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Rechercher le territoire grâce à son ID.
            const territories = await Territorie.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const territorieName = territories.nameTerritory

            // Enregistrement de l'activité
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Territorie',
                subjectId: territories.id,
                description: 'A supprimé un territoire',
            })

            // Supprimer le territoire.
            await territories.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les territoires.
            await ActivityNotificationService.sendToUsersWithPermission('territories.view', {
                title: 'Territoire supprimé',
                message: `Le territoire « ${territorieName} » a été supprimé.`,
                type: 'warning',
                link: null,
            })

            // Message de succès.
            session.flash('success', 'Le territoire a été supprimé avec succès.')

            // Retourner vers la liste.
            return response.redirect().back()
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', 'Impossible de supprimer ce territoire car il est actuellement référencé par des secteurs ou des agents.')
                return response.redirect().back()
            }

            session.flash('error', 'Une erreur est survenue lors de la suppression du territoire.')
            return response.redirect().back()
        }
    }
}