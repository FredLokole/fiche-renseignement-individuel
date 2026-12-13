import Grade from '#models/grade'
import { gradeValidator, updateGradeValidator } from '#validators/grade'
import type { HttpContext } from '@adonisjs/core/http'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'

export default class GradeController 
{
    /**
     * Affiche la liste des grades avec pagination et recherche.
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

        // Requête principale
        const query = Grade.query().orderBy('id', 'asc')

        // Recherche par nom de grade
        if (search) 
        {
            query.whereILike('name_grade', `%${search}%`)
        }

        // Pagination
        const grades = await query.paginate(page, limit)

        return view.render('pages/grade/grade', {
            user,
            grades,
        })
    }

    /**
     * Traite l'ajout d'un nouveau grade.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(gradeValidator)

        // Enregistre le grade
        const grade = await Grade.create({
            nameGrade: payload.name_grade,
        })

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Grade',
            subjectId: grade.id,
            description: 'A ajouté un nouveau grade',
        })
                        
        // Notifie uniquement les utilisateurs autorisés à consulter les grades.
        await ActivityNotificationService.sendToUsersWithPermission('grades.view', {
            title: 'Nouveau grade ajouté',
            message: `Le grade « ${grade.nameGrade} » a été ajouté avec succès.`,
            type: 'success',
            link: null,
        })

        session.flash('success', 'Le grade a été ajouté avec succès.')
        return response.redirect().toRoute('show.grade')
    }

    /**
     * Traite la modification d'un grade existant.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        const grade = await Grade.findOrFail(params.id)

        const payload = await request.validateUsing(updateGradeValidator, {
            meta: {
                gradeId: Number(grade.id),
            },
        })

        grade.nameGrade = payload.name_grade
        await grade.save()

        // Enregistre l'activité dans le journal des activités
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Grade',
            subjectId: grade.id,
            description: 'A modifié un grade',
        })
                                
        // Notifie uniquement les utilisateurs autorisés à consulter les grades.
        await ActivityNotificationService.sendToUsersWithPermission('grades.view', {
            title: 'Grade modifié',
            message: `Le grade « ${grade.nameGrade} » a été modifié.`,
            type: 'info',
            link: null,
        })
            

        session.flash('success', 'Le grade a été modifié avec succès.')
        return response.redirect().toRoute('show.grade')
    }

    /**
     * Traite la suppression d'un grade.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            const grade = await Grade.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const gradeName = grade.nameGrade

            // Enregistrement de l'activité
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Grade',
                subjectId: grade.id,
                description: 'A supprimé un grade',
            })

            await grade.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les grades.
            await ActivityNotificationService.sendToUsersWithPermission('grades.view', {
                title: 'Grade supprimé',
                message: `Le grade « ${gradeName} » a été supprimé.`,
                type: 'warning',
                link: null,
            })
            
            session.flash('success', 'Le grade a été supprimé avec succès.')
            return response.redirect().toRoute('show.grade')
        } 
        catch 
        {
            session.flash('error', 'Impossible de supprimer le grade sélectionné.')
            return response.redirect().back()
        }
    }
}