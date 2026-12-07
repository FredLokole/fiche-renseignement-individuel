import NotificationDeliveryLog from '#models/notification_delivery_log'
import { DateTime } from 'luxon'

// =====================================================
// TYPES DES CANAUX ET STATUTS
// =====================================================

type NotificationChannel = 'in_app' | 'email' | 'sms'

type NotificationStatus = 'sent' | 'failed'

// =====================================================
// SERVICE D'HISTORIQUE DES NOTIFICATIONS
// =====================================================
export default class NotificationDeliveryLogService 
{

  /**
   * Enregistre une tentative d'envoi de notification.
   */
  static async log(data: {
    userId: number
    notificationId?: number | null
    title: string
    message: string
    channel: NotificationChannel
    status: NotificationStatus
    errorMessage?: string | null
  }): Promise<void> {

    try 
    {
      await NotificationDeliveryLog.create({
        userId: data.userId,
        notificationId: data.notificationId ?? null,
        title: data.title,
        message: data.message,
        channel: data.channel,
        status: data.status,
        errorMessage: data.errorMessage ?? null,

        // La date est renseignée uniquement si l'envoi réussit.
        sentAt: data.status === 'sent' ? DateTime.now() : null,
      })

    } 
    catch (error) 
    {
      console.error('Erreur lors de l’enregistrement de l’historique des notifications :', error)
    }
  }
}