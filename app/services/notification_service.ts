// Import du modèle User (représente un utilisateur dans la base de données)
import User from "#models/user";
// Import du service qui gère l’envoi des emails
import MailService from "#services/mail_service";
// Import du service qui gère l’envoi des SMS
import SmsService from "#services/sms_service";
import AppSetting from '#models/app_setting'
import NotificationPreference from '#models/notification_preference'
import NotificationDeliveryLogService from '#services/notification_delivery_log_service'

// =====================================================
// INTERFACE DES NOTIFICATIONS
// =====================================================
interface NotificationData 
{
    title: string
    message: string
}

// =====================================================
// SERVICE DE NOTIFICATION
// =====================================================
export default class NotificationService
{
    // =====================================================
    // ENVOYER UN OTP PAR EMAIL OU SMS
    // =====================================================
    static async sendOtp(user: User, otp: string): Promise<void>
    {
        /// Si l'utilisateur possède une adresse e-mail, on envoie le code par e-mail.
        if (user.email)
        {
            // Envoi du code OTP par email via le MailService
            await MailService.sendOtpEmail(user.email, otp, user.username)
            // On arrête ici car l’email a été utilisé
            return
        }

        // Si l'utilisateur possède un numéro de téléphone, on envoie le code par SMS.
        if (user.phoneNumber)
        {
            // Envoi du code OTP par SMS via le SmsService
            await SmsService.sendOtpPhone(user.phoneNumber, otp, user.username)
            // On arrête ici car le SMS a été utilisé
            return
        }

        // Si l'utilisateur n'a ni email ni numéro de téléphone, on lance une erreur.
        throw new Error("Aucun moyen de contact disponible pour envoyer le code OTP.")
    }

    // =====================================================
    // ENVOYER UN OTP DE RÉINITIALISATION DU MOT DE PASSE
    // =====================================================
    static async sendPasswordReset(user: User, otp : string): Promise<void>
    {

        if (user.email) 
        {
            await MailService.sendPasswordResetEmail(user.email, otp, user.username)
            return
        }

        if (user.phoneNumber) 
        {
            await SmsService.sendPasswordResetPhone(user.phoneNumber, otp, user.username)
            return
        }

        
        throw new Error('Aucun moyen de contact disponible pour la réinitialisation.')

    }


    // =====================================================
    // ENVOYER UNE NOTIFICATION ORDINAIRE PAR E-MAIL
    // =====================================================
    static async sendNotificationEmail(user: User, subject: string, message: string): Promise<boolean> 
    {

        // Vérifier que le compte est actif.
        if (!user.isActive || user.deletedAt) 
        {
            return false
        }

        // Vérifier la configuration globale.
        const settings = await AppSetting.first()

        if (!settings || !settings.notificationsEnabled || !settings.emailEnabled) 
        {
            return false
        }

        // Vérifier les préférences personnelles.
        const preferences = await NotificationPreference.query().where('userId', user.id).first()

        if (preferences && !preferences.emailEnabled) 
        {
            return false
        }

        // Vérifier l'adresse e-mail.
        if (!user.email) 
        {
            return false
        }

        // Envoyer l'e-mail.
        // Cette partie sera reliée à ton MailService existant.
        return true
    }

    // =====================================================
    // ENVOYER UNE NOTIFICATION ORDINAIRE PAR EMAIL ET/OU SMS
    // =====================================================
    static async sendNotificationChannels(user: User, data: NotificationData): Promise<{ email: boolean; sms: boolean }> 
    {
        const result = { email: false, sms: false }

        // Vérifier que le compte est actif
        if (!user.isActive || user.deletedAt) return result

        // Vérifier les paramètres globaux
        const settings = await AppSetting.first()

        if (!settings || !settings.notificationsEnabled) return result

        // Récupérer les préférences personnelles
        const preferences = await NotificationPreference.query().where('userId', user.id).first()

        // Vérifier les autorisations d'envoi
        const canSendEmail = settings.emailEnabled && preferences?.emailEnabled === true && !!user.email

        const canSendSms = settings.smsEnabled && preferences?.smsEnabled === true && !!user.phoneNumber

        // =====================================================
        // ENVOI PAR E-MAIL
        // =====================================================
        if (canSendEmail) 
        {
            try 
            {
                await MailService.sendNotificationEmail(user.email!, user.username, data.title, data.message)

                result.email = true

                // Enregistrer l'envoi réussi
                await NotificationDeliveryLogService.log({
                    userId: user.id,
                    title: data.title,
                    message: data.message,
                    channel: 'email',
                    status: 'sent',
                })

            } 
            catch (error: any) 
            {
                console.error(`Erreur d'envoi de notification email pour l'utilisateur ${user.id} :`, error)

                // Enregistrer l'échec
                await NotificationDeliveryLogService.log({
                    userId: user.id,
                    title: data.title,
                    message: data.message,
                    channel: 'email',
                    status: 'failed',
                    errorMessage: error.message || 'Échec de l’envoi par e-mail.',
                })
            }
        }

        // =====================================================
        // ENVOI PAR SMS
        // =====================================================
        if (canSendSms) 
        {
            try 
            {
                await SmsService.sendNotificationSms(user.phoneNumber!, `${data.title} : ${data.message}`, user.username)

                result.sms = true

                // Enregistrer l'envoi réussi
                await NotificationDeliveryLogService.log({
                    userId: user.id,
                    title: data.title,
                    message: data.message,
                    channel: 'sms',
                    status: 'sent',
                })

            } 
            catch (error: any) 
            {
                console.error(`Erreur d'envoi de notification SMS pour l'utilisateur ${user.id} :`, error)

                // Enregistrer l'échec
                await NotificationDeliveryLogService.log({
                    userId: user.id,
                    title: data.title,
                    message: data.message,
                    channel: 'sms',
                    status: 'failed',
                    errorMessage: error.message || 'Échec de l’envoi par SMS.',
                })
            }
        }

        return result
    }

}