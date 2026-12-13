import Period from '#models/period'
import { periodValidator, updatePeriodValidator } from '#validators/period'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class PeriodController 
{
    /**
     * Affiche la liste des périodes avec pagination, recherche et filtres d'alertes.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge le profil de l'utilisateur connecté.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupère le numéro de la page actuelle.
        const page = request.input('page', 1)
        // Définit le nombre de périodes à afficher par page.
        const limit = await user.getItemsPerPage()

        // Récupère le texte saisi dans la barre de recherche.
        const search = request.input('search', '').trim()

        // Récupère le type d'alerte transmis dans l'URL.
        const alert = request.input('alert', '')
        
        // Prépare la requête principale des périodes.
        const query = Period.query().orderBy('id', 'asc')

        // Vérifie si l'utilisateur a cliqué sur l'alerte des périodes arrivant à échéance.
        if (alert === 'ending_soon') 
        {
            // Récupère la date actuelle en ignorant les heures.
            const today = DateTime.now().startOf('day')

            // Calcule la date située 30 jours après aujourd'hui.
            const nextThirtyDays = today.plus({ days: 30 })

            // Filtre les périodes dont la date de fin se situe entre aujourd'hui et les 30 prochains jours.
            query.whereNotNull('end_date').whereBetween('end_date', [
                today.toSQLDate()!,
                nextThirtyDays.toSQLDate()!,
            ])
        }

        // Vérifie si l'utilisateur a saisi un texte de recherche.
        if (search) 
        {
            // Regroupe les conditions de recherche.
            query.where((builder) => {
                builder
                    // Recherche dans le nom de la période.
                    .whereILike('name_period', `%${search}%`)
                    // Recherche dans le type de période.
                    .orWhereILike('type_period', `%${search}%`)
                    // Recherche dans la date de début.
                    .orWhereRaw('CAST(start_date AS TEXT) ILIKE ?', [`%${search}%`])
                    // Recherche dans la date de fin.
                    .orWhereRaw('CAST(end_date AS TEXT) ILIKE ?', [`%${search}%`])
            })
        }

        // Exécute la requête et récupère les périodes avec pagination
        const periods = await query.paginate(page, limit)

        // Affiche la page des périodes en transmettant les données nécessaires.
        return view.render('pages/period/period', {
            
            // Transmet l'utilisateur connecté.
            user,
            // Transmet les périodes récupérées.
            periods,
            // Transmet le filtre d'alerte à la vue Edge.
            alert,

        })
    }

    /**
     * Traite l'ajout d'une nouvelle période.
     */
    async store({ request, response, session }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(periodValidator)

        // Vérifie si une période avec le même nom et même type existe déjà
        const existing = await Period.query()
            .where('name_period', payload.name_period)
            .where('type_period', payload.type_period)
            .first()

        if (existing) 
        {
            session.flash('error', `La période "${payload.name_period}" de type "${payload.type_period}" existe déjà.`)
            return response.redirect().back()
        }

        // Enregistre la période
        await Period.create({
            namePeriod: payload.name_period,
            typePeriod: payload.type_period,
            startDate: payload.start_date,
            endDate: payload.end_date || null,
        })

        session.flash('success', 'La période a été ajoutée avec succès.')
        return response.redirect().toRoute('show.period')
    }

    /**
     * Traite la modification d'une période existante.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const period = await Period.findOrFail(params.id)

        const payload = await request.validateUsing(updatePeriodValidator)

        // Vérifie les doublons pour le même nom et type en ignorant la période en cours
        const existing = await Period.query()
            .where('name_period', payload.name_period)
            .where('type_period', payload.type_period)
            .whereNot('id', period.id)
            .first()

        if (existing) 
        {
            session.flash('error', `La période "${payload.name_period}" de type "${payload.type_period}" existe déjà.`)
            return response.redirect().back()
        }

        period.namePeriod = payload.name_period
        period.typePeriod = payload.type_period
        period.startDate = payload.start_date
        period.endDate = payload.end_date || null

        await period.save()

        session.flash('success', 'La période a été modifiée avec succès.')
        return response.redirect().toRoute('show.period')
    }

    /**
     * Traite la suppression d'une période.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const period = await Period.findOrFail(params.id)
            await period.delete()

            session.flash('success', 'La période a été supprimée avec succès.')
            return response.redirect().toRoute('show.period')
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', 'Impossible de supprimer cette période car elle est référencée par d’autres enregistrements.')
                return response.redirect().back()
            }

            session.flash('error', 'Impossible de supprimer la période sélectionnée.')
            return response.redirect().back()
        }
    }
}
