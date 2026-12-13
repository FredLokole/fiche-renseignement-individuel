import Agent from '#models/agent'
import DisciplinaryFile from '#models/disciplinary_file'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import { disciplinaryValidator, updateDisciplinaryValidator } from '#validators/disciplinary'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class DisciplinaryController 
{
    /**
    * Affiche la liste des dossiers disciplinaires avec pagination, recherche et filtres d'alertes.
    */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge son profil.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupère les paramètres de pagination.
        const page = request.input('page', 1)
        // Définit le nombre de dossiers par page.
        const limit = await user.getItemsPerPage()

        // Récupère le texte saisi dans la barre de recherche
        const search = request.input('search', '').trim()

        // Récupère le type d'alerte transmis dans l'URL.
        const alert = request.input('alert', '')

        // Récupère les agents pour les formulaires modaux.
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Prépare la requête principale des dossiers disciplinaires.
        const query = DisciplinaryFile.query().preload('agent').orderBy('id', 'asc')

        // ==========================================
        // FILTRE : DOSSIERS DISCIPLINAIRES OUVERTS
        // ==========================================

        // Vérifie si l'utilisateur a cliqué sur l'alerte des dossiers ouverts.
        if (alert === 'open_files') 
        {
            // Récupère uniquement les dossiers qui n'ont pas de date de clôture.
            query.whereNull('closing_date')
        }

       
        // ==========================================
        // FILTRE DE RECHERCHE
        // ==========================================

        // Vérifie si l'utilisateur a saisi un texte.
        if (search) 
        {
            // Recherche dans les informations du dossier et de l'agent.
            query.where((builder) => {
                builder
                    .whereILike('charge_against', `%${search}%`)
                    .orWhereILike('upheld_charges', `%${search}%`)
                    .orWhereILike('penalty_imposed', `%${search}%`)
                    .orWhereILike('decision', `%${search}%`)

                    // Recherche également dans le nom de l'agent.
                    .orWhereHas('agent', (agentQuery) => {
                        agentQuery
                            .whereILike('last_name', `%${search}%`)
                            .orWhereILike('first_name', `%${search}%`)
                    })
            })
        }


        // ==========================================
        // PAGINATION
        // ==========================================

        // Récupère les dossiers avec pagination.
        const disciplinaryFiles = await query.paginate(page, limit)

        // Affiche la page avec les données nécessaires.
        return view.render('pages/disciplinary/disciplinary', {
            user,
            disciplinaryFiles,
            agents,
            alert,
        })
    }

    /**
     * Traite l'ajout d'un nouveau dossier disciplinaire.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(disciplinaryValidator)

        // Vérifie si un dossier identique existe déjà
        const existingDisciplinary = await DisciplinaryFile.query()
        .where('agent_id', payload.agent_id)
        .where('opening_date', payload.opening_date.toFormat('yyyy-MM-dd'))
        .where('charge_against', payload.charge_against)
        .first()

        // Si un doublon existe
        if (existingDisciplinary) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Un autre dossier disciplinaire identique existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Crée l'enregistrement dans la table disciplinary_files
        const disciplinary = await DisciplinaryFile.create({
            openingDate: payload.opening_date,
            chargeAgainst: payload.charge_against,
            closingDate: payload.closing_date ?? null,
            upheldCharges: payload.upheld_charges ?? null,
            penaltyImposed: payload.penalty_imposed ?? null,
            decision: payload.decision ?? null,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        // Enregistre l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'DisciplinaryFile',
            subjectId: disciplinary.id,
            description: 'A créé un nouveau dossier disciplinaire',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les dossiers disciplinaires.
        await ActivityNotificationService.sendToUsersWithPermission('disciplinary.view', {
            title: 'Nouveau dossier disciplinaire',
            message: `Un nouveau dossier disciplinaire a été ouvert : ${disciplinary.chargeAgainst}.`,
            type: 'warning',
            link: null,
        })


        session.flash('success', "Le dossier disciplinaire a été créé avec succès.")
        return response.redirect().toRoute('show.disciplinary')
    }

    /**
     * Traite la modification d'un dossier disciplinaire.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        // Récupère le dossier à modifier
        const disciplinary = await DisciplinaryFile.findOrFail(params.id)
        // Valide les nouvelles données
        const payload = await request.validateUsing(updateDisciplinaryValidator)

        // Vérifie si un AUTRE dossier possède déjà
        // la même combinaison agent + date + grief
        const existingDisciplinary = await DisciplinaryFile.query()
        .where('agent_id', payload.agent_id)
        .where('opening_date', payload.opening_date.toFormat('yyyy-MM-dd'))
        .where('charge_against', payload.charge_against)
        .whereNot('id', disciplinary.id)
        .first()

        // Si un autre dossier identique existe
        if (existingDisciplinary) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Un autre dossier disciplinaire identique existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        disciplinary.openingDate = payload.opening_date
        disciplinary.chargeAgainst = payload.charge_against
        disciplinary.closingDate = payload.closing_date ?? null
        disciplinary.upheldCharges = payload.upheld_charges ?? null
        disciplinary.penaltyImposed = payload.penalty_imposed ?? null
        disciplinary.decision = payload.decision ?? null
        disciplinary.agentId = payload.agent_id
        disciplinary.updatedBy = auth.user!.id
        disciplinary.updatedAt = DateTime.now()

        // Sauvegarde.
        await disciplinary.save()

        // Enregistre l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'UPDATE',
            subjectType: 'DisciplinaryFile',
            subjectId: disciplinary.id,
            description: 'A modifié un dossier disciplinaire',
        })

        // Notifie uniquement les utilisateurs autorisés à consulter les dossiers disciplinaires.
        await ActivityNotificationService.sendToUsersWithPermission('disciplinary.view', {
            title: 'Dossier disciplinaire modifié',
            message: `Le dossier disciplinaire concernant ${disciplinary.chargeAgainst} a été modifié.`,
            type: 'info',
            link: null,
        })

        session.flash('success', "Le dossier disciplinaire a été modifié avec succès.")
        return response.redirect().toRoute('show.disciplinary')
    }

    /**
     * Traite la suppression d'un dossier disciplinaire.
     */
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Recherche le dossier disciplinaire à supprimer.
            const disciplinary = await DisciplinaryFile.findOrFail(params.id)

            // Conserve les informations avant la suppression.
            const chargeAgainst = disciplinary.chargeAgainst

            // Enregistre l'activité avant la suppression.
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'DisciplinaryFile',
                subjectId: disciplinary.id,
                description: 'A supprimé un dossier disciplinaire',
            })

            await disciplinary.delete()

            // Notifie uniquement les utilisateurs autorisés à consulter les dossiers disciplinaires.
            await ActivityNotificationService.sendToUsersWithPermission('disciplinary.view', {
                title: 'Dossier disciplinaire supprimé',
                message: `Un dossier disciplinaire concernant ${chargeAgainst} a été supprimé.`,
                type: 'warning',
                link: null,
            })

            session.flash('success', "Le dossier disciplinaire a été supprimé avec succès.")
            return response.redirect().toRoute('show.disciplinary')
        } 
        catch 
        {
            session.flash('error', "Impossible de supprimer le dossier disciplinaire sélectionné.")
            return response.redirect().back()
        }
    }
}