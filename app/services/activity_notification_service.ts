import Notification from '#models/notification'
import User from '#models/user'

interface NotificationData 
{
    title: string
    message: string
    type: string
    link?: string | null
}

export default class ActivityNotificationService 
{
    /**
    * Envoie une notification à un utilisateur précis.
    */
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
    
    /**
    * Envoie une notification à tous les utilisateurs.
    */
    static async sendToAllUsers(data: NotificationData) 
    {
        // Récupère tous les utilisateurs enregistrés.
        const users = await User.all()
        
        // Crée une notification individuelle pour chaque utilisateur.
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