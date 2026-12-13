import Structure from '#models/structure'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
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
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = await user.getItemsPerPage()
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
        const structure =  await Structure.create({
            nameStructure: payload.name_structure,
            typeStructure: payload.type_structure,
            parentStructureId: payload.parent_structure_id || null,
            createdBy: auth.user!.id,
        })

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Structure',
            subjectId: structure.id,
            description: 'A ajouté une nouvelle structure',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les structures.
        await ActivityNotificationService.sendToUsersWithPermission('structures.view', {
            title: 'Nouvelle structure ajoutée',
            message: `La structure « ${structure.nameStructure} » a été ajoutée avec succès.`,
            type: 'success',
            link: null,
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

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Structure',
            subjectId: structure.id,
            description: 'A modifié une structure',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les structures.
        await ActivityNotificationService.sendToUsersWithPermission('structures.view', {
            title: 'Structure modifiée',
            message: `La structure « ${structure.nameStructure} » a été modifiée.`,
            type: 'info',
            link: null,
        })

        session.flash('success', 'La structure a été modifiée avec succès.')
        return response.redirect().toRoute('show.structure')
    }

    /**
     * Traite la suppression d'une structure.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            const structure = await Structure.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const structureName = structure.nameStructure

            // Enregistre l'activité dans le journal des activités
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Structure',
                subjectId: structure.id,
                description: 'A supprimé une structure',
            })

            // Supprime la structure
            await structure.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les structures.
            await ActivityNotificationService.sendToUsersWithPermission('structures.view', {
                title: 'Structure supprimée',
                message: `La structure « ${structureName} » a été supprimée.`,
                type: 'warning',
                link: null,
            })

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