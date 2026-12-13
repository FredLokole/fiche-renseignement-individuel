import Continent from '#models/continent'
import ContinentService from '#services/continent_service'
import { continentValidator, updateContinentValidator } from '#validators/continent'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class ContinentController 
{
	async show({ view, auth, request }: HttpContext) 
    {
		const user = auth.user!
		await user.load('profil')
		// Charge la relation "role" de l'utilisateur.
        await user.load('role')

		const page = request.input('page', 1)
		const search = request.input('search', '').trim()
		const query = Continent.query().orderBy('id', 'asc')

		if (search) 
        {
			query.whereILike('name_continent', `%${search}%`)
		}

        // Récupérer les continents depuis l'API externe
        const apiContinents = await ContinentService.getContinents()

        // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
        const limit = await user.getItemsPerPage()

        // Exécute la requête avec pagination.
        const continents = await query.paginate(page, limit)

		return view.render('pages/continent/continent', { 
            // Récupérer l'utilisateur connecté
            user,
            // Afficher la liste des continents stockés dans la base de données 
            continents,
            // Afficher la liste des continents récupérés depuis l'API externe
            apiContinents
        })
	}

    // Methode pour Ajouter un continent
	async store({ request, response, session, auth }: HttpContext) 
    {
		const payload = await request.validateUsing(continentValidator)

		const continent = await Continent.create({ 
			nameContinent: payload.name_continent 
		})

		 // Enregistrer l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Continent',
            subjectId: continent.id,
            description: `A ajouté un nouveau continent : ${continent.nameContinent}`,
        })

        // Envoyer une notification aux utilisateurs ayant la permission de consulter les continents
        await ActivityNotificationService.sendToUsersWithPermission('continents.view', {
            title: 'Nouveau continent ajouté',
            message: `Le continent ${continent.nameContinent} a été ajouté avec succès.`,
            type: 'success',
            link: null,
        })

		session.flash('success', 'Le continent a été ajouté avec succès.')
		return response.redirect().toRoute('show.continent')
	}

    // Methode pour Modifier un continent
	async update({ request, response, params, session, auth }: HttpContext) 
    {
		const continent = await Continent.findOrFail(params.id)
		const payload = await request.validateUsing(updateContinentValidator, {
			meta: { continentId: Number(continent.id) },
		})

		continent.nameContinent = payload.name_continent

		await continent.save()

		// Enregistrer l'activité de modification
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Continent',
            subjectId: continent.id,
            description: `A modifié le continent : ${continent.nameContinent}`,
        })

        // Envoyer une notification aux utilisateurs ayant la permission de consulter les continents
        await ActivityNotificationService.sendToUsersWithPermission('continents.view', {
            title: 'Continent modifié',
            message: `Le continent ${continent.nameContinent} a été modifié avec succès.`,
            type: 'info',
            link: null,
        })

		session.flash('success', 'Le continent a été modifié avec succès.')
		return response.redirect().toRoute('show.continent')
	}

    // Methode pour Supprimer un continent
	async destroy({ params, response, session, auth }: HttpContext) 
    {
		try 
        {
			const continent = await Continent.findOrFail(params.id)

			// Conserver le nom du continent avant sa suppression
            const continentName = continent.nameContinent

			// Enregistrer l'activité de suppression
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Continent',
                subjectId: continent.id,
                description: `A supprimé le continent : ${continentName}`,
            })

			await continent.delete()

			// Envoyer une notification aux utilisateurs ayant la permission de consulter les continents
            await ActivityNotificationService.sendToUsersWithPermission('continents.view', {
                title: 'Continent supprimé',
                message: `Le continent ${continentName} a été supprimé.`,
                type: 'warning',
                link: null,
            })

			session.flash('success', 'Le continent a été supprimé avec succès.')
			return response.redirect().toRoute('show.continent')
		} 
        catch 
        {
			session.flash('error', 'Impossible de supprimer le continent sélectionné.')
			return response.redirect().back()
		}
	}
}