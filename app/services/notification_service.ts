// Import du modèle User (représente un utilisateur dans la base de données)
import User from "#models/user";
// Import du service qui gère l’envoi des emails
import MailService from "./mail_service.ts";
// Import du service qui gère l’envoi des SMS
import SmsService from "./sms_service.ts";

/**
 * Service chargé d’envoyer les notifications (email ou SMS)
 * selon les informations de l’utilisateur.
*/
export default class NotificationService
{
    /**
     * Méthode pour envoyer un code OTP (One Time Password) par email ou par SMS à un utilisateur.
    */
    static async sendOtp(user: User, otp?: string): Promise<void>
    {
        // Cas d'une inscription par e-mail
        // Vérifie si l'utilisateur a une adresse email
        if (user.email) 
        {
            // Si on veut envoyer un email, l’OTP est obligatoire
            if (!otp) 
            {
                // On arrête le programme avec une erreur
                throw new Error("Le code OTP est obligatoire pour un envoi par e-mail.")
            }

            // Envoi du code OTP par email via le MailService
            await MailService.sendOtpEmail(user.email, otp, user.username)
            // On arrête ici car l’email a été utilisé
            return
        }

        // Cas d'une inscription par téléphone
        // Si l'utilisateur n’a pas d’email mais a un numéro de téléphone
        if (user.phoneNumber) 
        {
            // Envoi du code OTP par SMS via le SmsService
            await SmsService.sendOtpPhone(user.phoneNumber)
            // On arrête ici car le SMS a été utilisé
            return
        }

        // Si aucun moyen de contact n’est disponible (ni email ni téléphone)
        throw new Error("Impossible d'envoyer le code OTP: aucun email ni numéro de téléphone n'est disponible.")
    } 
}