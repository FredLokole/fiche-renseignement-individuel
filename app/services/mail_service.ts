// On importe le service Mail d'AdonisJS.
// C'est lui qui permet d'envoyer des emails.
import env from '#start/env'
import mail from '@adonisjs/mail/services/main'


// On crée une classe appelée MailService.
// Cette classe va contenir toutes les méthodes liées aux emails.
export default class MailService 
{
  /**
  * Échappe les caractères HTML pour éviter les injections.
  */
 private static escapeHtml(value: string): string 
 {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }

      return entities[char]
    })
  }

  /**
  * Construit le template HTML des notifications OTP.
  */
  private static otpTemplate(username: string, otp: string, message : string): string 
  {
    const safeUsername = this.escapeHtml(username) 
    // On retourne une chaîne HTML grâce aux backticks (`).
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color:#0b0b2a; color:white; border-radius:10px;">
        
        <h2>Cher(e) ${safeUsername},</h2>

        <p><p>${message}</p></p>

        <div style="font-size:30px; font-weight:bold; letter-spacing:5px; margin:20px 0; color:#00bfff;">
          ${otp}
        </div>

        <p>Ce code expire dans <strong>3 minutes</strong>.</p>

      </div>
    `
  }

  
  /**
   * Envoie un OTP de vérification.
   */
  static async sendOtpEmail(email: string, otp: string, username: string): Promise<void> {

    // On attend que l'envoi de l'email soit terminé.
    await mail.send((message) => {
      // On configure le message à envoyer.
      message
        // Adresse email du destinataire.
        .to(email)
        // Sujet qui apparaîtra dans la boîte de réception.
        .subject('Code de vérification OTP')
        // Corps du message au format HTML.
        // On appelle la méthode otpTemplate()
        // qui construit le contenu HTML.
        .html(this.otpTemplate(username, otp, 'Votre code de vérification est :'))
    })
  }

   /**
   * Envoie un OTP de réinitialisation du mot de passe.
   */
  static async sendPasswordResetEmail(email: string, otp: string, username: string): Promise<void> {
    await mail.send((message) => {
      message
        .to(email)
        .subject('Réinitialisation de votre mot de passe')
        .html(
          this.otpTemplate(
            username,
            otp,
            'Votre code pour réinitialiser votre mot de passe est :'
          )
        )
    })
  }

}