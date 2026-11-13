// Importer le modèle Notification pour communiquer avec la table des notifications
import Notification from '#models/notification'

// Importer le type HttpContext pour accéder aux informations de la requête HTTP
import type { HttpContext } from '@adonisjs/core/http'

// Déclarer une classe appelée ShareNotificationsMiddleware
export default class ShareNotificationsMiddleware 
{
    // Déclarer la méthode handle qui sera exécutée automatiquement par le middleware
    // auth représente l'authentification et view permet de partager des données avec Edge
    // next permet de passer à l'étape suivante du traitement de la requête
    async handle({ auth, view }: HttpContext, next: () => Promise<void>) 
    {

        // Vérifier si un utilisateur est actuellement connecté
        if (auth.isAuthenticated) {

            // Récupérer l'identifiant de l'utilisateur connecté
            const userId = auth.user!.id

            // Récupérer les notifications appartenant à cet utilisateur
            const unreadNotifications = await Notification.query()

                // Sélectionner uniquement les notifications de cet utilisateur
                .where('userId', userId)

                // Garder uniquement les notifications qui ne sont pas encore lues
                .where('isRead', false)

                // Compter le nombre total de notifications trouvées
                .count('* as total')

            // Partager le nombre de notifications non lues avec toutes les vues Edge
            // Number() transforme le résultat en nombre
            // $extras.total contient le résultat du comptage effectué dans la base de données
            view.share({unreadNotificationsCount: Number(unreadNotifications[0].$extras.total),})

        } 
        else 
        {
            // Si aucun utilisateur n'est connecté, partager la valeur 0 avec les vues Edge
            view.share({unreadNotificationsCount: 0,})
        }

        // Permettre à la requête de continuer vers le middleware ou le contrôleur suivant
        await next()
    }
}