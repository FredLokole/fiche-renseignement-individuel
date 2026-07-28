// Importe le module "env" d'AdonisJS pour lire les variables d'environnement du fichier .env
import env from '#start/env'

// Crée un objet qui contient toute la configuration de Infobip
const infobipConfig = {

    // Récupère l'adresse API Infobip depuis le fichier .env
    // C'est l'URL de base pour accéder aux services Infobip
    // Récupère l'adresse API Infobip
    baseUrl: env.get('INFOBIP_BASE_URL'),

    // Récupère la clé API Infobip depuis le fichier .env
    // C'est la clé secrète qui permet d'authentifier ton application auprès de Infobip
    // Récupère la clé secrète Infobip
    apiKey: env.get('INFOBIP_API_KEY'),

    // Récupère le nom ou l'identifiant affiché comme expéditeur du SMS depuis le fichier .env
    // C'est le nom qui sera utilisé comme expéditeur des messages SMS
    // Récupère le nom de l'expéditeur SMS
    sender: env.get('INFOBIP_SENDER'),
    
}

// Exporte cette configuration afin qu'elle puisse être utilisée dans d'autres fichiers du projet
export default infobipConfig