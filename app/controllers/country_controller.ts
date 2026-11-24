import Continent from '#models/continent'
import Countrie from '#models/countrie'
import CountryService from '#services/country_service'
import { countryValidator, updateCountryValidator } from '#validators/country'
import type { HttpContext } from '@adonisjs/core/http'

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

		const countries = await query.paginate(page, 5)
       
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

	async store({ request, response, session }: HttpContext) 
    {
		const payload = await request.validateUsing(countryValidator)
		await Countrie.create({
			nameCountry: payload.name_country,
			continentId: payload.continent_id,
		})

		session.flash('success', 'Le pays a été ajouté avec succès.')
		return response.redirect().toRoute('show.country')
	}

	async update({ request, response, params, session }: HttpContext) 
    {
		const country = await Countrie.findOrFail(params.id)
		const payload = await request.validateUsing(updateCountryValidator, {
			meta: { countryId: Number(country.id) },
		})

		country.nameCountry = payload.name_country
		country.continentId = payload.continent_id
		await country.save()

		session.flash('success', 'Le pays a été modifié avec succès.')
		return response.redirect().toRoute('show.country')
	}

	async destroy({ params, response, session }: HttpContext) 
    {
		try 
        {
			const country = await Countrie.findOrFail(params.id)
			await country.delete()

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