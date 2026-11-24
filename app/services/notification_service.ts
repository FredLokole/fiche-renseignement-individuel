// Import du modèle User (représente un utilisateur dans la base de données)
import User from "#models/user";
// Import du service qui gère l’envoi des emails
import MailService from "#services/mail_service";
// Import du service qui gère l’envoi des SMS
import SmsService from "#services/sms_service";

/**
 * Service chargé d’envoyer les notifications OTP.
 * Il décide automatiquement si le code doit être envoyé.
 * par e-mail ou par SMS.
*/

export default class NotificationService
{
    /**
     * Méthode pour envoyer un code OTP (One Time Password) par email ou par SMS à un utilisateur.
     * Envoie un OTP à l'utilisateur.
     * @param user Utilisateur concerné
     * @param otp Code OTP généré
    */
    static async sendOtp(user: User, otp: string): Promise<void>
    {
        /**
         * Si l'utilisateur possède une adresse e-mail,
         * on envoie le code par e-mail.
        */
        if (user.email)
        {
            // Envoi du code OTP par email via le MailService
            await MailService.sendOtpEmail(user.email, otp, user.username)
            // On arrête ici car l’email a été utilisé
            return

        }

        /**
         * Si l'utilisateur possède un numéro de téléphone,
         * on envoie le code par SMS.
        */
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

    /**
    * Envoie un OTP de réinitialisation du mot de passe.
    */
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

}