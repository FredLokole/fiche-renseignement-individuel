import Agent from '#models/agent'
import HierarchicalSupervisor from '#models/hierarchical_supervisor'
import Nationalitie from '#models/nationalitie'
import Sector from '#models/sector'
import { agentValidator, updateAgentValidator } from '#validators/agent'
import app from '@adonisjs/core/services/app'
import type { HttpContext } from '@adonisjs/core/http'
import { unlink } from 'node:fs/promises'
import cuid from 'cuid'
import { normalizePhoneNumber } from '../utils/phone.ts'
import { DateTime } from 'luxon'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import Period from '#models/period'

export default class AgentsController 
{
    /**
     * Affiche la liste des agents avec pagination, recherche et filtres d'alertes
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!

        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupère le numéro de la page actuelle.
        const page = request.input('page', 1)

        // Récupère le nombre d'agents à afficher
        // selon les préférences de l'utilisateur connecté.
        const limit = await user.getItemsPerPage()

        // Récupère le texte saisi dans la barre de recherche.
        const search = request.input('search', '').trim()

        // Récupère le type de filtre transmis dans l'URL.
        // Exemple : /agent?alert=without_photo
        const alert = request.input('alert', '')


        // ---------------------------------------------------
        // Requête principale des agents.
        // Les relations sont chargées afin de pouvoir afficher
        // les informations associées dans agent.edge.
        // ---------------------------------------------------
        const agentsQuery = Agent.query()
            // Charge le superviseur de chaque agent.
            .preload('supervisor')
            // Charge le secteur de chaque agent.
            .preload('sector', (sectorQuery) => {
                // Charge le territoire appartenant au secteur.
                sectorQuery.preload('territorie', (territoryQuery) => {
                   // Charge la province appartenant au territoire.
                    territoryQuery.preload('province')
                })
            })
            // Charge la nationalité de chaque agent.
            .preload('nationality')
            // Trie les agents par leur ID dans l'ordre croissant.
            // Exemple : 1, 2, 3, 4, 5...
            .orderBy('id', 'asc')

        // =====================================================
        // FILTRAGE DES AGENTS SELON LES ALERTES
        // =====================================================

        // ALERTE 1 : Agents sans photo.
        if (alert === 'without_photo') 
        {
            // Recherche les agents dont la photo est NULL.
            agentsQuery.whereNull('photo')
        }

        // ALERTE 2 : Agents sans évaluation pendant la période actuelle.
        if (alert === 'without_evaluation') 
        {
            // Récupère la date actuelle au format AAAA-MM-JJ.
            const today = DateTime.now().toSQLDate()!

            // Recherche les périodes qui ont déjà commencé
            // et dont la date de fin n'est pas encore dépassée.
            const currentPeriods = await Period.query()

            // La date de début doit être aujourd'hui ou antérieure.
            .where('start_date', '<=', today)

            // La période doit se terminer aujourd'hui ou plus tard,
            // ou ne pas encore avoir de date de fin.
            .where((query) => {
                query
                .where('end_date', '>=', today)
                .orWhereNull('end_date')
            })

            // Trie les périodes de la plus récente à la plus ancienne.
            .orderBy('start_date', 'desc')

            // Exécute la requête.
            .exec()

            // Sélectionne la période ayant commencé le plus récemment.
            // Si aucune période n'est trouvée, retourne null.
            const currentPeriod = currentPeriods[0] ?? null

            // Vérifie si une période actuelle existe.
            if (currentPeriod) 
            {
                // Recherche les agents qui n'ont aucune lettre de mission
                // évaluée pendant la période actuelle.
                agentsQuery.whereDoesntHave('lettersMissions', (letterQuery) => {
                    // Limite la recherche aux lettres de la période actuelle.
                    letterQuery

                    // La lettre doit appartenir à la période sélectionnée.
                    .where('period_id', currentPeriod.id)

                    // Vérifie que la lettre possède au moins une évaluation.
                    .whereHas('evaluations', () => {})
                })
            }

            else 
            {
                // Si aucune période actuelle n'existe,
                // ne retourne aucun agent pour cette alerte.
                agentsQuery.whereRaw('1 = 0')
            }
        }

        // ALERTE 6 : Agents sans superviseur hiérarchique.
        if (alert === 'without_supervisor') 
        {
            // Recherche les agents dont supervisor_id est NULL.
            agentsQuery.whereNull('supervisor_id')
        }

        // ALERTE 7 : Agents sans numéro de téléphone.
        if (alert === 'without_phone') 
        {
            // Recherche les agents dont le numéro est vide.
            agentsQuery.where('phone_number', '')
        }

        // =====================================================
        // RECHERCHE DES AGENTS
        // =====================================================

        // Vérifie si l'utilisateur a saisi un texte de recherche.
        if (search) {
            // Ajoute les conditions de recherche à la requête.
            agentsQuery.where((builder) => {
                builder
                    // Recherche dans le nom de famille.
                    .whereILike('last_name', `%${search}%`)
                    // OU recherche dans le post-nom.
                    .orWhereILike('middle_name', `%${search}%`)
                    // OU recherche dans le prénom.
                    .orWhereILike('first_name', `%${search}%`)
                    // OU recherche dans le lieu de naissance.
                    .orWhereILike('place_of_birth', `%${search}%`)
                    // OU recherche dans le numéro de téléphone.
                    .orWhereILike('phone_number', `%${search}%`)
                    // OU recherche dans l'adresse e-mail.
                    .orWhereILike('email', `%${search}%`)
            })
        }

        // =====================================================
        // PAGINATION
        // =====================================================

        // Exécute la requête et affiche 5 agents par page.
        const agents = await agentsQuery.paginate(page, limit)

        // =====================================================
        // DONNÉES NÉCESSAIRES AUX FORMULAIRES
        // =====================================================

        // Requête pour récupérer tous les superviseurs hiérarchiques.
        // Récupère les superviseurs disponibles.
        const supervisors = await HierarchicalSupervisor.query()
        // Trie les superviseurs par ID croissant.
        .orderBy('id', 'asc')

        // Requête pour récupérer tous les secteurs.
        // Récupère les secteurs et leurs territoires.
        const sectors = await Sector.query()
        // Charge le territoire associé à chaque secteur.
        .preload('territorie')
        // Trie les secteurs par ID croissant.
        .orderBy('id', 'asc')

        // Requête pour récupérer toutes les nationalités.
        // Récupère les nationalités disponibles.
        const nationalities = await Nationalitie.query()
        // Trie les nationalités par ID croissant.
        .orderBy('id', 'asc')

        // =====================================================
        // AFFICHAGE DE LA PAGE
        // =====================================================

        // Affiche la liste des agents et transmet toutes les données à la vue.
        // Transmet toutes les données à la vue Edge.
        return view.render('pages/agent/agent', {
           
            // Utilisateur connecté.
            user,
            // Liste paginée des agents.
            agents,
            // Liste des superviseurs.
            supervisors,
            // Liste des secteurs.
            sectors,
            // Liste des nationalités.
            nationalities,
            // Filtre actuellement sélectionné.
            alert,
        })
    }

    /**
    * Affiche les détails complets d'un agent
    */
    async details({ view, auth, params }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!

        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

 
        // Recherche l'agent correspondant à l'ID fourni dans l'URL.
        // Exemple : /agent/15/details
        // params.id = 15
        const agent = await Agent.query()
            // Recherche l'agent dont l'ID correspond à params.id.
            .where('id', params.id)
            // Charge le superviseur hiérarchique de l'agent.
            .preload('supervisor')
            // Charge le secteur de l'agent.
            .preload('sector', (sectorQuery) => {
                // Charge le territoire du secteur.
                sectorQuery.preload('territorie', (territoryQuery) => {
                    // Charge la province du territoire.
                    territoryQuery.preload('province')
                })
            })
            // Charge la nationalité de l'agent.
            .preload('nationality')
            // Charge l'utilisateur qui a créé l'agent.
            // Relation : Agent → creator → User
            .preload('creator', (creatorQuery) => {
                creatorQuery.preload('profil')
            })
            // Charge l'utilisateur qui a effectué la dernière modification de l'agent.
            // Relation : Agent → updater → User
            .preload('updater', (updaterQuery) => {
                updaterQuery.preload('profil')
            })
            // Exécute la requête. 
            // Si aucun agent n'est trouvé, AdonisJS retourne automatiquement une erreur 404.
            .firstOrFail()

        // Affiche la page de détails et transmet l'agent à la vue.
        return view.render('pages/agent/view_details', {
            // Utilisateur connecté.
            user,
            // Agent dont on affiche les détails.
            agent
        })
    }

