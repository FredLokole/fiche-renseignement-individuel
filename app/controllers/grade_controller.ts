import Grade from '#models/grade'
import { gradeValidator, updateGradeValidator } from '#validators/grade'
import type { HttpContext } from '@adonisjs/core/http'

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
        const limit = 5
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
    async store({ request, response, session }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(gradeValidator)

        // Enregistre le grade
        await Grade.create({
            nameGrade: payload.name_grade,
        })

        session.flash('success', 'Le grade a été ajouté avec succès.')
        return response.redirect().toRoute('show.grade')
    }

    /**
     * Traite la modification d'un grade existant.
     */
    async update({ request, response, params, session }: HttpContext) 
    {
        const grade = await Grade.findOrFail(params.id)

        const payload = await request.validateUsing(updateGradeValidator, {
            meta: {
                gradeId: Number(grade.id),
            },
        })

        grade.nameGrade = payload.name_grade
        await grade.save()

        session.flash('success', 'Le grade a été modifié avec succès.')
        return response.redirect().toRoute('show.grade')
    }

    /**
     * Traite la suppression d'un grade.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const grade = await Grade.findOrFail(params.id)
            await grade.delete()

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