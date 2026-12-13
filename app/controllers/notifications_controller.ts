import Notification from '#models/notification'
import type { HttpContext } from '@adonisjs/core/http'

export default class NotificationsController 
{
    // =====================================================
    // AFFICHER ET FILTRER LES NOTIFICATIONS
    // =====================================================
    async index({ auth, view, request }: HttpContext) 
    {
        // 1. Récupérer l'utilisateur connecté.
        const user = auth.user!

        // 2. Charger son profil et son rôle.
        await user.load('profil')
        await user.load('role')

        // 3. Récupérer le filtre transmis dans l'URL.
        const requestedFilter = request.input('filter', 'all')

        // 4. Vérifier que le filtre est autorisé.
        const activeFilter = ['all', 'unread', 'read'].includes(requestedFilter) ? requestedFilter : 'all'
        
        // 5. Calculer le nombre total de notifications.
        const totalNotifications = await Notification.query().where('userId', user.id).count('* as total')
        

        // 6. Calculer le nombre de notifications non lues.
        const unreadNotifications = await Notification.query().where('userId', user.id).where('isRead', false)
        .count('* as total')

        // 7. Calculer le nombre de notifications lues.
        const readNotifications = await Notification.query().where('userId', user.id).where('isRead', true).count('* as total')

        // 8. Récupérer le nombre de notifications correspondant au filtre.
        const filteredCountQuery = Notification.query().where('userId', user.id)

        if (activeFilter === 'unread') 
        {
            filteredCountQuery.where('isRead', false)
        }

        if (activeFilter === 'read') 
        {
            filteredCountQuery.where('isRead', true)
        }

        const filteredCountResult = await filteredCountQuery.count('* as total')

        const totalFilteredNotifications = Number(filteredCountResult[0].$extras.total)
        
        // 9. Définir le nombre de notifications par page selon les préférences de l'utilisateur.
        const perPage = await user.getItemsPerPage()

        // 10. Récupérer le numéro de page demandé.
        const requestedPage = Number.parseInt(String(request.input('page', '1')), 10)

        const validPage = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1

        // 11. Calculer le nombre total de pages.
        const totalPages = Math.max(1, Math.ceil(totalFilteredNotifications / perPage))

        // 12. Éviter de demander une page inexistante.
        const currentPage = Math.min(validPage, totalPages)

        // =====================================================
        // 13. GÉNÉRER LES NUMÉROS DE PAGES INTELLIGENTS
        // =====================================================
        const paginationPages: (number | string)[] = []

        // Si le nombre de pages est inférieur ou égal à 7,
        // afficher tous les numéros.
        if (totalPages <= 7) 
        {
            for (let page = 1; page <= totalPages; page++) 
            {
                paginationPages.push(page)
            }

        } 
        else 
        {
            // Toujours afficher la première page.
            paginationPages.push(1)

            // Cas 1 : l'utilisateur est au début de la pagination.
            if (currentPage <= 4) 
            {
                for (let page = 2; page <= 5; page++) 
                {
                    paginationPages.push(page)
                }

                paginationPages.push('...')
            }

            // Cas 2 : l'utilisateur est à la fin de la pagination.
            else if (currentPage >= totalPages - 3) 
            {
                paginationPages.push('...')

                for (let page = totalPages - 4; page < totalPages; page++) 
                {
                    paginationPages.push(page)
                }

            }

            // Cas 3 : l'utilisateur est au milieu.
            else {

                paginationPages.push('...')

                paginationPages.push(currentPage - 1)
                paginationPages.push(currentPage)
                paginationPages.push(currentPage + 1)

                paginationPages.push('...')
            }

            // Toujours afficher la dernière page.
            paginationPages.push(totalPages)
        }

        // 14. Construire la requête des notifications.
        const query = Notification.query().where('userId', user.id)

        // 15. Appliquer le filtre sélectionné.
        if (activeFilter === 'unread')
        {
            query.where('isRead', false)
        }

        if (activeFilter === 'read') 
        {
            query.where('isRead', true)
        }

        // 16. Récupérer les notifications de la page actuelle.
        const notifications = await query.orderBy('createdAt', 'desc').limit(perPage).offset((currentPage - 1) * perPage)
        
        // 17. Renvoyer les données à la vue.
        return view.render('pages/notification/index', {

            notifications,
            activeFilter,
            
            totalNotifications: Number(totalNotifications[0].$extras.total),
            unreadNotifications: Number(unreadNotifications[0].$extras.total),
            readNotifications: Number(readNotifications[0].$extras.total),

            totalFilteredNotifications,
            currentPage,
            totalPages,
            perPage,
            paginationPages,
            
        })
    }
    
    // Marquer une notification comme lue
    async markAsRead({ auth, params, response }: HttpContext) {

        // Récupérer la notification appartenant à l'utilisateur connecté
        const notification = await Notification.query()
        .where('id', params.id)
        .where('userId', auth.user!.id)
        .firstOrFail()

        // Modifier son état de lecture
        notification.isRead = true

        // Enregistrer la modification dans PostgreSQL
        await notification.save()

        // Retourner à la page précédente
        return response.redirect().back()
    }

    // =====================================================
    // MARQUER TOUTES LES NOTIFICATIONS COMME LUES
    // =====================================================
    async markAllAsRead({ auth, response }: HttpContext) 
    {
        // 1. Récupérer l'utilisateur connecté.
        const user = auth.user!

        // 2. Marquer toutes ses notifications non lues comme lues.
        await Notification.query()
        // cible uniquement ses notifications.
        .where('userId', user.id)
        // sélectionne uniquement les notifications non lues.
        .where('isRead', false)
        // marque toutes ces notifications comme lues.
        .update({
            isRead: true,
        })

        // 3. Revenir à la page précédente.
        return response.redirect().back()
    }

    // =====================================================
    // SUPPRIMER UNE NOTIFICATION
    // =====================================================
    async destroy({ auth, params, response, session }: HttpContext) 
    {
        // 1. Récupérer l'utilisateur connecté.
        const user = auth.user!

        // 2. Rechercher uniquement une notification appartenant à cet utilisateur.
        const notification = await Notification.query().where('id', params.id).where('userId', user.id).firstOrFail()

        // 3. Supprimer la notification.
        await notification.delete()

        // 4. Afficher un message de confirmation.
        session.flash('success', 'La notification a été supprimée avec succès.')

        // 5. Retourner à la page précédente.
        return response.redirect().back()
    }

    // =====================================================
    // SUPPRIMER TOUTES LES NOTIFICATIONS
    // =====================================================
    async destroyAll({ auth, response, session }: HttpContext) 
    {

        // 1. Récupérer l'utilisateur connecté.
        const user = auth.user!

        // 2. Supprimer uniquement les notifications de cet utilisateur.
        await Notification.query().where('userId', user.id).delete()

        // 3. Afficher un message de confirmation.
        session.flash('success', 'Toutes vos notifications ont été supprimées avec succès.')

        // 4. Retourner à la page précédente.
        return response.redirect().back()
    }
}