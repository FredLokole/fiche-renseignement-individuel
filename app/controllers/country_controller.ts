import Continent from '#models/continent'
import Countrie from '#models/countrie'
import CountryService from '#services/country_service'
import { countryValidator, updateCountryValidator } from '#validators/country'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class CountryController {
	async show({ view, auth, request }: HttpContext) 
    {
		const user = auth.user!
		await user.load('profil')
		// Charge la relation "role" de l'utilisateur.
        await user.load('role')

		const page = request.input('page', 1)
		const search = request.input('search', '').trim()
		const continents = await Continent.query().orderBy('name_continent', 'asc')
		const query = Countrie.query().preload('continent').orderBy('id', 'asc')

		if (search) {
			query.where((builder) => {
				builder
					.whereILike('name_country', `%${search}%`)
					.orWhereHas('continent', (continentQuery) => {
						continentQuery.whereILike('name_continent', `%${search}%`)
					})
			})
		}

		// Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
		const limit = await user.getItemsPerPage()

		// Exécute la requête avec pagination.
		const countries = await query.paginate(page, limit)
       
		// Récupère les pays depuis REST Countries.
        const apiCountries = await CountryService.getCountries()

		// Envoie toutes les données à la vue Edge.
		return view.render('pages/country/country', {
			user, 
			countries, 
			continents, 
			apiCountries 
		})
	}

	async store({ request, response, session, auth }: HttpContext) 
    {
		const payload = await request.validateUsing(countryValidator)

		const country = await Countrie.create({
			nameCountry: payload.name_country,
			continentId: payload.continent_id,
		})

		// Enregistrer l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Country',
            subjectId: country.id,
            description: `A ajouté un nouveau pays : ${country.nameCountry}`,
        })

        // Envoyer une notification aux utilisateurs ayant la permission de consulter les pays
        await ActivityNotificationService.sendToUsersWithPermission('countries.view', {
            title: 'Nouveau pays ajouté',
            message: `Le pays ${country.nameCountry} a été ajouté avec succès.`,
            type: 'success',
            link: null,
        })

		session.flash('success', 'Le pays a été ajouté avec succès.')
		return response.redirect().toRoute('show.country')
	}

	async update({ request, response, params, session, auth }: HttpContext) 
    {
		const country = await Countrie.findOrFail(params.id)
		const payload = await request.validateUsing(updateCountryValidator, {
			meta: { countryId: Number(country.id) },
		})

		country.nameCountry = payload.name_country
		country.continentId = payload.continent_id

		await country.save()

		// Enregistrer l'activité de modification
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Country',
            subjectId: country.id,
            description: `A modifié les informations du pays : ${country.nameCountry}`,
        })

        // Envoyer une notification aux utilisateurs ayant la permission de consulter les pays
        await ActivityNotificationService.sendToUsersWithPermission('countries.view', {
            title: 'Pays modifié',
            message: `Les informations du pays ${country.nameCountry} ont été modifiées.`,
            type: 'info',
            link: null,
        })

		session.flash('success', 'Le pays a été modifié avec succès.')
		return response.redirect().toRoute('show.country')
	}

	async destroy({ params, response, session, auth }: HttpContext) 
    {
		try 
        {
			const country = await Countrie.findOrFail(params.id)

			// Conserver le nom du pays avant sa suppression
            const countryName = country.nameCountry

			// Enregistrer l'activité de suppression
            await ActivityLogService.log({
                userId: auth.user!.id,
            	actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Country',
                subjectId: country.id,
                description: `A supprimé le pays : ${countryName}`,
            })

			await country.delete()

			// Envoyer une notification aux utilisateurs ayant la permission de consulter les pays
            await ActivityNotificationService.sendToUsersWithPermission('countries.view', {
                title: 'Pays supprimé',
                message: `Le pays ${countryName} a été supprimé.`,
                type: 'warning',
                link: null,
            })

			session.flash('success', 'Le pays a été supprimé avec succès.')
			return response.redirect().toRoute('show.country')
		} 
        catch 
        {
			session.flash('error', 'Impossible de supprimer le pays sélectionné.')
			return response.redirect().back()
		}
	}
}