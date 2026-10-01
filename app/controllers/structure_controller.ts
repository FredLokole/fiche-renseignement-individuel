import Structure from '#models/structure'
import { structureValidator, updateStructureValidator } from '#validators/structure'
import type { HttpContext } from '@adonisjs/core/http'

export default class StructureController 
{
    /**
     * Affiche la liste des structures avec pagination et recherche.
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

        // Récupère toutes les structures pour les listes déroulantes (parents possibles)
        const parentStructures = await Structure.query().orderBy('name_structure', 'asc')

        // Requête principale avec chargement de la structure parente
        const query = Structure.query().preload('parent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('name_structure', `%${search}%`)
                    .orWhereILike('type_structure', `%${search}%`)
            })
        }

        // Pagination
        const structures = await query.paginate(page, limit)

        return view.render('pages/structure/structure', {
            user,
            structures,
            parentStructures,
        })
    }

    /**
     * Traite l'ajout d'une nouvelle structure.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(structureValidator)

        // Vérifie si une structure avec le même nom existe déjà sous le même parent
        const existingQuery = Structure.query().where('name_structure', payload.name_structure)
        if (payload.parent_structure_id) {
            existingQuery.where('parent_structure_id', payload.parent_structure_id)
        } else {
            existingQuery.whereNull('parent_structure_id')
        }

        const structureExists = await existingQuery.first()
        if (structureExists) {
            session.flash('error', 'Une structure avec ce nom existe déjà sous ce niveau hiérarchique.')
            return response.redirect().back()
        }

        // Enregistre la structure
        await Structure.create({
            nameStructure: payload.name_structure,
            typeStructure: payload.type_structure,
            parentStructureId: payload.parent_structure_id || null,
            createdBy: auth.user!.id,
        })

        session.flash('success', 'La structure a été ajoutée avec succès.')
        return response.redirect().toRoute('show.structure')
    }

    /**
     * Traite la modification d'une structure existante.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const structure = await Structure.findOrFail(params.id)

        const payload = await request.validateUsing(updateStructureValidator)

        // Empêche la structure d'être son propre parent
        if (payload.parent_structure_id && Number(payload.parent_structure_id) === Number(structure.id)) {
            session.flash('error', 'Une structure ne peut pas être son propre parent.')
            return response.redirect().back()
        }

        // Vérifie les doublons pour le même parent en ignorant la structure en cours
        const duplicateQuery = Structure.query()
            .where('name_structure', payload.name_structure)
            .whereNot('id', structure.id)

        if (payload.parent_structure_id) {
            duplicateQuery.where('parent_structure_id', payload.parent_structure_id)
        } else {
            duplicateQuery.whereNull('parent_structure_id')
        }

        const duplicateExists = await duplicateQuery.first()
        if (duplicateExists) {
            session.flash('error', 'Une structure avec ce nom existe déjà sous ce niveau hiérarchique.')
            return response.redirect().back()
        }

        structure.nameStructure = payload.name_structure
        structure.typeStructure = payload.type_structure
        structure.parentStructureId = payload.parent_structure_id || null
        structure.updatedBy = auth.user!.id

        await structure.save()

        session.flash('success', 'La structure a été modifiée avec succès.')
        return response.redirect().toRoute('show.structure')
    }

    /**
     * Traite la suppression d'une structure.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const structure = await Structure.findOrFail(params.id)
            await structure.delete()

            session.flash('success', 'La structure a été supprimée avec succès.')
            return response.redirect().toRoute('show.structure')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer la structure sélectionnée.')
            return response.redirect().back()
        }
    }
}