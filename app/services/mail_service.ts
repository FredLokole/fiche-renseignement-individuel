// On importe le service Mail d'AdonisJS.
// C'est lui qui permet d'envoyer des emails.
import env from '#start/env'
import mail from '@adonisjs/mail/services/main'


// On crée une classe appelée MailService.
// Cette classe va contenir toutes les méthodes liées aux emails.
export default class MailService 
{

  // Méthode statique (on peut l'appeler sans créer un objet MailService).
  // async signifie que cette méthode exécute une tâche asynchrone.
  // Elle reçoit :
  // - email : l'adresse du destinataire
  // - otp : le code de vérification
  // - username : le nom de l'utilisateur
  // Promise<void> signifie que la méthode ne retourne aucune valeur.
  static async sendOtpEmail(email: string, otp: string, username: string): Promise<void> 
  {
    // On attend que l'envoi de l'email soit terminé.
    await mail.send((message) => 
    {
      // On configure le message à envoyer.
      message
        // Adresse email de l'expéditeur.
        .from(env.get('MAIL_FROM_ADDRESS'))
        // Adresse email du destinataire.
        .to(email)
        // Sujet qui apparaîtra dans la boîte de réception.
        .subject('Code de vérification OTP')
        // Corps du message au format HTML.
        // On appelle la méthode otpTemplate()
        // qui construit le contenu HTML.
        .html(this.otpTemplate(username, otp))
    })
  }

  // Méthode privée.
  // private signifie qu'elle est utilisée uniquement à l'intérieur
  // de cette classe.
  // Elle construit le contenu HTML de l'email.
  // Elle retourne une chaîne de caractères (string).
  private static otpTemplate(username: string, otp: string): string 
  {
    // On retourne une chaîne HTML grâce aux backticks (`).
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color:#0b0b2a; color:white; border-radius:10px;">
        
        <h2>Cher(e) ${username},</h2>

        <p>Votre code de vérification est :</p>

        <div style="font-size:30px; font-weight:bold; letter-spacing:5px; margin:20px 0; color:#00bfff;">
          ${otp}
        </div>

        <p>Ce code expire dans <strong>3 minutes</strong>.</p>

      </div>
    `
  }


  /**
   * Envoie un email contenant le code OTP de réinitialisation du mot de passe.
  */
  static async sendPasswordResetEmail( email: string, otp: string, username: string ): Promise<void> 
  {
    await mail.send((message) => 
    {
      message
        .from(env.get('MAIL_FROM_ADDRESS'))
        .to(email)
        .subject('Réinitialisation de votre mot de passe')
        .html(this.passwordResetTemplate(username, otp))
    })
  }

  /**
   * Template HTML pour la réinitialisation du mot de passe.
  */
  private static passwordResetTemplate(username: string, otp: string): string 
  {
    // On retourne une chaîne HTML grâce aux backticks (`).
    return `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color:#0b0b2a; color:white; border-radius:10px;">
        
        <h2>Cher(e) ${username},</h2>

        <p>Votre OTP pour réinitialiser votre mot de passe est :</p>

        <div style="font-size:30px; font-weight:bold; letter-spacing:5px; margin:20px 0; color:#00bfff;">
          ${otp}
        </div>

        <p>Ce code expire dans <strong>3 minutes</strong>.</p>

      </div>
    `
  }

}