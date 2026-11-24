import Continent from '#models/continent'
import ContinentService from '#services/continent_service'
import { continentValidator, updateContinentValidator } from '#validators/continent'
import type { HttpContext } from '@adonisjs/core/http'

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

		const continents = await query.paginate(page, 5)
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
	async store({ request, response, session }: HttpContext) 
    {
		const payload = await request.validateUsing(continentValidator)
		await Continent.create({ nameContinent: payload.name_continent })

		session.flash('success', 'Le continent a été ajouté avec succès.')
		return response.redirect().toRoute('show.continent')
	}

    // Methode pour Modifier un continent
	async update({ request, response, params, session }: HttpContext) 
    {
		const continent = await Continent.findOrFail(params.id)
		const payload = await request.validateUsing(updateContinentValidator, {
			meta: { continentId: Number(continent.id) },
		})

		continent.nameContinent = payload.name_continent
		await continent.save()

		session.flash('success', 'Le continent a été modifié avec succès.')
		return response.redirect().toRoute('show.continent')
	}

    // Methode pour Supprimer un continent
	async destroy({ params, response, session }: HttpContext) 
    {
		try 
        {
			const continent = await Continent.findOrFail(params.id)
			await continent.delete()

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