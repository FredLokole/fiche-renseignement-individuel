import Sector from '#models/sector'
import Territorie from '#models/territorie'
import SectorService, { type OpenAdminSector } from '#services/sector_service'
import { sectorValidator, updateSectorValidator } from '#validators/sector'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class SectorController 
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
        // Nombre de secteurs par page
        const limit = await user.getItemsPerPage()
    
        // Récupérer le mot recherché
        const search = request.input('search', '').trim()
    
        // Récupère tous les territoires pour le formulaire d'ajout de secteur
        const territories = await Territorie.query().orderBy('name_territory', 'asc')
    
        // Requête avec chargement de la relation territoire
        // preload('territorie') permet de récupérer le territoire associé à chaque secteur.
        const query = Sector.query().preload('territorie').orderBy('id', 'asc')
    
        // Appliquer la recherche uniquement si un mot est saisi
        if (search)
        {
            query.whereILike('name_sector', `%${search}%`)
        }
    
        // Pagination selon les préférences de l'utilisateur connecté.
        const sectors = await query.paginate(page, limit)

        /**
        * =====================================================
        * SECTEURS OPEN ADMIN DATA
        * =====================================================
        */
        let apiSectors: OpenAdminSector[] = []

        try 
        {
            apiSectors = await SectorService.getSectors()
        } 
        catch (error) 
        {
            console.error('Erreur récupération secteurs API :', error)
            session.flash('error','Impossible de récupérer les secteurs depuis Open Admin Data.')

        }
    
        // Affiche la vue "territory.edge" et lui transmet les données nécessaires.
        return view.render('pages/sector/sector', {
            // Envoie l'utilisateur connecté à la vue.
            user,
            // Envoie la liste paginée des territoires à la vue.
            sectors,
            // Envoie la liste des territoires pour le modal d'ajout.
            territories,

            // afficher la liste des secteurs provenant de l'API
            apiSectors
        })
    }

    // Méthode qui traite le formulaire d'ajout du secteur.
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(sectorValidator)
    
        // Enregistrement dans la base de données
        const sector =  await Sector.create({
            // Nom du secteur
            nameSector: payload.name_sector,
            // Territoire à laquelle appartient le territoire
            territoryId: payload.territory_id
        })

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Sector',
            subjectId: sector.id,
            description: 'A ajouté un nouveau secteur',
        })
                
        // Notifie uniquement les utilisateurs autorisés à consulter les secteurs.
        await ActivityNotificationService.sendToUsersWithPermission('sectors.view', {
            title: 'Nouveau secteur ajouté',
            message: `Le secteur « ${sector.nameSector} » a été ajouté avec succès.`,
            type: 'success',
            link: null,
        })
    
        // Message de succès
        session.flash('success', 'Le secteur a été ajouté avec succès.')
    
        // Retour à la page précédente
        return response.redirect().back()
    }

    // Méthode qui traite le formulaire de modification du secteur.
    async update({ request, response, params, session, auth }: HttpContext)
    {
        // Recherche dans la base de données le secteur dont l'ID se trouve dans l'URL (params.id).
        // Si aucun secteur n'est trouvé, AdonisJS retourne automatiquement une erreur 404.
         const sectors = await Sector.findOrFail(params.id)
    
        // Récupère et valide les données envoyées par le formulaire
        const payload = await request.validateUsing(
            updateSectorValidator,
            {
                meta: {
                    sectorId: Number(sectors.id),
                },
            }
        )
    
        // Met à jour la propriété nameTerritory du territoire.
        sectors.nameSector = payload.name_sector
        // Met à jour la province du territoire.
        sectors.territoryId = payload.territory_id
        // Enregistre définitivement les modifications dans la base de données.
        await sectors.save()

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Sector',
            subjectId: sectors.id,
            description: 'A modifié un secteur',
        })
                        
        // notifie uniquement les utilisateurs autorisés à consulter les secteurs.
        await ActivityNotificationService.sendToUsersWithPermission('sectors.view', {
            title: 'Secteur modifié',
            message: `Le secteur « ${sectors.nameSector} » a été modifié.`,
            type: 'info',
            link: null,
        })
    
        // Message de succès
        session.flash('success', 'Le secteur a été modifié avec succès.')
    
        return response.redirect().toRoute('show.sector')
    }

    // Méthode qui traite la suppression d'un secteur.
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Rechercher le secteur grâce à son ID.
            const sector = await Sector.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const sectorName = sector.nameSector

            // Enregistrement de l'activité
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Sector',
                subjectId: sector.id,
                description: 'A supprimé un sector',
            })

            // Vérifier si des agents sont associés à ce secteur
            await sector.load('agents')
            if (sector.agents && sector.agents.length > 0) 
            {
                session.flash('error', `Impossible de supprimer le secteur "${sector.nameSector}" car il est associé à ${sector.agents.length} agent(s).`)
                return response.redirect().back()
            }

            // Supprimer le secteur.
            await sector.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les secteurs.
            await ActivityNotificationService.sendToUsersWithPermission('sectors.view', {
                title: 'Secteur supprimé',
                message: `Le secteur « ${sectorName} » a été supprimé.`,
                type: 'warning',
                link: null,
            })

            // Message de succès.
            session.flash('success', 'Le secteur a été supprimé avec succès.')

            // Retourner vers la liste.
            return response.redirect().back()
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', 'Impossible de supprimer ce secteur car il est actuellement référencé par un ou plusieurs agents.')
                return response.redirect().back()
            }

            session.flash('error', 'Une erreur est survenue lors de la suppression du secteur.')
            return response.redirect().back()
        }
    }
}