import HierarchicalSupervisor from '#models/hierarchical_supervisor'
import { supervisorValidator, updateSupervisorValidator } from '#validators/supervisor'
import type { HttpContext } from '@adonisjs/core/http'

export default class HierarchicalSupervisorController 
{
    async show({ view, auth, request }: HttpContext)
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!
        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Numéro de la page actuelle
        const page = request.input('page', 1)
        // Nombre de superviseurs par page
        const limit = await user.getItemsPerPage()

        // Récupérer le mot recherché
        const search = request.input('search', '').trim()
        // Récupère les superviseurs hiérarchiques
        const query = HierarchicalSupervisor.query().orderBy('id', 'asc')

        // Appliquer la recherche uniquement si un mot est saisi
        if (search) 
        {
            query.where((builder) => {builder.whereILike('full_name', `%${search}%`).orWhereILike('job_title', `%${search}%`)})
        }

        const supervisors = await query.paginate(page, limit)

        return view.render('pages/supervisor/supervisor', {user, supervisors})
    }

    // Méthode qui traite le formulaire d'ajout du supérieur hierarchique.
    async store({ request, response, session }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(supervisorValidator)

        // Enregistrement dans la base de données
        await HierarchicalSupervisor.create({
            fullName: payload.full_name,
            jobTitle: payload.job_title,
        })

        // Message de succès
        session.flash('success', 'Le superviseur a été ajouté avec succès.')

        // Retour à la page précédente
        return response.redirect().back()
        
    }

    // Méthode qui traite le formulaire de modification du supérieur hierarchique.
    async update({ request, response, params, session }: HttpContext)
    {
        const supervisor = await HierarchicalSupervisor.findOrFail(params.id)

        // Récupère et valide les données envoyées par le formulaire
        const payload = await request.validateUsing(updateSupervisorValidator,{ 
            meta: {supervisorId: Number(supervisor.id),},})
   
        supervisor.fullName = payload.full_name
        supervisor.jobTitle = payload.job_title

        // Enregistre définitivement les modifications dans la base de données.
        await supervisor.save()

        // Message de succès
        session.flash('success', 'Le superviseur a été modifié avec succès.')

        // Redirige vers la page des superviseurs hiérarchiques
        return response.redirect().toRoute('show.supervisor')

    }

    // Méthode qui traite le formulaire de suppression du supérieur hierarchique.
    async destroy({ params, response, session }: HttpContext) 
    {
        // Rechercher le superviseur grâce à son ID.
        // Si aucun superviseur n'est trouvé, AdonisJS retourne
        // automatiquement une erreur 404.
        const supervisor = await HierarchicalSupervisor.findOrFail(params.id)

        // Supprimer le superviseur
        await supervisor.delete()

        // Message de succès
        session.flash('success', 'Le superviseur a été supprimé avec succès.')

        // Retourner vers la liste des superviseurs
        return response.redirect().back()  
    }
}
