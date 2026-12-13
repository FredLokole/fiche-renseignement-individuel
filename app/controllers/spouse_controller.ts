import Agent from '#models/agent'
import Spouse from '#models/spouse'
import { spouseValidator, updateSpouseValidator } from '#validators/spouse'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import { normalizePhoneNumber } from '../utils/phone.ts'

export default class SpouseController 
{
    /**
     * Affiche la liste des conjoints avec pagination et recherche.
    */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = await user.getItemsPerPage()
        const search = request.input('search', '').trim()

        // Récupère la liste des agents pour les formulaires modaux
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Requête principale des conjoints avec chargement de l'agent
        const query = Spouse.query().preload('agent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('full_name_spouse', `%${search}%`)
                    .orWhereILike('phone_number', `%${search}%`)
            })
        }

        // Pagination
        const spouses = await query.paginate(page, limit)

        return view.render('pages/spouse/spouse', {
            user,
            spouses,
            agents,
        })
    }

    /**
     * Traite l'ajout d'un nouveau conjoint.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Récupère toutes les données envoyées par la requête HTTP (formulaire ou JSON)
        const data = request.all()
                
        // Vérifie si le champ "phone_number" existe et contient une valeur
        // Cela évite d'exécuter la normalisation sur une valeur vide ou inexistante
        if (data.phone_number) 
        {
            // Transforme le numéro de téléphone reçu dans un format standard
            // Exemple :
            // Entrée : 0871425300
            // Résultat : +243871425300
            // La fonction normalizePhoneNumber() supprime les espaces
            // et ajoute automatiquement le préfixe +243 si nécessaire
            data.phone_number = normalizePhoneNumber(data.phone_number)
                
        }

        // Valide les données
        const payload = await request.validateUsing(spouseValidator, {data})

        // Crée l'enregistrement dans la table spouses
        await Spouse.create({
            fullNameSpouse: payload.full_name_spouse,
            phoneNumber: payload.phone_number,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', 'Le conjoint a été ajouté avec succès.')
        return response.redirect().toRoute('show.spouse')
    
    }

    /**
     * Traite la modification d'un conjoint.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const spouse = await Spouse.findOrFail(params.id)
        // Récupère toutes les données envoyées par le formulaire.
        const data = request.all()

        // Vérifie qu'un numéro de téléphone a bien été envoyé.
        if (data.phone_number) 
        {
            // Convertit le numéro dans le format standard utilisé par l'application.
            data.phone_number = normalizePhoneNumber(data.phone_number)
        }

        // Valide les données du formulaire.
        const payload = await request.validateUsing(updateSpouseValidator, {
            meta: { spouseId: spouse.id, }, data
        })

        spouse.fullNameSpouse = payload.full_name_spouse
        spouse.phoneNumber = payload.phone_number
        spouse.agentId = payload.agent_id
        spouse.updatedBy = auth.user!.id
        spouse.updatedAt = DateTime.now()

        await spouse.save()

        session.flash('success', 'Le conjoint a été modifié avec succès.')
        return response.redirect().toRoute('show.spouse')

    }

    /**
     * Traite la suppression d'un conjoint.
    */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const spouse = await Spouse.findOrFail(params.id)
            await spouse.delete()

            session.flash('success', 'Le conjoint a été supprimé avec succès.')
            return response.redirect().toRoute('show.spouse')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer le conjoint.')
            return response.redirect().back()
        }
    }
}