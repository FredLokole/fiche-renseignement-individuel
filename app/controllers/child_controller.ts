import Agent from '#models/agent'
import Child from '#models/child'
import { childValidator, updateChildValidator } from '#validators/child'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class ChildController 
{
    /**
     * Affiche la liste des enfants avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Paramètres de pagination et de recherche.
        const page = request.input('page', 1)
        const limit = await user.getItemsPerPage()
        const search = request.input('search', '').trim()

        // Récupère la liste des agents pour les formulaires modaux
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Requête principale des enfants avec chargement de l'agent
        const query = Child.query().preload('agent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('full_name_child', `%${search}%`)
                    .orWhereILike('status_child', `%${search}%`)
                    .orWhereILike('observation_child', `%${search}%`)
            })
        }

        // Pagination
        const children = await query.paginate(page, limit)

        return view.render('pages/child/child', {
            user,
            children,
            agents,
        })
    }

    /**
     * Traite l'ajout d'un nouvel enfant.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(childValidator)

        // Vérifie si cet enfant existe déjà pour le même agent.
        const childExists = await Child.query()
        .where('agent_id', payload.agent_id)
        .where('full_name_child', payload.full_name_child)
        .where('date_birth_child', payload.date_birth_child.toFormat('yyyy-MM-dd'))
        .first()

        // Si un doublon existe déjà.
        if (childExists) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Récupère son nom complet.
            const agentName = `${agent.lastName} ${agent.firstName}`
            session.flash('error',`Cet enfant existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Crée l'enregistrement dans la table children
        await Child.create({
            fullNameChild: payload.full_name_child,
            dateBirthChild: payload.date_birth_child,
            statusChild: payload.status_child,
            observationChild: payload.observation_child ?? null,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
         })

        session.flash('success', "L'enfant a été ajouté avec succès.")
        return response.redirect().toRoute('show.child')
    }

    /**
     * Traite la modification d'un enfant.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        // Recherche l'enfant à modifier.
        const child = await Child.findOrFail(params.id)
        // Valide les nouvelles données.
        const payload = await request.validateUsing(updateChildValidator)

        // Vérifie si un autre enfant possède déjà la même combinaison agent + nom + date de naissance.
        const childExists = await Child.query()
        .where('agent_id', payload.agent_id)
        .where('full_name_child', payload.full_name_child)
        .where('date_birth_child', payload.date_birth_child.toFormat('yyyy-MM-dd'))
        .whereNot('id', child.id)
        .first()

        // Si un doublon existe.
        if (childExists) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Récupère son nom complet.
            const agentName = `${agent.lastName} ${agent.firstName}`
            session.flash('error',`Cet enfant existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Mise à jour du nom.
        child.fullNameChild = payload.full_name_child
        // Mise à jour de la date de naissance.
        child.dateBirthChild = payload.date_birth_child
        // Mise à jour du statut.
        child.statusChild = payload.status_child
        // Mise à jour de l'observation.
        child.observationChild = payload.observation_child ?? null
        // Mise à jour de l'agent.
        child.agentId = payload.agent_id
        // Utilisateur ayant effectué la modification.
        child.updatedBy = auth.user!.id
        // Date de modification.
        child.updatedAt = DateTime.now()

        // Sauvegarde.
        await child.save()

        session.flash('success', "L'enfant a été modifié avec succès.")
        return response.redirect().toRoute('show.child')

    }

    /**
     * Traite la suppression d'un enfant.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const child = await Child.findOrFail(params.id)
            await child.delete()

            session.flash('success', "L'enfant a été supprimé avec succès.")
            return response.redirect().toRoute('show.child')
        } 
        catch 
        {
            session.flash('error', "Impossible de supprimer l'enfant.")
            return response.redirect().back()
        }
    }
}