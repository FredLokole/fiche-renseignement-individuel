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

  // Récupère le numéro de téléphone Twilio depuis le fichier .env
  // C'est le numéro qui sera utilisé pour envoyer les messages SMS
  phoneNumber: env.get('TWILIO_PHONE_NUMBER'),
}

// Exporte cette configuration afin qu'elle puisse être utilisée dans d'autres fichiers du projet
export default twilioConfig
