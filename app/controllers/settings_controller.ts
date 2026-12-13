import AppSetting from '#models/app_setting'
import { updateAppSettingValidator } from '#validators/app_setting'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { mkdir, unlink } from 'node:fs/promises'
import string from '@adonisjs/core/helpers/string'
import Role from '#models/role'
import Permission from '#models/permission'
import User from '#models/user'
import { DateTime } from 'luxon'
import db from '@adonisjs/lucid/services/db'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'
import NotificationPreference from '#models/notification_preference'
import NotificationDeliveryLog from '#models/notification_delivery_log'
import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'
import UserPreference from '#models/user_preference'
import { userPreferenceValidator } from '#validators/user_preference'


export default class SettingsController 
{
    // =====================================================
    // AFFICHER LA PAGE DES PARAMÈTRES
    // =====================================================
    async settings({ view, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge la relation profil de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        return view.render('pages/dashboard/settings')

    }

    // =====================================================
    // AFFICHER LES INFORMATIONS GÉNÉRALES
    // =====================================================
    async general({ view, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // 1. Rechercher la configuration existante
        let settings = await AppSetting.first()

        // 2. Vérifier si une configuration existe déjà
        if (!settings) {

            // 3. Créer la configuration initiale
            settings = await AppSetting.create({
                appName: 'SIGRI v2.0',
                fullName: 'Système Intrégé de Gestion des Renseignements Individuels',
                acronym: 'SIGRI',
            })
        }

        // 4. Afficher la page des informations générales
        return view.render('pages/dashboard/settings/general', {
            settings,
        })
    }

    // =====================================================
    // MODIFIER LES INFORMATIONS GÉNÉRALES
    // =====================================================
    async update({ request, response, auth, session }: HttpContext) 
    {

        // 1. Valider les données reçues du formulaire
        const payload = await request.validateUsing(updateAppSettingValidator)

        // 2. Séparer le logo des autres informations
        const {logo, removeLogo, ...data} = payload

        // Vérifier si l'utilisateur demande la suppression du logo
        const shouldRemoveLogo = removeLogo === '1' && !logo

        // 3. Récupérer la configuration existante
        const settings = await AppSetting.firstOrFail()

        // 4. Conserver le chemin de l'ancien logo
        const oldLogo = settings.logo

        // 5. Mettre à jour les informations
        settings.merge({
            ...data,
            description : data.description || null,
            institutionName : data.institutionName || null,
            institutionAddress : data.institutionAddress || null,
            institutionEmail : data.institutionEmail || null,
            institutionPhone : data.institutionPhone || null,
            website : data.website || null,

            // Enregistre l'identifiant de l'utilisateur ayant effectué la modification.
            updatedBy: auth.user?.id ?? null,
        })

        // 6. Vérifier si un nouveau logo a été sélectionné
        if (logo) 
        {
            // Créer le dossier de destination s'il n'existe pas
            const uploadDirectory = app.makePath('public/uploads/settings')
            
            await mkdir(uploadDirectory, { recursive: true })

            // Générer un nom unique pour le logo
            const fileName = `${string.uuid()}.${logo.extname}`

            // Déplacer le fichier vers le dossier public
            await logo.move(uploadDirectory, {
                name: fileName,
                overwrite: false,
            })

            // Enregistrer le chemin relatif dans PostgreSQL
            settings.logo = `uploads/settings/${fileName}`
            
        }

        else if (shouldRemoveLogo) 
        {
            // L'utilisateur souhaite supprimer le logo actuel
            settings.logo = null
        }

        // 7. Enregistrer les modifications dans PostgreSQL
        await settings.save()

        // 8. Supprimer l'ancien logo après la sauvegarde réussie
        if ((logo || shouldRemoveLogo) && oldLogo && oldLogo.startsWith('uploads/settings/')) 
        {
            const oldLogoPath = app.makePath('public', oldLogo)

            try 
            {
                await unlink(oldLogoPath)
            } 
            catch (error) 
            {
                // Le fichier peut déjà avoir été supprimé.
                // On conserve les données enregistrées en base.
                session.flash('error', 'Impossible de supprimer l’ancien logo :')
            }
        }

        // 9. Afficher un message de confirmation
        session.flash('success', 'Les informations générales ont été mises à jour avec succès.')


        // 10. Retourner vers la page des informations générales
        return response.redirect().toRoute('settings.general')

    }

    // =====================================================
    // AFFICHER LES RÔLES ET LEURS PERMISSIONS
    // =====================================================
    async roles({ view, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge la relation profil de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupérer tous les rôles avec leurs permissions.
        const roles = await Role.query().preload('permissions').orderBy('name', 'asc')

        // Récupérer toutes les permissions disponibles.
        const permissions = await Permission.query().orderBy('name', 'asc')

        // Afficher la page de gestion des rôles.
        return view.render('pages/dashboard/settings/roles', {
            roles,
            permissions,
        })
    }

    
    // =====================================================
    // MODIFIER LES PERMISSIONS D'UN RÔLE
    // =====================================================
    async updateRolePermissions({ request, response, session, auth }: HttpContext) 
    {
        // 1. Vérifier l'utilisateur connecté.
        const currentUser = auth.user

        if (!currentUser) 
        {
            session.flash('error', 'Vous devez être connecté pour effectuer cette action.')
            return response.redirect().back()
        }

        // 2. Récupérer l'identifiant du rôle.
        const roleId = Number(request.input('role_id'))

        if (!Number.isInteger(roleId) || roleId <= 0) 
        {
            session.flash('error', 'Le rôle sélectionné est invalide.')
            return response.redirect().back()
        }

        // 3. Récupérer les permissions sélectionnées.
        const rawPermissionIds = request.input('permissions', [])

        if (!Array.isArray(rawPermissionIds)) 
        {
            session.flash('error', 'Les permissions sélectionnées sont invalides.')
            return response.redirect().back()
        }

        // 4. Convertir les identifiants en nombres.
        const permissionIds = rawPermissionIds.map(Number)

        // 5. Vérifier la validité des identifiants.
        if (permissionIds.some((id) => !Number.isInteger(id) || id <= 0)) 
        {
            session.flash('error', 'Certains identifiants de permissions sont invalides.')
            return response.redirect().back()
        }

        // 6. Empêcher les identifiants en double.
        if (new Set(permissionIds).size !== permissionIds.length) 
        {
            session.flash('error', 'Certaines permissions ont été sélectionnées plusieurs fois.')
            return response.redirect().back()
        }

        // 7. Rechercher le rôle.
        const role = await Role.findOrFail(roleId)

        // 8. Protéger le rôle Super Administrateur.
        if (role.name === 'Super Administrateur') 
        {
            session.flash('error', 'Les permissions du Super Administrateur ne peuvent pas être modifiées.')
            return response.redirect().back()
        }

        // 9. Empêcher la modification des permissions
        // du rôle actuellement attribué à l'utilisateur connecté.
        if (Number(currentUser.roleId) === Number(role.id)) 
        {
            session.flash('error', 'Vous ne pouvez pas modifier les permissions de votre propre rôle.')
            return response.redirect().back()
        }

        // 10. Vérifier que les permissions sélectionnées existent.
        const existingPermissions = permissionIds.length ? await Permission.query().whereIn('id', permissionIds) : []

        if (existingPermissions.length !== permissionIds.length) 
        {
            session.flash('error', 'Certaines permissions sélectionnées sont introuvables.')
            return response.redirect().back()
        }

        // 11. Vérifier que l'utilisateur connecté possède
        // toutes les permissions qu'il souhaite attribuer.
        for (const permission of existingPermissions) 
        {
            const canAssignPermission = await currentUser.hasPermission(permission.name)

            if (!canAssignPermission) 
            {
                session.flash('error', 'Vous ne pouvez pas attribuer des permissions que vous ne possédez pas.')
                return response.redirect().back()
            }
        }

        // 12. Synchroniser les permissions du rôle.
        await role.related('permissions').sync(permissionIds)

        // 13. Notifier uniquement les utilisateurs actifs
        // possédant la permission settings.edit.
        await ActivityNotificationService.sendToUsersWithPermission('roles.view', {
            title: 'Permissions du rôle modifiées',
            message: `Les permissions du rôle "${role.name}" ont été mises à jour.`,
            type: 'info',
            link: null,
        })


        // 14. Confirmer la modification.
        session.flash('success', 'Les permissions du rôle ont été mises à jour avec succès.')

        return response.redirect().toRoute('settings.roles')
    }

    // =====================================================
    // CRÉER UN NOUVEAU RÔLE
    // =====================================================
    async storeRole({ request, response, session }: HttpContext) 
    {
        // Récupérer les informations du formulaire.
        const name = request.input('name')?.trim()
        const description = request.input('description')?.trim() || null

        // Vérifier le nom du rôle.
        if (!name || name.length > 50) 
        {
            session.flash('error', 'Le nom du rôle est obligatoire et ne doit pas dépasser 50 caractères.')
            return response.redirect().back()
        }

        // Vérifier la longueur de la description.
        if (description && description.length > 255) 
        {
            session.flash('error', 'La description ne doit pas dépasser 255 caractères.')
            return response.redirect().back()
        }

        // Vérifier si le rôle existe déjà.
        const existingRole = await Role.findBy('name', name)

        if (existingRole) 
        {
            session.flash('error', 'Ce rôle existe déjà.')
            return response.redirect().back()
        }

        // Enregistrer le nouveau rôle.
        const role = await Role.create({
            name,
            description,
        })

        // Notifier les utilisateurs autorisés à gérer les paramètres.
        await ActivityNotificationService.sendToUsersWithPermission('roles.view', {
            title: 'Nouveau rôle créé',
            message: `Un nouveau rôle "${role.name}" a été créé.`,
            type: 'success',
            link: null,
        })

        // Message de confirmation.
        session.flash('success', 'Le nouveau rôle a été créé avec succès.')

        // Retourner à la page des rôles.
        return response.redirect().toRoute('settings.roles')
    }

    // =====================================================
    // MODIFIER UN RÔLE EXISTANT
    // =====================================================
    async updateRole({ request, response, session, params }: HttpContext) 
    {
        // 1. Récupérer l'identifiant du rôle.
        const roleId = Number(params.id)

        if (!Number.isInteger(roleId) || roleId <= 0) 
        {
            session.flash('error', 'Identifiant du rôle invalide.')
            return response.redirect().back()
        }

        // 2. Rechercher le rôle dans la base de données.
        const role = await Role.findOrFail(roleId)

        // 3. Conserver l'ancien nom du rôle avant modification.
        const oldRoleName = role.name

        // 4. Protéger le rôle Super Administrateur.
        if (role.name === 'Super Administrateur') 
        {
            session.flash('error', 'Le rôle Super Administrateur ne peut pas être modifié.')
            return response.redirect().back()
        }

        // 5. Récupérer les nouvelles informations.
        const name = request.input('name')?.trim()
        const description = request.input('description')?.trim() || null

        // 6. Vérifier le nom.
        if (!name || name.length > 50) 
        {
            session.flash('error', 'Le nom du rôle est obligatoire et ne doit pas dépasser 50 caractères.')
            return response.redirect().back()
        }

        // 7. Vérifier la description.
        if (description && description.length > 255) 
        {
            session.flash('error', 'La description ne doit pas dépasser 255 caractères.')
            return response.redirect().back()
        }

        // 8. Empêcher de créer un doublon.
        const existingRole = await Role.findBy('name', name)

        if (existingRole && existingRole.id !== role.id) 
        {
            session.flash('error', 'Un autre rôle possède déjà ce nom.')
            return response.redirect().back()
        }

         // 9. Mettre à jour le rôle.
        role.name = name
        role.description = description

        await role.save()

        // 10. Notifier les utilisateurs autorisés à gérer les paramètres.
        await ActivityNotificationService.sendToUsersWithPermission('roles.view', {
            title: 'Rôle modifié',
            message: `Le rôle "${oldRoleName}" a été modifié${oldRoleName !== role.name ? ` et porte désormais le nom "${role.name}"` : ''}.`,
            type: 'info',
            link: null,
        })

        // 11. Confirmer la modification.
        session.flash('success', 'Le rôle a été modifié avec succès.')

        return response.redirect().toRoute('settings.roles')
    }

    // =====================================================
    // SUPPRIMER UN RÔLE
    // =====================================================
    async deleteRole({ params, response, session }: HttpContext) 
    {
        // 1. Récupérer et vérifier l'identifiant du rôle.
        const roleId = Number(params.id)

        if (!Number.isInteger(roleId) || roleId <= 0) 
        {
            session.flash('error', 'Identifiant du rôle invalide.')
            return response.redirect().back()
        }

        // 2. Rechercher le rôle dans la base de données.
        const role = await Role.findOrFail(roleId)

        // 3. Protéger le rôle Super Administrateur.
        if (role.name === 'Super Administrateur') 
        {
            session.flash('error', 'Le rôle Super Administrateur ne peut pas être supprimé.')
            return response.redirect().back()
        }

        // 4. Vérifier si le rôle est attribué à des utilisateurs.
        const usersCount = await role.related('users').query().count('* as total')

        if (Number(usersCount[0].$extras.total) > 0) 
        {
            session.flash('error', 'Impossible de supprimer ce rôle : il est encore attribué à un ou plusieurs utilisateurs.')

            return response.redirect().back()
        }

        // 5. Conserver le nom avant la suppression.
        const deletedRoleName = role.name

        // 6. Supprimer les permissions associées au rôle.
        await role.related('permissions').detach()

        // 7. Supprimer le rôle.
        await role.delete()

        // 8. Notifier les utilisateurs autorisés à gérer les paramètres.
        await ActivityNotificationService.sendToUsersWithPermission('roles.view', {
            title: 'Rôle supprimé',
            message: `Le rôle "${deletedRoleName}" a été supprimé.`,
            type: 'warning',
            link: null,
        })

        // 9. Confirmer la suppression.
        session.flash('success', 'Le rôle a été supprimé avec succès.')

        return response.redirect().toRoute('settings.roles')
    }

    // =====================================================
    // AFFICHER LA LISTE DES UTILISATEURS
    // =====================================================
    async users({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!

        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // =====================================================
        // STATISTIQUES DES UTILISATEURS
        // =====================================================

        // Nombre total de comptes non supprimés.
        const totalUsersCount  = await User.query().whereNull('deleted_at').count('* as total')
        
        // Récupérer uniquement la valeur numérique
        // Transforme le résultat PostgreSQL en nombre JavaScript
        const totalUsers = Number(totalUsersCount[0].$extras.total)

        // Nombre de comptes actifs non supprimés.
        const activeUsersCount = await User.query().whereNull('deleted_at').where('is_active', true).count('* as total')
        // Conversion en nombre
        const totalActiveUsers = Number(activeUsersCount[0].$extras.total)

        // Nombre de comptes inactifs non supprimés.
        const inactiveUsersCount = await User.query().whereNull('deleted_at').where('is_active', false).count('* as total')
        // Conversion en nombre
        const totalInactiveUsers = Number(inactiveUsersCount[0].$extras.total)

        /// Nombre de comptes vérifiés non supprimés.
        const verifiedUsersCount = await User.query().whereNull('deleted_at').where('is_verified', true).count('* as total')
        // Conversion en nombre
        const totalVerifiedUsers = Number(verifiedUsersCount[0].$extras.total)

        // Récupère le numéro de la page actuelle..
        const page = request.input('page', 1)
        // Définit le nombre d'utilisateurs par page selon les préférences.
        const limit = await user.getItemsPerPage()

        // Récupère le texte saisi dans le champ de recherche.
        const search = request.input('search', '').trim()

        // Récupérer les utilisateurs avec leurs relations.
        const usersQuery = User.query().whereNull('deleted_at').preload('role').preload('profil').orderBy('username', 'asc')

        // Récupérer les rôles disponibles.
        const roles = await Role.query().whereNot('name', 'Super Administrateur').orderBy('name', 'asc')

        // Appliquer la recherche uniquement si un mot est saisi.
        if (search) 
        {
            usersQuery.where((builder) => {
                builder
                    .whereILike('username', `%${search}%`)
                    .orWhereILike('email', `%${search}%`)
                    .orWhereILike('phone_number', `%${search}%`)

                    // Rechercher également dans le nom du rôle.
                    .orWhereHas('role', (roleQuery) => {
                        roleQuery.whereILike('name', `%${search}%`)
                    })
            })
        }

        const users = await usersQuery.paginate(page, limit)

        return view.render('pages/dashboard/settings/users', {
            users,
            search,
            totalUsers,
            totalActiveUsers,
            totalInactiveUsers,
            totalVerifiedUsers,
            roles,
        })
    }

    // =====================================================
    // ATTRIBUER OU MODIFIER LE RÔLE D'UN UTILISATEUR
    // =====================================================
    async updateUserRole({ params, request, response, session, auth }: HttpContext) 
    {

        // 1. Récupérer l'utilisateur actuellement connecté.
        const currentUser = auth.user

        if (!currentUser) 
        {
            session.flash('error', 'Vous devez être connecté pour effectuer cette action.')
            return response.redirect().back()
        }

        // 2. Récupérer et vérifier l'identifiant de l'utilisateur ciblé.
        const userId = Number(params.id)

        if (!Number.isInteger(userId) || userId <= 0) 
        {
            session.flash('error', "Identifiant de l'utilisateur invalide.")
            return response.redirect().back()
        }

        // 3. Rechercher l'utilisateur ciblé.
        const user = await User.findOrFail(userId)

        // Empêcher la modification du rôle d'un compte supprimé.
        if (user.deletedAt) {
            session.flash('error', 'Impossible de modifier le rôle d’un compte déjà supprimé.')
            return response.redirect().back()
        }

        // 4. Empêcher un utilisateur de modifier son propre rôle.
        if (Number(currentUser.id) === Number(user.id)) {
            session.flash('error', 'Vous ne pouvez pas modifier votre propre rôle.')
            return response.redirect().back()
        }

        // 5. Récupérer son rôle actuel.
        const currentRole = await Role.find(user.roleId)

        // Conserver le nom de l'ancien rôle pour l'historique.
        const oldRoleName = currentRole?.name ?? 'Rôle inconnu'

        // 6. Protéger le compte Super Administrateur.
        if (currentRole?.name === 'Super Administrateur') 
        {
            session.flash('error', 'Le rôle du compte Super Administrateur ne peut pas être modifié.')
            return response.redirect().back()
        }

        // 7. Récupérer le nouvel identifiant du rôle.
        const roleId = Number(request.input('role_id'))

        if (!Number.isInteger(roleId) || roleId <= 0) 
        {
            session.flash('error', 'Veuillez sélectionner un rôle valide.')
            return response.redirect().back()
        }

        // 8. Vérifier que le rôle sélectionné existe.
        const newRole = await Role.find(roleId)

        if (!newRole) 
        {
            session.flash('error', 'Le rôle sélectionné est introuvable.')
            return response.redirect().back()
        }

        // Vérifier si le nouvel identifiant est différent de l'ancien.
        if (Number(user.roleId) === Number(newRole.id)) 
        {
            session.flash('info', "Cet utilisateur possède déjà ce rôle.")
            return response.redirect().back()
        }

        // 9. Interdire l'attribution du rôle Super Administrateur.
        if (newRole.name === 'Super Administrateur') 
        {
            session.flash('error', 'Le rôle Super Administrateur ne peut pas être attribué depuis cette interface.')
            return response.redirect().back()
        }

        // 10. Charger les permissions du rôle sélectionné.
        await newRole.load('permissions')

        // 11. Vérifier que l'utilisateur connecté possède
        // toutes les permissions du rôle qu'il veut attribuer.
        for (const permission of newRole.permissions) 
        {
            const canAssignPermission = await currentUser.hasPermission(permission.name)

            if (!canAssignPermission) 
            {
                session.flash('error', 'Vous ne pouvez pas attribuer un rôle contenant des permissions que vous ne possédez pas.')
                return response.redirect().back()
            }
        }

        // 12. Mettre à jour le rôle de l'utilisateur.
        user.roleId = newRole.id

        await user.save()

        // Enregistrer le changement de rôle dans l'historique.
        await ActivityLogService.log({

            userId: Number(currentUser.id),
            actorName: currentUser.username,
            action: 'USER_ROLE_UPDATED',
            subjectType: 'User',
            subjectId: Number(user.id),
            description: `Le rôle de l'utilisateur "${user.username}" a été modifié de "${oldRoleName}" à "${newRole.name}".`,

        })

        // =====================================================
        // NOTIFICATIONS LORS DU CHANGEMENT DE RÔLE
        // =====================================================

        // 1. Préparer les informations de la notification.
        const notificationData = {
            title: 'Modification de votre rôle',
            message: `Votre rôle a été modifié de "${oldRoleName}" à "${newRole.name}".`,
            type: 'info',
            link: null,
        }

        // 2. Vérifier si l'utilisateur concerné possède déjà
        // la permission de consulter les comptes utilisateurs.
        const userCanViewUsers = await user.hasPermission('users.view')

        // 3. Notifier personnellement l'utilisateur concerné
        // s'il possède un compte actif et ne reçoit pas déjà
        // la notification grâce à sa permission.
        if (user.isActive && !userCanViewUsers) {
            await ActivityNotificationService.send(user.id, notificationData)
        }

        // 4. Notifier les utilisateurs autorisés à consulter
        // les comptes utilisateurs.
        await ActivityNotificationService.sendToUsersWithPermission('users.view', {
            title: 'Rôle utilisateur modifié',
            message: `Le rôle de l'utilisateur "${user.username}" a été modifié de "${oldRoleName}" à "${newRole.name}".`,
            type: 'info',
            link: null,
        })

        // 13. Confirmer la modification.
        session.flash('success', "Le rôle de l'utilisateur a été modifié avec succès.")

        return response.redirect().toRoute('settings.users')
    }

    // =====================================================
    // ACTIVER OU DÉSACTIVER UN COMPTE UTILISATEUR
    // =====================================================
    async toggleUserStatus({ params, response, session, auth }: HttpContext) 
    {
        // Récupérer l'utilisateur actuellement connecté.
        const currentUser = auth.user

        if (!currentUser) 
        {
            session.flash('error', 'Vous devez être connecté pour effectuer cette action.')
            return response.redirect().back()
        }

        // 1. Récupérer et vérifier l'identifiant de l'utilisateur.
        const userId = Number(params.id)

        if (!Number.isInteger(userId) || userId <= 0) 
        {
            session.flash('error', 'Identifiant de l\'utilisateur invalide.')
            return response.redirect().back()
        }

        // 2. Rechercher l'utilisateur.
        const user = await User.findOrFail(userId)

        // Empêcher un administrateur de modifier son propre statut.
        if (Number(currentUser.id) === Number(user.id)) 
        {
            session.flash('error', 'Vous ne pouvez pas activer ou désactiver votre propre compte.')
            return response.redirect().back()
        }

        // Empêcher la modification du statut d'un compte supprimé.
        if (user.deletedAt) 
        {
            session.flash('error', 'Impossible de modifier le statut d’un compte déjà supprimé.')
            return response.redirect().back()
        }

        // 3. Récupérer son rôle.
        const role = await Role.find(user.roleId)

        // 4. Protéger le compte Super Administrateur.
        if (role?.name === 'Super Administrateur') 
        {
            session.flash('error', 'Le compte Super Administrateur ne peut pas être désactivé.')
            return response.redirect().back()
        }

        // 5. Inverser le statut du compte.
        user.isActive = !user.isActive

        await user.save()

        // Enregistrer le changement de statut dans l'historique.
        await ActivityLogService.log({
            
            userId: Number(currentUser.id),
            actorName: currentUser.username,
            action: user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
            subjectType: 'User',
            subjectId: Number(user.id),
            description: user.isActive ? `Le compte utilisateur "${user.username}" a été activé.` 
            : `Le compte utilisateur "${user.username}" a été désactivé.`,
        })

        // =====================================================
        // NOTIFICATIONS LORS DU CHANGEMENT DE STATUT
        // =====================================================

        // 1. Préparer le message destiné à l'utilisateur concerné.
        const notificationData = {
            title: user.isActive ? 'Compte activé' : 'Compte désactivé',
            message: user.isActive
                ? 'Votre compte utilisateur a été activé. Vous pouvez désormais accéder à la plateforme.'
                : 'Votre compte utilisateur a été désactivé. Vous ne pouvez plus accéder à la plateforme.',
            type: user.isActive ? 'success' : 'warning',
            link: null,
        }

        // 2. Informer personnellement l'utilisateur si son compte vient
        // d'être activé. Un compte désactivé ne doit pas recevoir de notification.
        if (user.isActive) 
        {
            await ActivityNotificationService.send(user.id, notificationData)
        }

        // 3. Informer les utilisateurs autorisés à consulter les comptes.
        await ActivityNotificationService.sendToUsersWithPermission('users.view', {
            title: user.isActive ? 'Compte utilisateur activé' : 'Compte utilisateur désactivé',
            message: user.isActive
            ? `Le compte de "${user.username}" a été activé par ${currentUser.username}.`
            : `Le compte de "${user.username}" a été désactivé par ${currentUser.username}.`,
            type: user.isActive ? 'success' : 'warning',
            link: null,
        })

        // 6. Afficher le message correspondant.
        if (user.isActive) 
        {
            session.flash('success', 'Le compte utilisateur a été activé avec succès.')
        } 
        else 
        {
            session.flash('success', 'Le compte utilisateur a été désactivé avec succès.')
        }

        return response.redirect().toRoute('settings.users')
    }

    // =====================================================
    // SUPPRIMER LOGIQUEMENT UN UTILISATEUR
    // =====================================================
    async deleteUser({ params, auth, response, session }: HttpContext) 
    {
        // Récupère et vérifie l'identifiant de l'utilisateur.
        const userId = Number(params.id)

        if (!Number.isInteger(userId) || userId <= 0) {
            session.flash('error', "Identifiant de l'utilisateur invalide.")
            return response.redirect().back()
        }

        // Récupère l'utilisateur actuellement connecté.
        const currentUser = auth.user!

        // Empêche l'administrateur de supprimer son propre compte.
        if (Number(currentUser.id) === Number(userId))
        {
            session.flash('error', 'Vous ne pouvez pas supprimer votre propre compte.')
            return response.redirect().back()
        }

        // Recherche l'utilisateur à supprimer.
        const user = await User.findOrFail(userId)

        // Récupère son rôle.
        const role = await Role.find(user.roleId)

        // Protège le compte Super Administrateur.
        if (role?.name === 'Super Administrateur') {
            session.flash('error', 'Le compte Super Administrateur ne peut pas être supprimé.')
            return response.redirect().back()
        }

        // Vérifie si le compte est déjà supprimé.
        if (user.deletedAt) {
            session.flash('error', 'Ce compte utilisateur est déjà supprimé.')
            return response.redirect().back()
        }

        // Enregistre la date de suppression.
        user.deletedAt = DateTime.now()

        // Désactive également le compte.
        user.isActive = false

        // Enregistre les modifications.
        await user.save()

        // Enregistre l'action dans l'historique.
        await ActivityLogService.log({

            userId: Number(currentUser.id),
            actorName: currentUser.username,
            action: 'USER_DELETED',
            subjectType: 'User',
            subjectId: Number(user.id),
            description: `Le compte utilisateur "${user.username}" a été supprimé logiquement.`,

        })

        // =====================================================
        // NOTIFICATIONS LORS DE LA SUPPRESSION D'UN UTILISATEUR
        // =====================================================

        // Informer les utilisateurs actifs autorisés à consulter
        // les comptes utilisateurs.
        await ActivityNotificationService.sendToUsersWithPermission('users.view', {
            title: 'Suppression d’un compte utilisateur',
            message: `Le compte utilisateur "${user.username}" a été supprimé logiquement par ${currentUser.username}.`,
            type: 'warning',
            link: null,
        })

        // Message de confirmation.
        session.flash('success', 'Le compte utilisateur a été supprimé avec succès.')

        return response.redirect().toRoute('settings.users')
    }

    // =====================================================
    // SUPPRIMER DÉFINITIVEMENT UN UTILISATEUR
    // =====================================================
    async permanentlyDeleteUser({ params, auth, response, session }: HttpContext) 
    {
        // Vérifie l'identifiant de l'utilisateur.
        const userId = Number(params.id)

        if (!Number.isInteger(userId) || userId <= 0) 
        {
            session.flash('error', "Identifiant de l'utilisateur invalide.")
            return response.redirect().back()
        }

        // Récupère l'utilisateur connecté.
        const currentUser = auth.user!

        // Vérifie le rôle de l'utilisateur connecté.
        const currentRole = await Role.find(currentUser.roleId)

        // Seul le Super Administrateur peut effectuer cette opération.
        if (currentRole?.name !== 'Super Administrateur') {
            session.flash('error', 'Vous n êtes pas autorisé à supprimer définitivement un utilisateur.')
            return response.redirect().back()
        }

        // Empêche la suppression de son propre compte.
        if (Number(currentUser.id) === userId) 
        {
            session.flash('error', 'Vous ne pouvez pas supprimer votre propre compte.')
            return response.redirect().back()
        }

        // Informations du compte qui sera supprimé.
        let deletedUsername = ''
        let deletedUserId = 0

        try 
        {
            // Exécute la suppression dans une transaction.
            await db.transaction(async (trx) => {

                // Recherche l'utilisateur dans la transaction.
                const user = await User.query({ client: trx }).where('id', userId).forUpdate().firstOrFail()

                // Conserve les informations avant la suppression définitive.
                deletedUsername = user.username
                deletedUserId = Number(user.id)

                // Récupère son rôle.
                const role = await Role.find(user.roleId)

                // Protège le compte Super Administrateur.
                if (role?.name === 'Super Administrateur') 
                {
                    throw new Error('Le compte Super Administrateur ne peut pas être supprimé.')
                }

                // Vérifie que le compte est déjà supprimé logiquement.
                if (!user.deletedAt) 
                {
                    throw new Error('Ce compte doit être supprimé logiquement avant sa suppression définitive.')
                }

                // Supprime définitivement le compte.
                // PostgreSQL appliquera les règles SET NULL et CASCADE.
                await user.useTransaction(trx).delete()

            })

            // Enregistre la suppression définitive dans l'historique.
            await ActivityLogService.log({

                userId: Number(currentUser.id),
                actorName: currentUser.username,
                action: 'USER_PERMANENTLY_DELETED',
                subjectType: 'User',
                subjectId: deletedUserId,
                description: `Le compte utilisateur "${deletedUsername}" a été supprimé définitivement.`,

            })

            // =====================================================
            // NOTIFICATIONS LORS DE LA SUPPRESSION DÉFINITIVE
            // =====================================================

            // Informer les utilisateurs actifs autorisés à consulter
            // les comptes utilisateurs.
            await ActivityNotificationService.sendToUsersWithPermission('users.view', {
                title: 'Suppression définitive d’un utilisateur',
                message: `Le compte utilisateur "${deletedUsername}" a été définitivement supprimé par ${currentUser.username}.`,
                type: 'warning',
                link: null,
            })

            // Message de confirmation.
            session.flash('success', 'Le compte utilisateur a été supprimé définitivement.')

            return response.redirect().toRoute('settings.users.deleted')

        } 
        catch (error) 
        {
            // En cas d'erreur, la transaction est annulée.
            session.flash('error', error instanceof Error ? error.message : 'Une erreur est survenue lors de la suppression définitive.')
            return response.redirect().back()
        }
    }

    // =====================================================
    // RESTAURER UN UTILISATEUR SUPPRIMÉ
    // =====================================================
    async restoreUser({ params, response, session, auth }: HttpContext) 
    {
        // Récupérer l'identifiant de l'utilisateur.
        const userId = Number(params.id)

        if (!Number.isInteger(userId) || userId <= 0) 
        {
            session.flash('error', "Identifiant de l'utilisateur invalide.")
            return response.redirect().back()
        }

        // Récupère l'utilisateur actuellement connecté.
        const currentUser = auth.user!

        // Rechercher le compte, même s'il est supprimé.
        const user = await User.findOrFail(userId)

        // Vérifier si le compte est réellement supprimé.
        if (!user.deletedAt) 
        {
            session.flash('error', "Ce compte utilisateur n'est pas supprimé.")
            return response.redirect().back()
        }

        // Restaurer le compte.
        user.deletedAt = null

        // Le compte reste désactivé par sécurité.
        user.isActive = false

        // Enregistrer les modifications.
        await user.save()

        // Enregistre la restauration dans l'historique.
        await ActivityLogService.log({

            userId: Number(currentUser.id),
            actorName: currentUser.username,
            action: 'USER_RESTORED',
            subjectType: 'User',
            subjectId: Number(user.id),
            description: `Le compte utilisateur "${user.username}" a été restauré.`,

        })

        // =====================================================
        // NOTIFICATIONS LORS DE LA RESTAURATION D'UN UTILISATEUR
        // =====================================================

        // Informer les utilisateurs actifs autorisés à consulter
        // les comptes utilisateurs.
        await ActivityNotificationService.sendToUsersWithPermission('users.view', {
            title: 'Restauration d’un compte utilisateur',
            message: `Le compte utilisateur "${user.username}" a été restauré par ${currentUser.username}. Le compte reste actuellement désactivé.`,
            type: 'info',
            link: null,
        })

        session.flash('success', 'Le compte utilisateur a été restauré avec succès. Vous pouvez maintenant le réactiver.')

        return response.redirect().toRoute('settings.users')
    }

    // =====================================================
    // AFFICHER LES UTILISATEURS SUPPRIMÉS
    // =====================================================
    async deletedUsers({ view, request, auth }: HttpContext) 
    {
        // Récupérer l'utilisateur connecté.
        const user = auth.user!

        // Charger les relations de l'utilisateur.
        await user.load('profil')
        await user.load('role')

        // Récupérer la page actuelle.
        const page = request.input('page', 1)

        // Nombre d'utilisateurs par page selon les préférences.
        const limit = await user.getItemsPerPage()

        // Récupérer le terme de recherche.
        const search = request.input('search', '').trim()

        // Construire la requête des utilisateurs supprimés.
        const usersQuery = User.query().whereNotNull('deleted_at').preload('role').preload('profil')
        .orderBy('deleted_at', 'desc')

        // Appliquer la recherche si nécessaire.
        if (search) 
        {
            usersQuery.where((builder) => {
                builder
                .whereILike('username', `%${search}%`)
                .orWhereILike('email', `%${search}%`)
                .orWhereILike('phone_number', `%${search}%`)
                .orWhereHas('role', (roleQuery) => {
                    roleQuery.whereILike('name', `%${search}%`)
                })
            })
        }

        // Récupérer les utilisateurs avec pagination.
        const users = await usersQuery.paginate(page, limit)

        // Afficher la page.
        return view.render('pages/dashboard/settings/deleted_users', {
            users,
            search,
        })
    }

    // =====================================================
    // PAGE DE CONFIGURATION DES NOTIFICATIONS
    // =====================================================
    async notifications({ view, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!

        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // Charge la relation "role" de l'utilisateur.
        await user.load('role')

        // Récupérer les paramètres globaux de l'application
        const appSettings = await AppSetting.first()

        // Récupérer les préférences de l'utilisateur connecté
        let preferences = await NotificationPreference.query().where('userId', auth.user!.id).first()

        // Créer les préférences par défaut si elles n'existent pas
        if (!preferences) {
            preferences = await NotificationPreference.create({
                userId: auth.user!.id,
                inAppEnabled: true,
                emailEnabled: false,
                smsEnabled: false,
            })
        }

        return view.render('pages/dashboard/settings/notifications', {
            appSettings,
            preferences
        })
    }

    // =====================================================
    // MODIFIER LA CONFIGURATION GLOBALE DES NOTIFICATIONS
    // =====================================================
    async updateNotificationSettings({ request, auth, response, session }: HttpContext) 
    {
        // Récupérer la configuration générale de l'application
        const appSettings = await AppSetting.first()

        // Vérifier que les paramètres existent
        if (!appSettings) 
        {
            session.flash('error', 'Configuration de l’application introuvable.')
            return response.redirect().back()
        }

        // Mettre à jour les paramètres globaux
        appSettings.merge({
            notificationsEnabled: request.input('notificationsEnabled') === 'true',
            inAppEnabled: request.input('inAppEnabled') === 'true',
            emailEnabled: request.input('emailEnabled') === 'true',
            smsEnabled: request.input('smsEnabled') === 'true',
            updatedBy: auth.user!.id,
        })

        // Enregistrer les modifications
        await appSettings.save()

        session.flash('success', 'La configuration globale des notifications a été mise à jour.')

        return response.redirect().back()
    }

    // =====================================================
    // MODIFIER LES PRÉFÉRENCES PERSONNELLES
    // =====================================================
    async updateNotificationPreferences({ request, auth, response, session }: HttpContext) 
    {
        // Récupérer l'identifiant de l'utilisateur connecté
        const userId = auth.user!.id

        // Rechercher ses préférences ou les créer
        const preferences = await NotificationPreference.firstOrCreate(
            { userId },
            {
                inAppEnabled: true,
                emailEnabled: false,
                smsEnabled: false,
            }
        )

        // Mettre à jour uniquement ses propres préférences
        preferences.merge({
            inAppEnabled: request.input('inAppEnabled') === 'true',
            emailEnabled: request.input('emailEnabled') === 'true',
            smsEnabled: request.input('smsEnabled') === 'true',
        })

        // Enregistrer les modifications
        await preferences.save()

        session.flash('success', 'Vos préférences de notifications ont été mises à jour.')

        return response.redirect().back()
    }

    // =====================================================
    // MODIFIER LES NOTIFICATIONS PAR MODULE
    // =====================================================
    async updateModuleNotificationSettings({request, auth, response, session}: HttpContext) 
    {
        // Récupérer la configuration de l'application
        const appSettings = await AppSetting.first()

        // Vérifier que les paramètres existent
        if (!appSettings) 
        {
            session.flash('error', 'Configuration de l’application introuvable.')
            return response.redirect().back()
        }

        // Mettre à jour les paramètres des quatre modules
        appSettings.merge({

            agentsNotificationsEnabled: request.input('agentsNotificationsEnabled') === 'true',
            usersNotificationsEnabled: request.input('usersNotificationsEnabled') === 'true',

            evaluationsNotificationsEnabled: request.input('evaluationsNotificationsEnabled') === 'true',

            disciplineNotificationsEnabled: request.input('disciplineNotificationsEnabled') === 'true',

            updatedBy: auth.user!.id,
        })

        // Enregistrer les modifications
        await appSettings.save()

        session.flash('success', 'Les paramètres de notifications par module ont été mis à jour.')

        return response.redirect().back()
    }

    // =====================================================
    // HISTORIQUE DES ENVOIS DE NOTIFICATIONS
    // =====================================================
    async notificationHistory({ view, request, auth }: HttpContext) 
    {

        // Récupérer l'utilisateur connecté.
        const user = auth.user!

        // Charger les relations de l'utilisateur.
        await user.load('profil')
        await user.load('role')

        // =====================================================
        // 1. CALCUL DES STATISTIQUES
        // =====================================================

        // Nombre total de notifications enregistrées.
        const totalResult = await NotificationDeliveryLog.query().count('* as total')

        // Nombre de notifications envoyées avec succès.
        const sentResult = await NotificationDeliveryLog.query().where('status', 'sent').count('* as total')

        // Nombre de notifications échouées.
        const failedResult = await NotificationDeliveryLog.query().where('status', 'failed').count('* as total')

        const statistics = {
            total: Number(totalResult[0].$extras.total || 0),
            sent: Number(sentResult[0].$extras.total || 0),
            failed: Number(failedResult[0].$extras.total || 0),
        }

        // =====================================================
        // 2. PARAMÈTRES DE RECHERCHE ET DE FILTRAGE
        // =====================================================
        const search = request.input('search', '')
        const channel = request.input('channel', '')
        const status = request.input('status', '')

        // =====================================================
        // 3. CONSTRUCTION DE LA REQUÊTE
        // =====================================================
        const query = NotificationDeliveryLog.query().preload('user').orderBy('createdAt', 'desc')

        // Recherche par titre ou message.
        if (search) {
            query.where((builder) => {
                builder
                .whereILike('title', `%${search}%`)
                .orWhereILike('message', `%${search}%`)
            })
        }

        // Filtrer par canal.
        if (['in_app', 'email', 'sms'].includes(channel)) {
            query.where('channel', channel)
        }

        // Filtrer par statut.
        if (['sent', 'failed'].includes(status)) {
            query.where('status', status)
        }

        // =====================================================
        // 4. PAGINATION
        // =====================================================
        // Nombre d'éléments par page selon les préférences de l'utilisateur.
        const limit = await user.getItemsPerPage()

        const histories = await query.paginate(request.input('page', 1), limit)

        // Conserver les filtres dans les liens de pagination.
        histories.baseUrl('/dashboard/parametres/notifications/historique')

        histories.queryString({
            search,
            channel,
            status,
        })

        // =====================================================
        // 5. AFFICHAGE DE LA PAGE
        // =====================================================
        return view.render('pages/dashboard/settings/notification_history',{
            histories,
            statistics,
            search,
            channel,
            status,
        })
    }

    // =====================================================
    // EXPORTER L'HISTORIQUE DES NOTIFICATIONS EN EXCEL
    // =====================================================
    async notificationHistoryExcel({ request, response }: HttpContext) 
    {
        // Récupérer les paramètres de recherche et de filtrage.
        const search = request.input('search', '')
        const channel = request.input('channel', '')
        const status = request.input('status', '')

        // Construire la requête.
        const query = NotificationDeliveryLog.query().preload('user').orderBy('createdAt', 'desc')

        // Recherche par titre ou message.
        if (search) {
            query.where((builder) => {
                builder
                .whereILike('title', `%${search}%`)
                .orWhereILike('message', `%${search}%`)
            })
        }

        // Filtrer par canal.
        if (['in_app', 'email', 'sms'].includes(channel)) {
            query.where('channel', channel)
        }

        // Filtrer par statut.
        if (['sent', 'failed'].includes(status)) {
            query.where('status', status)
        }

        // Récupérer tous les résultats correspondants.
        const histories = await query

        // Créer un classeur Excel.
        const workbook = new ExcelJS.Workbook()

        workbook.creator = 'SIGRI'
        workbook.created = new Date()

        // Créer une feuille.
        const worksheet = workbook.addWorksheet('Historique notifications')

        // Définir les colonnes.
        worksheet.columns = [
            { header: 'Destinataire', key: 'user', width: 25 },
            { header: 'Titre', key: 'title', width: 30 },
            { header: 'Message', key: 'message', width: 50 },
            { header: 'Canal', key: 'channel', width: 18 },
            { header: 'Statut', key: 'status', width: 15 },
            { header: 'Détails erreur', key: 'error', width: 40 },
            { header: 'Date d’envoi', key: 'sentAt', width: 22 },
        ]

        // Ajouter les données.
        for (const history of histories) {
            worksheet.addRow({
                user: history.user?.username || 'Utilisateur inconnu',
                title: history.title,
                message: history.message,
                channel: history.channel,
                status: history.status === 'sent' ? 'Envoyée' : 'Échec',
                error: history.errorMessage || 'Aucune erreur',
                sentAt: history.sentAt ? history.sentAt.toFormat('dd/MM/yyyy HH:mm') : 'Non disponible',
            })
        }

        // Mettre en forme l'en-tête.
        const header = worksheet.getRow(1)

        header.font = {
            bold: true,
            color: { argb: 'FFFFFFFF' },
        }

        header.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF4338CA' },
        }

        header.alignment = {
            vertical: 'middle',
            horizontal: 'center',
        }

        // Ajuster la présentation des cellules.
        worksheet.eachRow((row, rowNumber) => {
            row.alignment = {
                vertical: 'middle',
                wrapText: true,
            }

            if (rowNumber > 1) {
                row.height = 35
            }
        })

        // Générer le fichier Excel en mémoire.
        const buffer = await workbook.xlsx.writeBuffer()

        // Définir les en-têtes de téléchargement.
        response.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

        response.header('Content-Disposition', 'attachment; filename="historique_notifications.xlsx"')

        return response.send(Buffer.from(buffer))
    }

    // =====================================================
    // EXPORTER L'HISTORIQUE DES NOTIFICATIONS EN PDF
    // =====================================================
    async notificationHistoryPdf({ request, response }: HttpContext) 
    {
        // Récupérer les paramètres de recherche et de filtrage.
        const search = request.input('search', '')
        const channel = request.input('channel', '')
        const status = request.input('status', '')

        // Construire la requête.
        const query = NotificationDeliveryLog.query().preload('user').orderBy('createdAt', 'desc')

        // Recherche par titre ou message.
        if (search) 
        {
            query.where((builder) => {
                builder
                .whereILike('title', `%${search}%`)
                .orWhereILike('message', `%${search}%`)
            })
        }

        // Filtrer par canal.
        if (['in_app', 'email', 'sms'].includes(channel)) 
        {
            query.where('channel', channel)
        }

        // Filtrer par statut.
        if (['sent', 'failed'].includes(status)) 
        {
            query.where('status', status)
        }

        // Récupérer tous les résultats correspondants.
        const histories = await query

        // Créer le document PDF.
        const doc = new PDFDocument({
            size: 'A4',
            layout: 'landscape',
            margin: 35,
        })

        // Collecter les données PDF dans un buffer.
        const chunks: Buffer[] = []

        doc.on('data', (chunk: Buffer) => {
            chunks.push(chunk)
        })

        const pdfBufferPromise = new Promise<Buffer>((resolve, reject) => {
            doc.on('end', () => {
                resolve(Buffer.concat(chunks))
            })

            doc.on('error', reject)
        })

        // =====================================================
        // EN-TÊTE DU DOCUMENT
        // =====================================================
        doc.fontSize(18).font('Helvetica-Bold').text('SIGRI', { align: 'center' })

        doc.moveDown(0.5)

        doc.fontSize(14).text('HISTORIQUE DES NOTIFICATIONS', { align: 'center' })

        doc.moveDown(0.5)

        doc.fontSize(9).font('Helvetica')
        .text(`Date d'exportation : ${new Date().toLocaleString('fr-FR')}`, { align: 'right' })

        doc.moveDown(1)

        doc.fontSize(10).text(`Nombre total de résultats : ${histories.length}`)

        doc.moveDown(1)

        // =====================================================
        // TABLEAU DES NOTIFICATIONS
        // =====================================================

        const columns = [
            { title: 'Destinataire', x: 35, width: 95 },
            { title: 'Titre', x: 130, width: 115 },
            { title: 'Canal', x: 245, width: 65 },
            { title: 'Statut', x: 310, width: 65 },
            { title: 'Message', x: 375, width: 185 },
            { title: 'Date', x: 560, width: 110 },
        ]

        const rowHeight = 35
        const tableWidth = 635

        const drawHeader = () => {
            const y = doc.y
            doc.rect(35, y, tableWidth, 25).fill('#4338CA')

            doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(9)

            for (const column of columns) 
            {
                doc.text(column.title, column.x + 4, y + 8, { width: column.width - 8 })
            }

            doc.fillColor('#000000')
            doc.y = y + 30
        }

        drawHeader()

        // Parcourir les notifications.
        for (const history of histories) {

            // Passer à une nouvelle page si nécessaire.
            if (doc.y + rowHeight > doc.page.height - 35) 
            {
                doc.addPage()
                drawHeader()
            }

            const y = doc.y

            doc.font('Helvetica').fontSize(8).fillColor('#000000')

            const rowData = [
                history.user?.username || 'Inconnu',
                history.title,
                history.channel,
                history.status === 'sent' ? 'Envoyée' : 'Échec',
                history.message,
                history.sentAt ? history.sentAt.toFormat('dd/MM/yyyy HH:mm') : 'Non disponible',
            ]

            for (let i = 0; i < columns.length; i++) 
            {
                doc.text(rowData[i], columns[i].x + 4, y + 5,
                {
                    width: columns[i].width - 8,
                    height: rowHeight - 5,
                    ellipsis: true,
                })
            }

            // Séparation des lignes.
            doc.moveTo(35, y + rowHeight).lineTo(35 + tableWidth, y + rowHeight).strokeColor('#D1D5DB').stroke()

            doc.y = y + rowHeight
        }

        // Terminer la génération du PDF.
        doc.end()

        // Attendre la génération complète.
        const pdfBuffer = await pdfBufferPromise

        // Définir les en-têtes de téléchargement.
        response.header('Content-Type', 'application/pdf')

        response.header('Content-Disposition', 'attachment; filename="historique_notifications.pdf"')

        return response.send(pdfBuffer)
    }

    // =====================================================
    // CONSULTER LES DÉTAILS D'UN ENVOI DE NOTIFICATION
    // =====================================================
    async notificationHistoryShow({ params, view, auth }: HttpContext) 
    {

        // Récupérer l'utilisateur connecté.
        const user = auth.user!

        // Charger ses relations.
        await user.load('profil')
        await user.load('role')

        // Récupérer l'envoi de notification demandé.
        const history = await NotificationDeliveryLog.query().where('id', params.id).preload('user')
        .preload('notification').firstOrFail()

        // Afficher la page des détails.
        return view.render('pages/dashboard/settings/notification_history_show',{
            history,
        })
    }

    // =====================================================
    // PAGE DE GESTION DES PRÉFÉRENCES
    // =====================================================
    async preferences({ view, auth }: HttpContext) 
    {
        // Récupérer l'utilisateur connecté
        const user = auth.user!

        // Charger les informations de son profil
        await user.load('profil')

        // Charger son rôle
        await user.load('role')

        // Récupérer les préférences personnelles de l'utilisateur
        let preferences = await UserPreference.query().where('userId', user.id).first()

        // Créer une configuration par défaut si elle n'existe pas
        if (!preferences) 
        {
            preferences = await UserPreference.create({
                userId: user.id,
                theme: 'system',
                language: 'fr',
                itemsPerPage: 10,
                dateFormat: 'DD/MM/YYYY',
                timezone: 'Africa/Kinshasa',
                dashboardPage: 'dashboard',
            })
        }

        // Afficher la page des préférences
        return view.render('pages/dashboard/settings/preferences', {
            preferences,
        })
    }

    // =====================================================
    // ENREGISTRER LES PRÉFÉRENCES DE L'UTILISATEUR
    // =====================================================
    async updatePreferences({ request, auth, response, session }: HttpContext) 
    {
        // Récupérer l'utilisateur connecté
        const user = auth.user!

        // Valider les données envoyées par le formulaire
        const data = await request.validateUsing(userPreferenceValidator)

        // Rechercher les préférences de cet utilisateur
        let preferences = await UserPreference.query().where('userId', user.id).first()

        // Préparer les données à enregistrer
        const preferenceData = {
            theme: data.theme,
            language: data.language,
            itemsPerPage: Number(data.items_per_page),
            dateFormat: data.date_format,
            timezone: data.timezone,
            dashboardPage: data.dashboard_page,
        }

        // Si les préférences existent, les mettre à jour
        if (preferences) 
        {
            preferences.merge(preferenceData)
            await preferences.save()
        }

        // Sinon, créer une nouvelle configuration
        else {
            preferences = await UserPreference.create({
                userId: user.id,
                ...preferenceData,
            })
        }

        // Afficher un message de confirmation
        session.flash('success', 'Vos préférences ont été enregistrées avec succès.')

        // Retourner vers la page des préférences
        return response.redirect().back()
    }

    // =====================================================
    // MODIFIER UNIQUEMENT LE THÈME DE L'UTILISATEUR
    // =====================================================
    async updateTheme({ request, auth, response }: HttpContext)
    {
        // Récupérer l'utilisateur connecté
        const user = auth.user!

        // Récupérer le thème transmis par JavaScript
        const theme = request.input('theme')

        // Vérifier que le thème est autorisé
        const allowedThemes = ['light', 'dark', 'system']

        if (!allowedThemes.includes(theme))
        {
            return response.badRequest({
                success: false,
                message: 'Le thème sélectionné est invalide.',
            })
        }

        // Rechercher les préférences de l'utilisateur
        let preferences = await UserPreference.query()
            .where('userId', user.id)
            .first()

        // Si les préférences existent, modifier uniquement le thème
        if (preferences)
        {
            preferences.theme = theme
            await preferences.save()
        }

        // Sinon, créer les préférences avec les valeurs par défaut
        else
        {
            await UserPreference.create({
                userId: user.id,
                theme,
                language: 'fr',
                itemsPerPage: 10,
                dateFormat: 'DD/MM/YYYY',
                timezone: 'Africa/Kinshasa',
                dashboardPage: 'dashboard',
            })
        }

        // Retourner une réponse JSON
        return response.ok({
            success: true,
            message: 'Thème enregistré avec succès.',
            theme,
        })
    }

}