import Notification from '#models/notification'
import type { HttpContext } from '@adonisjs/core/http'

export default class NotificationsController 
{
    // Afficher les notifications de l'utilisateur connecté
    async index({ auth, view }: HttpContext) 
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!
        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        const notifications = await Notification.query().where('userId', auth.user!.id).orderBy('createdAt', 'desc')
        
        return view.render('pages/notification/index', {
            notifications,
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
}