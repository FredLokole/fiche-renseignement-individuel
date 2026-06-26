// Importe le module "env" d'AdonisJS pour lire les variables d'environnement du fichier .env
import env from '#start/env'

// Crée un objet qui contient toute la configuration de Twilio
const twilioConfig = {

  // Récupère l'Account SID de Twilio depuis le fichier .env
  // C'est l'identifiant unique de ton compte Twilio
  accountSid: env.get('TWILIO_ACCOUNT_SID'),

  // Récupère le Auth Token depuis le fichier .env
  // C'est la clé secrète qui permet d'authentifier ton application auprès de Twilio
  authToken: env.get('TWILIO_AUTH_TOKEN'),

  // Récupère le Verify Service SID depuis le fichier .env
  // C'est l'identifiant du service Twilio Verify utilisé pour envoyer et vérifier les codes OTP
  verifyServiceSid: env.get('TWILIO_VERIFY_SERVICE_SID'),
}

// Exporte cette configuration afin qu'elle puisse être utilisée dans d'autres fichiers du projet
export default twilioConfig