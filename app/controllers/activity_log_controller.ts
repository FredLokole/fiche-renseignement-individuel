import ActivityLog from '#models/activity_log'
import type { HttpContext } from '@adonisjs/core/http'

export default class ActivityLogController 
{
    /**
    * Affiche le formulaire d'activité.
    */
    async create({ view, request, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge la relation profil de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupérer le numéro de la page.
        const page = Math.max(1, Number(request.input('page', 1)) || 1)
        // Nombre d'activités par page selon les préférences de l'utilisateur.
        const limit = await user.getItemsPerPage()

        // Récupérer les activités les plus récentes
        // Récupère les activités triées par date décroissante
        const activities = await ActivityLog.query()
        .preload('user', (query) => {
            query.preload('profil')
        }) // Si tu as une relation BelongsTo avec User
        .orderBy('created_at', 'desc')
        .orderBy('id', 'desc')
        .paginate(page, limit)

        // Définir l'URL de base de la pagination
        activities.baseUrl('/activities')

        // Calculer les numéros de pages à afficher
        const startPage = Math.max(1, page - 2)
        const endPage = Math.min(activities.lastPage, page + 2)

        return view.render('pages/activities', {
            activities,
            startPage,
            endPage,
        })
    }
}