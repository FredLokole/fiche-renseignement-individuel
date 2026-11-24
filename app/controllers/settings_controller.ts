import AppSetting from '#models/app_setting'
import { updateAppSettingValidator } from '#validators/app_setting'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { mkdir, unlink } from 'node:fs/promises'
import string from '@adonisjs/core/helpers/string'
import path from 'node:path'
import Role from '#models/role'
import Permission from '#models/permission'

export default class SettingsController 
{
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
    async roles({ view }: HttpContext) 
    {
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
    async updateRolePermissions({ request, response, session }: HttpContext) 
    {
        // Récupérer l'identifiant du rôle.
        const roleId = Number(request.input('role_id'))

        // Vérifier l'identifiant du rôle.
        if (!Number.isInteger(roleId) || roleId <= 0) 
        {
            session.flash('error', 'Le rôle sélectionné est invalide.')
            return response.redirect().back()
        }

        // Récupérer les identifiants des permissions sélectionnées.
        const rawPermissionIds = request.input('permissions', [])

        // Vérifier que les permissions reçues sont un tableau.
        if (!Array.isArray(rawPermissionIds)) 
        {
            session.flash('error', 'Les permissions sélectionnées sont invalides.')
            return response.redirect().back()
        }

        // Convertir les identifiants en nombres.
        const permissionIds = rawPermissionIds.map(Number)

        // Vérifier que tous les identifiants sont valides.
        if (permissionIds.some((id) => !Number.isInteger(id) || id <= 0)) 
        {
            session.flash('error', 'Certains identifiants de permissions sont invalides.')
            return response.redirect().back()
        }

        // Rechercher le rôle.
        const role = await Role.findOrFail(roleId)

        // Vérifier que les permissions existent réellement.
        const existingPermissions = permissionIds.length ? await Permission.query().whereIn('id', permissionIds) : []

        if (existingPermissions.length !== permissionIds.length) 
        {
            session.flash('error', 'Certaines permissions sélectionnées sont introuvables.')
            return response.redirect().back()
        }

        // Synchroniser les permissions du rôle.
        // Les anciennes permissions non sélectionnées seront retirées.
        await role.related('permissions').sync(permissionIds)

        // Afficher un message de confirmation.
        session.flash('success', 'Les permissions du rôle ont été mises à jour avec succès.')

        // Retourner à la gestion des rôles.
        return response.redirect().toRoute('settings.roles')
    }

}