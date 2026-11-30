import type { HttpContext } from '@adonisjs/core/http'
import Role from '#models/role'
import User from '#models/user'
import { changePasswordValidator } from '#validators/change_password'
import hash from '@adonisjs/core/services/hash'

export default class AccountSecurityController 
{
    // =====================================================
    // VÉRIFIER SI L'UTILISATEUR EST SUPER ADMINISTRATEUR
    // =====================================================
    private async isSuperAdmin(user: User): Promise<boolean>
    {
        const role = await Role.find(user.roleId)

        return role?.name === 'Super Administrateur'
    }

    // =====================================================
    // AFFICHER LA PAGE DE SÉCURITÉ
    // =====================================================
    async index({ auth, response, session, view }: HttpContext)
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user

        if (!user)
        {
            session.flash('error', 'Vous devez être connecté pour accéder à cette page.')
            return response.redirect().toRoute('auth.login')
        }

        // Charge les relations de l'utilisateur connecté.
        await user.load('profil')
        await user.load('role')

        if (!user.isActive || user.deletedAt)
        {
            await auth.use('web').logout()

            session.flash('error', 'Votre compte n’est plus autorisé à accéder à cette page.')
            return response.redirect().toRoute('auth.login')
        }

        const isSuperAdmin = await this.isSuperAdmin(user)

        if (!isSuperAdmin)
        {
            return response.status(403).send({
                message: 'Accès réservé au Super Administrateur.'
            })
        }

        return view.render('pages/dashboard/settings/security')
    }

    // =====================================================
    // MODIFIER LE MOT DE PASSE DU SUPER ADMINISTRATEUR
    // =====================================================
    async updatePassword({ request, response, auth, session }: HttpContext)
    {
        const user = auth.user

        if (!user)
        {
            session.flash('error', 'Vous devez être connecté pour effectuer cette action.')
            return response.redirect().toRoute('auth.login')
        }

        if (!user.isActive || user.deletedAt)
        {
            await auth.use('web').logout()

            session.flash('error', 'Votre compte n’est plus autorisé à effectuer cette action.')
            return response.redirect().toRoute('auth.login')
        }

        const isSuperAdmin = await this.isSuperAdmin(user)

        if (!isSuperAdmin)
        {
            return response.status(403).send({
                message: 'Action réservée au Super Administrateur.'
            })
        }

        // Valider les données du formulaire
        const payload = await request.validateUsing(changePasswordValidator)

        // Vérifier le mot de passe actuel
        const isCurrentPasswordValid = await hash.verify(
            user.password,
            payload.current_password
        )

        if (!isCurrentPasswordValid)
        {
            session.flash('error', 'Votre mot de passe actuel est incorrect.')
            return response.redirect().back()
        }

        // Empêcher la réutilisation du mot de passe actuel
        const isSamePassword = await hash.verify(
            user.password,
            payload.password
        )

        if (isSamePassword)
        {
            session.flash('error', 'Votre nouveau mot de passe doit être différent de l’ancien.')
            return response.redirect().back()
        }

        // Enregistrer le nouveau mot de passe
        user.password = payload.password

        await user.save()

        session.flash('success', 'Votre mot de passe a été modifié avec succès.')

        return response.redirect().back()
    }

}