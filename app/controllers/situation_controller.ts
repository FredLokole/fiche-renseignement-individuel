import Agent from '#models/agent'
import Function from '#models/function'
import Grade from '#models/grade'
import SituationAdministrative from '#models/situation_administrative'
import Structure from '#models/structure'
import { situationValidator, updateSituationValidator } from '#validators/situation'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class SituationController 
{
    /**
     * Affiche la liste des situations administratives avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = 5
        const search = request.input('search', '').trim()

        // Récupère les données associées pour les listes déroulantes des formulaires
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')
        const structures = await Structure.query().orderBy('name_structure', 'asc')
        const functions = await Function.query().orderBy('name_function', 'asc')
        const grades = await Grade.query().orderBy('name_grade', 'asc')

        // Requête principale des situations administratives avec chargement des relations
        const query = SituationAdministrative.query()
            .preload('agent')
            .preload('structure')
            .preload('function')
            .preload('grade')
            .orderBy('id', 'asc')

       // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('type_situation', `%${search}%`)
                    .orWhereILike('reference', `%${search}%`)

                // Recherche dans les informations de l'agent
                .orWhereHas('agent', (agentQuery) => {
                    agentQuery
                        .whereILike('last_name', `%${search}%`)
                        .orWhereILike('first_name', `%${search}%`)
                })

                // Recherche dans la structure
                .orWhereHas('structure', (structQuery) => {
                    structQuery.whereILike('name_structure', `%${search}%`)
                })

                // Recherche dans la fonction
                .orWhereHas('function', (funcQuery) => {
                    funcQuery.whereILike('name_function', `%${search}%`)
                })

                // Recherche dans le grade
                .orWhereHas('grade', (gradeQuery) => {
                    gradeQuery.whereILike('name_grade', `%${search}%`)
                })
            })
        }

        // Pagination
        const situations = await query.paginate(page, limit)

        return view.render('pages/situation/situation', {
            user,
            situations,
            agents,
            structures,
            functions,
            grades,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle situation administrative.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données envoyées par le formulaire
        const payload = await request.validateUsing(situationValidator)

        // Enregistre la situation administrative
        await SituationAdministrative.create({
            typeSituation: payload.type_situation,
            reference: payload.reference,
            acteDate: payload.acte_date,
            agentId: payload.agent_id,
            structureId: payload.structure_id,
            functionId: payload.function_id,
            gradeId: payload.grade_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', 'La situation administrative a été ajoutée avec succès.')
        return response.redirect().toRoute('show.situation')
    }

    /**
     * Traite la modification d'une situation administrative existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const situation = await SituationAdministrative.findOrFail(params.id)

        const payload = await request.validateUsing(updateSituationValidator, {
            meta: {
                situationId: Number(situation.id),
            },
        })

        situation.typeSituation = payload.type_situation
        situation.reference = payload.reference
        situation.acteDate = payload.acte_date
        situation.agentId = payload.agent_id
        situation.structureId = payload.structure_id
        situation.functionId = payload.function_id
        situation.gradeId = payload.grade_id
        situation.updatedBy = auth.user!.id
        situation.updatedAt = DateTime.now()

        await situation.save()

        session.flash('success', 'La situation administrative a été modifiée avec succès.')
        return response.redirect().toRoute('show.situation')
    }

    /**
     * Traite la suppression d'une situation administrative.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const situation = await SituationAdministrative.findOrFail(params.id)
            await situation.delete()

            session.flash('success', 'La situation administrative a été supprimée avec succès.')
            return response.redirect().toRoute('show.situation')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la situation administrative sélectionnée.')
            return response.redirect().back()
        }
    }
}