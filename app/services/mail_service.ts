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

        <p>Ce code expire dans <strong>5 minutes</strong>.</p>

        <p style="margin-top:20px; font-size:12px; color:#aaa;">
          Si vous n'êtes pas à l'origine de cette action, ignorez ce message.
        </p>

      </div>
    `
  }
}