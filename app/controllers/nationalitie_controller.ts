import Nationalitie from '#models/nationalitie'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import { nationalityValidator, updateNationalityValidator } from '#validators/nationality'
import type { HttpContext } from '@adonisjs/core/http'

export default class NationalitieController 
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
        // Nombre de nationalités par page
        const limit = await user.getItemsPerPage()
        // // Récupérer le mot recherché
        const search = request.input('search', '').trim()

        // Requête
        const query = Nationalitie.query().orderBy('id', 'asc')

        // Appliquer la recherche uniquement si un mot est saisi
        if (search) 
        {
            query.whereILike('name_nationality',`%${search}%`)
        }
   
        // Pagination selon les préférences de l'utilisateur connecté.
        const nationalities = await query.paginate(page, limit)
       
        // Affiche la vue "nationality.edge" et lui transmet les données nécessaires.
        return view.render('pages/nationality/nationality',{
            // Envoie l'utilisateur connecté à la vue.
            // Dans nationality.edge, tu peux utiliser {{ user }}.
            user,
            // Envoie la liste paginée des nationalités à la vue.
            // Tu pourras utiliser {{ nationalities }} dans Edge.
            nationalities
        })
    }

    // Méthode qui traite le formulaire d'ajout d'une nationalité.
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Validation des données du formulaire.
        const payload = await request.validateUsing(nationalityValidator)

        // Enregistrement dans la base de données
        const nationality = await Nationalitie.create
        ({
            nameNationality : payload.name_nationality
        })

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Nationalitie',
            subjectId: nationality.id,
            description: 'A ajouté une nouvelle nationalité',
        })

        // notifie uniquement les utilisateurs autorisés à consulter les nationalités.
        await ActivityNotificationService.sendToUsersWithPermission('nationalities.view', {
            title: 'Nouvelle nationalité ajoutée',
            message: `La nationalité « ${nationality.nameNationality} » a été ajoutée avec succès.`,
            type: 'success',
            link: null,
        })

        // Message de succès
        session.flash('success','La nationalité a été ajoutée avec succès.')

        // Retour à la page précédente
        return response.redirect().back()
    }

    // Méthode qui traite le formulaire de modification d'une nationalité.
    async update({ request, response, params, session, auth }: HttpContext)
    {
        // Recherche dans la base de données la nationalité dont l'ID
        // se trouve dans l'URL (params.id).
        // Si aucune nationalité n'est trouvée, AdonisJS retourne automatiquement une erreur 404.
        const nationality = await Nationalitie.findOrFail(params.id)

        // Récupère et valide les données envoyées par le formulaire
        const payload = await request.validateUsing(
            // Utilise le validateur spécialement créé pour la modification d'une nationalité.
            updateNationalityValidator,
            {
                // Les métadonnées permettent d'envoyer des informations supplémentaires au validateur.
                meta: {
                    // Envoie l'ID de la nationalité actuelle au validateur sous forme de nombre.
                    // Cela est utile pour vérifier que le nom est unique
                    // sans considérer la nationalité elle-même comme un doublon.
                    nationalityId: Number(nationality.id),
                },
            }
        )

        // Met à jour la propriété nameNationality de la nationalité.
        // payload.name_nationality contient la nouvelle valeur envoyée par le formulaire.
        nationality.nameNationality = payload.name_nationality
        // Enregistre définitivement les modifications dans la base de données.
        await nationality.save()

        // Enregistrement de l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'Nationalitie',
            subjectId: nationality.id,
            description: 'A modifié une nationalité',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les nationalités.
        await ActivityNotificationService.sendToUsersWithPermission('nationalities.view', {
            title: 'Nationalité modifiée',
            message: `La nationalité « ${nationality.nameNationality} » a été modifiée.`,
            type: 'info',
            link: null,
        })

        // Message de succès
        session.flash('success', 'La nationalité a été modifiée avec succès.')
        return response.redirect().toRoute('show.nationality')
    }

    // Méthode qui traite le formulaire de suppression d'une nationalité.
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Rechercher la nationalité grâce à son ID
            const nationality = await Nationalitie.findOrFail(params.id)

            // Conserve le nom avant la suppression
            const nationalityName = nationality.nameNationality

            // Vérifier si des agents sont associés à cette nationalité
            await nationality.load('agents')

            if (nationality.agents && nationality.agents.length > 0) 
            {
                session.flash('error', `Impossible de supprimer la nationalité "${nationality.nameNationality}" car elle est associée à ${nationality.agents.length} agent(s).`)
                return response.redirect().back()
            }

            // Enregistrement de l'activité
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Nationalitie',
                subjectId: nationality.id,
                description: 'A supprimé une nationalité',
            })

            // Supprimer la nationalité
            await nationality.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les nationalités.
            await ActivityNotificationService.sendToUsersWithPermission('nationalities.view', {
                title: 'Nationalité supprimée',
                message: `La nationalité « ${nationalityName} » a été supprimée.`,
                type: 'warning',
                link: null,
            })

            // Message de succès
            session.flash('success', 'La nationalité a été supprimée avec succès.')

            // Retourner vers la liste
            return response.redirect().back()
        } 
        catch (error: any) 
        {
            if (error.code === '23503') 
            {
                session.flash('error', 'Impossible de supprimer cette nationalité car elle est actuellement référencée par un ou plusieurs agents.')
                return response.redirect().back()
            }

            session.flash('error', 'Une erreur est survenue lors de la suppression de la nationalité.')
            return response.redirect().back()
        }
    }

}