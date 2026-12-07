// Importe la bibliothèque Axios.
// Axios permet d'envoyer des requêtes HTTP vers une API (ici l'API Infobip).
import axios from 'axios'
// Importe la configuration Infobip depuis le fichier config/infobip.ts.
// On récupère notamment :
// - l'URL de base de l'API
// - la clé API
// - le nom de l'expéditeur SMS
import infobipConfig from '#config/infobip'

// Déclare la classe SmsService.
// Cette classe contient toutes les méthodes liées à l'envoi des SMS.
export default class SmsService
{
    // Déclare une méthode statique asynchrone.
    // static : on peut appeler la méthode sans créer un objet.
    // async : permet d'utiliser await.
    // phoneNumber : numéro du destinataire.
    // otp : code de vérification à envoyer.
    // Promise<void> : la méthode ne retourne aucune valeur.
    static async sendOtpPhone(phoneNumber: string, otp: string, username: string): Promise<void>
    {
        // Début du bloc qui peut générer une erreur.
        try
        {
            // Envoie une requête HTTP POST vers l'API Infobip.
            // axios.post(url, body, config)
            await axios.post(`${infobipConfig.baseUrl}/sms/2/text/advanced`, // URL complète de l'API d'envoi SMS.

            // Corps (Body) de la requête envoyé à Infobip.
            {
                // Tableau contenant les messages à envoyer.
                messages: [
                    // Premier (et unique) message.
                    {
                        // Nom ou numéro de l'expéditeur.
                        from: infobipConfig.sender,
                        // Liste des destinataires.
                        destinations: [
                            // Premier destinataire.
                            {
                                // Numéro du téléphone qui recevra le SMS.
                                to: phoneNumber
                            }
                        ],

                        // Contenu du SMS envoyé au destinataire.
                        text: `Cher(e) ${username},Votre code de vérification OTP est : ${otp}. Il expire dans 5 minutes.`
                    }
                ]
            },

            // Troisième paramètre : configuration de la requête HTTP.
            {
                // Les en-têtes (Headers) de la requête.
                headers: {
                    // Clé API utilisée pour authentifier la requête.
                    // "App" est le type d'authentification demandé par Infobip
                    'Authorization': `App ${infobipConfig.apiKey}`,
                    // Indique que les données envoyées sont au format JSON.
                    'Content-Type': 'application/json',
                    // Indique que l'on souhaite recevoir une réponse au format JSON.
                    Accept: 'application/json'
                }
            })
                    
        }

        // Capture toutes les erreurs produites dans le bloc try.
        catch (error: any)
        {
            // Affiche l'erreur complète dans la console.
            // Si Infobip retourne une réponse d'erreur,
            // on affiche error.response.data.
            // Sinon, on affiche simplement le message de l'erreur.
            console.error('Erreur Infobip :', error.response?.data || error.message)

            // Lance une nouvelle erreur plus simple,
            // destinée au reste de l'application.
            throw new Error('Impossible d’envoyer le code OTP par SMS.')
        }
        
    }


    static async sendPasswordResetPhone(phoneNumber: string, otp: string, username: string): Promise<void>
    {
        // Début du bloc qui peut générer une erreur.
        try
        {
            // Envoie une requête HTTP POST vers l'API Infobip.
            // axios.post(url, body, config)
            await axios.post(`${infobipConfig.baseUrl}/sms/2/text/advanced`, // URL complète de l'API d'envoi SMS.

            // Corps (Body) de la requête envoyé à Infobip.
            {
                // Tableau contenant les messages à envoyer.
                messages: [
                    // Premier (et unique) message.
                    {
                        // Nom ou numéro de l'expéditeur.
                        from: infobipConfig.sender,
                        // Liste des destinataires.
                        destinations: [
                            // Premier destinataire.
                            {
                                // Numéro du téléphone qui recevra le SMS.
                                to: phoneNumber
                            }
                        ],

                        // Contenu du SMS envoyé au destinataire.
                        text: `Cher(e) ${username}, Votre OTP pour réinitialiser votre mot de passe est : ${otp}. Il expire dans 5 minutes.`
                    }
                ]
            },

            // Troisième paramètre : configuration de la requête HTTP.
            {
                // Les en-têtes (Headers) de la requête.
                headers: {
                    // Clé API utilisée pour authentifier la requête.
                    // "App" est le type d'authentification demandé par Infobip
                    'Authorization': `App ${infobipConfig.apiKey}`,
                    // Indique que les données envoyées sont au format JSON.
                    'Content-Type': 'application/json',
                    // Indique que l'on souhaite recevoir une réponse au format JSON.
                    Accept: 'application/json'
                }
            })
                    
        }

        // Capture toutes les erreurs produites dans le bloc try.
        catch (error: any)
        {
            // Affiche l'erreur complète dans la console.
            // Si Infobip retourne une réponse d'erreur,
            // on affiche error.response.data.
            // Sinon, on affiche simplement le message de l'erreur.
            console.error('Erreur Infobip :', error.response?.data || error.message)

            // Lance une nouvelle erreur plus simple,
            // destinée au reste de l'application.
            throw new Error('Impossible d’envoyer le code OTP par SMS.')
        }
        
    }

    // =====================================================
    // ENVOYER UNE NOTIFICATION ORDINAIRE PAR SMS
    // =====================================================
    static async sendNotificationSms(phoneNumber: string, message: string, username: string): Promise<void> 
    {
        try {
            // Envoyer le SMS via Infobip.
            await axios.post(`${infobipConfig.baseUrl}/sms/2/text/advanced`,
            {
                messages: [
                    {
                        from: infobipConfig.sender,
                        destinations: [
                            {
                                to: phoneNumber
                            }
                        ],
                        
                        text: `Bonjour ${username}, ${message}`
                    }
                ]
            },
            {
                headers: {
                    Authorization: `App ${infobipConfig.apiKey}`,
                    'Content-Type': 'application/json',
                    Accept: 'application/json'
                }
            }
        )

        } 
        catch (error: any) 
        {
            console.error('Erreur Infobip :', error.response?.data || error.message)

            throw new Error('Impossible d’envoyer la notification par SMS.')
        }
    }

}