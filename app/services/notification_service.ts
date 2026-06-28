import User from "#models/user";
import MailService from "./mail_service.ts";
import SmsService from "./sms_service.ts";



/**
 * Service chargé d'envoyer les notifications.
*/
export default class NotificationService
{
    /**
     * Envoie un OTP par email ou SMS.
    */
    static async sendOtp(user: User, otp: string): Promise<void>
    {
        if (user.email) 
        {
            await MailService.sendOtpEmail(user.email, otp, user.username)
            return
        }

        if (user.phoneNumber) 
        {
            await SmsService.sendOtpPhone(user.phoneNumber)
            return
        }

        throw new Error("Impossible d'envoyer le code OTP: aucun email ni numéro de téléphone n'est disponible.")
    } 
}