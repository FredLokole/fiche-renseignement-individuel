// =====================================================
// IMPORTATIONS
// =====================================================
import Notification from '#models/notification'
import User from '#models/user'
import AppSetting from '#models/app_setting'
import NotificationPreference from '#models/notification_preference'

import NotificationService from '#services/notification_service'
import NotificationDeliveryLogService from '#services/notification_delivery_log_service'

// =====================================================
// INTERFACE DES DONNÉES DE NOTIFICATION
// =====================================================
interface NotificationData 
{
  title: string
  message: string
  type: string
  link?: string | null
}

// =====================================================
// SERVICE CENTRAL DES NOTIFICATIONS D'ACTIVITÉ
// =====================================================
export default class ActivityNotificationService 
{
    // ===================================================
    // 1. VÉRIFIER LES PARAMÈTRES GLOBAUX
    // ===================================================
    private static async areGlobalNotificationsEnabled(): Promise<boolean> 
    {
        const settings = await AppSetting.first()

        // Si aucune configuration n'existe, aucune notification
        // automatique ne doit être envoyée.
        return settings?.notificationsEnabled ?? false
    }

    // ===================================================
    // 2. VÉRIFIER LES PARAMÈTRES DU MODULE
    // ===================================================
    private static async areModuleNotificationsEnabled(permissionName: string): Promise<boolean> 
    {
        const settings = await AppSetting.first()

        if (!settings || !settings.notificationsEnabled) 
        {
            return false
        }

        // Chaque module configuré possède son propre paramètre.
        switch (permissionName) 
        {
            case 'agents.view': return settings.agentsNotificationsEnabled ?? true
            case 'users.view': return settings.usersNotificationsEnabled ?? true
            case 'evaluations.view': return settings.evaluationsNotificationsEnabled ?? true
            case 'disciplinary.view': return settings.disciplineNotificationsEnabled ?? true

            // Les autres modules ne possèdent pas de paramètre
            // individuel : ils dépendent uniquement du paramètre global.
            default: return true
        }
    }

    // ===================================================
    // 3. VÉRIFIER SI L'UTILISATEUR PEUT RECEVOIR
    // UNE NOTIFICATION INTERNE
    // ===================================================
    private static async canReceiveInApp(userId: number): Promise<boolean> 
    {
        const settings = await AppSetting.first()

        if (!settings || !settings.notificationsEnabled || !settings.inAppEnabled) 
        {
            return false
        }

        const preference = await NotificationPreference.query().where('userId', userId).first()

        // Par défaut, les notifications internes sont activées.
        return preference?.inAppEnabled ?? true
    }

    // ===================================================
    // 4. ENVOYER LES NOTIFICATIONS EXTERNES
    // (EMAIL ET SMS)
    // ===================================================
    private static async sendExternalChannels(user: User, data: NotificationData): Promise<void> 
    {
        await NotificationService.sendNotificationChannels(user, {
            title: data.title,
            message: data.message,
        })
    }

    // ===================================================
    // 5. CRÉER UNE NOTIFICATION INTERNE
    // ===================================================
    private static async createInAppNotification(user: User, data: NotificationData): Promise<Notification> 
    {
        // Enregistrement de la notification dans la base de données.
        const notification = await Notification.create({

            userId: user.id,
            title: data.title,
            message: data.message,
            type: data.type,
            link: data.link ?? null,
            isRead: false,

        })

        // Enregistrement de la livraison dans l'historique.
        await NotificationDeliveryLogService.log({

            userId: user.id,
            notificationId: notification.id,
            title: data.title,
            message: data.message,
            channel: 'in_app',
            status: 'sent',

        })

        return notification
    }

    // ===================================================
    // 6. ENVOYER UNE NOTIFICATION À UN UTILISATEUR PRÉCIS
    // ===================================================
  
    /**
    * Cette méthode est utilisée notamment pour informer
    * un utilisateur de son propre changement de rôle
    * ou de l'activation de son compte.
    *
    * Elle ne constitue pas une diffusion collective.
    */
    static async send(userId: number, data: NotificationData): Promise<Notification | null> 
    {
        // Récupération de l'utilisateur.
        const user = await User.find(userId)

        // Vérification de l'existence, de l'activité
        // et de la suppression éventuelle du compte.
        if (!user || !user.isActive || user.deletedAt) 
        {
            return null
        }

        // Vérification du paramètre global.
        const globalEnabled = await this.areGlobalNotificationsEnabled()

        if (!globalEnabled) 
        {
            return null
        }

        let notification: Notification | null = null

        // Notification interne selon les préférences personnelles.
        const canReceive = await this.canReceiveInApp(user.id)

        if (canReceive) 
        {
            notification = await this.createInAppNotification(user, data)
        }

        // Envoi éventuel par email ou SMS.
        // NotificationService vérifie les paramètres des canaux
        // et les préférences personnelles.
        await this.sendExternalChannels(user, data)

        return notification
    }

    // ===================================================
    // 7. DIFFUSER UNE NOTIFICATION AUX UTILISATEURS
    // POSSÉDANT UNE PERMISSION PARTICULIÈRE
    // ===================================================
    static async sendToUsersWithPermission(permissionName: string, data: NotificationData): Promise<number> 
  {
    // Vérification des paramètres globaux et du module.
    const moduleEnabled = await this.areModuleNotificationsEnabled(permissionName)

    if (!moduleEnabled) 
    {
      return 0
    }

    // Récupération uniquement des utilisateurs actifs
    // et qui ne sont pas supprimés.
    const users = await User.query().where('isActive', true).whereNull('deletedAt')

    let notificationsSent = 0

    // Parcours des utilisateurs.
    for (const user of users) 
    {
        // Vérifier que l'utilisateur possède la permission.
        const hasPermission = await user.hasPermission(permissionName)

        if (!hasPermission) 
        {
            continue
        }

        // Vérifier les préférences de notification interne.
        const canReceive = await this.canReceiveInApp(user.id)

        // Créer la notification interne si autorisée.
        if (canReceive) 
        {

            await this.createInAppNotification(user, data)

            notificationsSent++
        }

        // Envoyer également par les canaux externes autorisés.
        await this.sendExternalChannels(user, data)
    }

    return notificationsSent
  }
}