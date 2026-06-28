// Importe la bibliothèque officielle Twilio pour envoyer des SMS et vérifier les codes OTP.
import twilio from 'twilio'
// Importe les informations de configuration Twilio (SID, Auth Token, Verify Service SID).
import twilioConfig from '#config/twilio'

/**
 * Classe qui contient toutes les méthodes liées à l'envoi
 * et à la vérification des codes OTP par SMS.
*/
export default class SmsService
{
    /**
     * Création d'un client Twilio.
     * "private" : accessible uniquement à l'intérieur de cette classe.
     * "static" : appartient à la classe, pas besoin de créer un objet SmsService.
    */
    private static client = twilio
    (
        // Account SID de ton compte Twilio.
        twilioConfig.accountSid,
        // Auth Token de ton compte Twilio.
        twilioConfig.authToken
    )

    /**
     * Méthode qui envoie un code OTP par SMS.
     *
     * "static" : on peut appeler SmsService.sendOtp()
     * sans créer une instance de la classe.
     *
     * "async" : cette méthode effectue une opération
     * qui prend un peu de temps (appel vers Twilio).
    */
    static async sendOtpPhone(phoneNumber: string): Promise<any>
    {
        // Utilise le client Twilio.
        return this.client.verify.v2
            // Sélectionne le service Verify créé dans Twilio.
            .services(twilioConfig.verifyServiceSid)
            // Demande à Twilio de créer et envoyer un code OTP.
            .verifications.create({
                // Numéro du destinataire.
                to: phoneNumber,
                // Envoi du code par SMS.
                channel: 'sms',
                // Langue du SMS (français).
                locale: 'fr',
            })
    }

   /**
     * Vérifie si le code OTP saisi est correct.
     *
     * phoneNumber : numéro de téléphone de l'utilisateur.
     * code : code OTP saisi.
     *
     * Promise<boolean> signifie que la méthode renverra
     * true ou false après avoir attendu la réponse de Twilio.
    */
    static async verifyOtpPhone(phoneNumber: string, code: string): Promise<boolean>
    {
        // Demande à Twilio de vérifier le code.
        const verification = await this.client.verify.v2
            // Utilise le même service Verify.
            .services(twilioConfig.verifyServiceSid)
            // Vérifie le code envoyé.
            .verificationChecks.create({
                // Numéro de téléphone.
                to: phoneNumber,
                // Code OTP saisi par l'utilisateur.
                code,
            })
        // Si Twilio répond "approved",
        // cela signifie que le code est valide.
        return verification.status === 'approved'
    }
}