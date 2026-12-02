import Notification from '#models/notification'
import User from '#models/user'

interface NotificationData {
    title: string
    message: string
    type: string
    link?: string | null
}

export default class ActivityNotificationService 
{

    // =====================================================
    // ENVOYER UNE NOTIFICATION À UN UTILISATEUR PRÉCIS
    // =====================================================

    static async send(userId: number, data: NotificationData) 
    {
        return await Notification.create({
            userId,
            title: data.title,
            message: data.message,
            type: data.type,
            link: data.link ?? null,
            isRead: false,
        })
    }

    // =====================================================
    // ENVOYER UNE NOTIFICATION AUX UTILISATEURS POSSÉDANT
    // UNE PERMISSION SPÉCIFIQUE
    // =====================================================

    static async sendToUsersWithPermission(permissionName: string, data: NotificationData) 
    {

        // 1. Récupérer uniquement les comptes actifs
        // et qui ne sont pas supprimés.

        const users = await User.query()
            .where('isActive', true)
            .whereNull('deletedAt')

        // 2. Parcourir les utilisateurs concernés.

        let notificationsSent = 0

        for (const user of users) 
        {

            // 3. Vérifier si l'utilisateur possède
            // réellement la permission demandée.

            const hasPermission = await user.hasPermission(permissionName)

            // 4. Envoyer uniquement si la permission existe.

            if (hasPermission) 
            {
                await Notification.create({
                    userId: user.id,
                    title: data.title,
                    message: data.message,
                    type: data.type,
                    link: data.link ?? null,
                    isRead: false,
                })

                notificationsSent++
            }
        }

        // 5. Retourner le nombre de notifications envoyées.

        return notificationsSent
    }

    // =====================================================
    // ENVOYER UNE NOTIFICATION À TOUS LES UTILISATEURS
    // =====================================================
    // Conservée pour ne pas casser les fonctionnalités
    // qui pourraient encore utiliser cette méthode.
    // Pour les événements sensibles, privilégier
    // sendToUsersWithPermission().
    // =====================================================

    static async sendToAllUsers(data: NotificationData) 
    {

        const users = await User.query().where('isActive', true).whereNull('deletedAt')

        for (const user of users) 
        {
            await Notification.create({
                userId: user.id,
                title: data.title,
                message: data.message,
                type: data.type,
                link: data.link ?? null,
                isRead: false,
            })
        }
    }
}