    // Méthode qui traite le formulaire d'ajout d'un agent.
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté qui crée l'agent.
        const user = auth.user!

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
            //
            // La fonction normalizePhoneNumber() supprime les espaces
            // et ajoute automatiquement le préfixe +243 si nécessaire
            data.phone_number = normalizePhoneNumber(data.phone_number)
        
        }

        // Validation des données du formulaire.
        const payload = await request.validateUsing(agentValidator, {data})

        /**
         * Prépare le nom de la photo avant son déplacement dans le dossier public.
        */

        // Récupération de la photo
        const photo = payload.photo
        let photoFileName: string | null = null

        // 3 Enregistrement de la photo
        if (photo) 
        {
            // Dossier où seront enregistrées les photos des agents
            const uploadPath = app.makePath('public/uploads/agents')
            // Déplacement de la photo vers le dossier
            await photo.move(uploadPath)
            // Nom du fichier enregistré
            photoFileName = photo.fileName ?? null
        }

        // Enregistrement de l'agent dans la base de données
        const agent = await Agent.create({
            // Identité
            lastName: payload.last_name,
            middleName: payload.middle_name,
            firstName: payload.first_name,

            // État civil
            placeOfBirth: payload.place_of_birth,
            dateOfBirth: payload.date_of_birth,
            gender: payload.gender,
            maritalStatus: payload.marital_status,

            // Coordonnées
            phoneNumber: payload.phone_number || null,
            email: payload.email || null,
            address: payload.address,

            // Photo
            photo: photoFileName,

            // Relations
            supervisorId: payload.supervisor_id ?? null,
            sectorId: payload.sector_id,
            nationalityId: payload.nationality_id,

            // Audit
            // L'utilisateur connecté est automatiquement enregistré
            // comme celui qui a créé l'agent.
            createdBy: user.id,

            // Enregistre la date exacte de création de l'agent.
            createdAt: DateTime.now(),

            // updatedBy n'est pas renseigné lors de la création.
            // Il restera donc NULL.
        })

        // Enregistrer l'activité
        await ActivityLogService.log({
            userId: auth.user!.id,
            actorName: auth.user!.username,
            action: 'CREATE',
            subjectType: 'Agent',
            subjectId: agent.id,
            description: `A créé un nouvel agent : ${agent.firstName} ${agent.lastName}`,
        })

        // Envoie une notification à tous les utilisateurs.
        await ActivityNotificationService.sendToUsersWithPermission('agents.view', {
            title: 'Nouvel agent enregistré',
            message: `L'agent ${agent.firstName} ${agent.lastName} a été enregistré avec succès.`,
            type: 'success',
            link: null,
        })

        // Informe l'utilisateur de la réussite de l'opération.
        session.flash('success', "L'agent a été ajouté avec succès.")

        // Retourne vers la liste des agents.
        return response.redirect().toRoute('show.agent')
    }
    
    // Méthode qui traite le formulaire de modification d'un agent.
    async update({ request, response, params, session, auth }: HttpContext)
    {
        // Stocke le chemin de la nouvelle photo pour pouvoir la supprimer en cas d'échec.
        let newPhotoPath: string | null = null

        // Regroupe les opérations de modification afin de gérer les erreurs proprement.
        try 
        {
            // Récupère l'utilisateur connecté qui effectue la modification.
            const user = auth.user!

            // Recherche l'agent à modifier.
            const agent = await Agent.findOrFail(params.id)

            // Récupère toutes les données envoyées par le formulaire.
            const data = request.all()

            // Vérifie qu'un numéro de téléphone a bien été envoyé.
            if (data.phone_number) 
            {
                // Convertit le numéro dans le format standard utilisé par l'application.
                data.phone_number = normalizePhoneNumber(data.phone_number)
            }

            // Valide les nouvelles données et ignore l'agent courant pour les règles d'unicité.
            const payload = await request.validateUsing(updateAgentValidator, {
                // Transmet l'identifiant de l'agent au validateur.
                meta: {
                    // Convertit l'identifiant URL en nombre pour la requête d'exclusion.
                    agentId: Number(agent.id),
                }, data
            })

            // Conserve le nom de l'ancienne photo avant toute modification.
            const oldPhotoFileName = agent.photo

            // Utilise l'ancienne photo par défaut si aucune nouvelle photo n'est envoyée.
            let photoFileName = oldPhotoFileName

            // Vérifie si l'utilisateur a sélectionné une nouvelle photo.
            if (payload.photo) 
            {
                // Construit le chemin du dossier de destination des photos.
                const uploadPath = app.makePath('public/uploads/agents')

                // Génère un nom unique en conservant l'extension du fichier envoyé.
                const photoName = `${cuid()}-${payload.photo.clientName}`

                // Déplace la nouvelle photo vers le dossier public avec ce nom unique.
                await payload.photo.move(uploadPath, { name: photoName })

                // Récupère le nom réellement enregistré ou conserve l'ancien nom en secours.
                photoFileName = payload.photo.fileName ?? oldPhotoFileName

                // Mémorise le chemin de la nouvelle photo pour un éventuel nettoyage.
                newPhotoPath = photoFileName ? app.makePath(`public/uploads/agents/${photoFileName}`) : null
            }

            // Met à jour le nom de famille avec la valeur validée.
            agent.lastName = payload.last_name

            // Met à jour le post-nom avec la valeur validée.
            agent.middleName = payload.middle_name

            // Met à jour le prénom avec la valeur validée.
            agent.firstName = payload.first_name

            // Met à jour le lieu de naissance avec la valeur validée.
            agent.placeOfBirth = payload.place_of_birth

            // Met à jour la date de naissance avec la valeur validée.
            agent.dateOfBirth = payload.date_of_birth

            // Met à jour le sexe avec la valeur validée.
            agent.gender = payload.gender

            // Met à jour l'état civil avec la valeur validée.
            agent.maritalStatus = payload.marital_status

            // Met à jour le numéro de téléphone normalisé.
            agent.phoneNumber = payload.phone_number || null

            // Met à jour l'e-mail ou affecte null si le champ est vide.
            agent.email = payload.email ?? null

            // Met à jour l'adresse de résidence.
            agent.address = payload.address

            // Associe la nouvelle photo ou conserve l'ancienne photo.
            agent.photo = photoFileName

            // Met à jour le superviseur ou retire l'affectation si aucune valeur n'est fournie.
            agent.supervisorId = payload.supervisor_id ?? null

            // Met à jour le secteur de rattachement.
            agent.sectorId = payload.sector_id

            // Met à jour la nationalité de l'agent.
            agent.nationalityId = payload.nationality_id

            // Enregistre l'identifiant de l'utilisateur ayant effectué la modification.
            agent.updatedBy = user.id

            // Enregistre la date exacte de la dernière modification.
            agent.updatedAt = DateTime.now()

            // Enregistre les modifications avant de supprimer l'ancienne photo.
            await agent.save()

            // Enregistre l'activité de modification de l'agent.
            await ActivityLogService.log({
                userId: user.id,
                actorName: user.username,
                action: 'UPDATE',
                subjectType: 'Agent',
                subjectId: agent.id,
                description: `A modifié le profil administratif de ${agent.firstName} ${agent.lastName}`,
            })

            // Envoie une notification à tous les utilisateurs.
            await ActivityNotificationService.sendToUsersWithPermission('agents.view', {
                title: 'Agent modifié',
                message: `Le profil administratif de ${agent.firstName} ${agent.lastName} a été modifié.`,
                type: 'info',
                link: null,
            })

            // Vérifie qu'une nouvelle photo remplace réellement une ancienne photo.
            if (payload.photo && oldPhotoFileName && oldPhotoFileName !== photoFileName) 
            {
                // Supprime l'ancien fichier après la sauvegarde réussie en base de données.
                await unlink(app.makePath(`public/uploads/agents/${oldPhotoFileName}`)).catch(() => undefined)
            }

            // Indique que la nouvelle photo ne doit plus être supprimée par le bloc catch.
            newPhotoPath = null

            // Prépare le message de confirmation pour l'utilisateur.
            session.flash('success', "L'agent a été modifié avec succès.")

            // Redirige vers la liste des agents après une modification réussie.
            return response.redirect().toRoute('show.agent')
        } 
        catch 
        {
            // Vérifie si une nouvelle photo a déjà été déplacée avant l'erreur.
            if (newPhotoPath) 
            {
                // Supprime la nouvelle photo afin d'éviter un fichier inutilisé.
                await unlink(newPhotoPath).catch(() => undefined)
            }

            // Prépare le message d'erreur pour l'utilisateur.
            session.flash('error', "Impossible de modifier l'agent.")

            // Retourne au formulaire précédent pour permettre une nouvelle tentative.
            return response.redirect().back()
        }
    }
    
    // Méthode qui traite la suppression d'un agent.
    async destroy({ params, response, session, auth }: HttpContext) 
    {
        try 
        {
            // Recherche l'agent correspondant à l'identifiant fourni dans l'URL.
            const agent = await Agent.findOrFail(params.id)

            // Conserve le nom de la photo avant de supprimer l'enregistrement.
            const photoFileName = agent.photo

            // Enregistre l'activité dans le journal des activités.
            await ActivityLogService.log({
                userId: auth.user!.id,
                actorName: auth.user!.username,
                action: 'DELETE',
                subjectType: 'Agent',
                subjectId: agent.id,
                description: 'A supprimé un agent',
            })

            // Supprime l'agent de la base de données.
            await agent.delete()

            // Envoie une notification à tous les utilisateurs.
            await ActivityNotificationService.sendToUsersWithPermission('agents.view', {
                title: 'Agent supprimé',
                message: `L'agent ${agent.firstName} ${agent.lastName} a été supprimé.`,
                type: 'warning',
                link: null,
            })

            // Supprime la photo uniquement après la suppression réussie de l'agent.
            if (photoFileName) 
            {
                await unlink(app.makePath(`public/uploads/agents/${photoFileName}`)).catch(() => undefined)
            }

            // Informe l'utilisateur de la réussite de la suppression.
            session.flash('success', "L'agent a été supprimé avec succès.")

            // Retourne vers la liste des agents.
            return response.redirect().toRoute('show.agent')
        } 
        catch 
        {
            // Informe l'utilisateur qu'une erreur est survenue pendant la suppression.
            session.flash('error', "Impossible de supprimer l'agent.")

            // Retourne vers la page précédente.
            return response.redirect().back()
        }
    }
}