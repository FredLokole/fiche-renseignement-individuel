import User from '#models/user'
import { resetPasswordValidator } from '#validators/reset_password'
import type { HttpContext } from '@adonisjs/core/http'

export default class ResetPasswordController 
{
    /**
     * Affiche le formulaire Réinitialiser le mot de passe.
    */
    async create({ view, response, session }: HttpContext) 
    {
        // Vérifie que l'utilisateur a bien validé son OTP.
        if (!session.get('password_reset_verified')) 
        {
            session.flash('error', 'Accès non autorisé.')

            return response.redirect().toRoute('auth.forgot')
        }

       return view.render('pages/auth/reset_password')
    }

    // Enregistre le nouveau mot de passe.
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Vérifie que l'OTP a été validé.
        if (!session.get('password_reset_verified'))
        {
          session.flash('error', 'Session expirée.')

          return response.redirect().toRoute('auth.forgot')
          
        }

        // Validation du formulaire.
       const payload = await request.validateUsing(resetPasswordValidator)

       // Récupère l'utilisateur.
       const userId = session.get('password_reset_user_id')
       
        if (!userId)
        {
          session.flash('error', 'Session expirée.')

          return response.redirect().toRoute('auth.forgot')
        }

        // Recherche l'utilisateur.
        const user = await User.find(userId)

        if (!user)
        {
          session.flash('error','Utilisateur introuvable.')

          return response.redirect().toRoute('auth.forgot')
        }


        // Met à jour le mot de passe.
        // Le hook beforeSave() du modèle User va automatiquement le hasher.
        user.password = payload.password

        // Supprime toutes les données OTP.
        user.clearOtp()

        // Sauvegarde.
       await user.save()

        // Supprime les variables de session.
        session.forget('password_reset_verified')
        session.forget('password_reset_user_id')

         // Connecte automatiquement l'utilisateur.
        await auth.use('web').login(user)

        // Message de succès.
        session.flash('success', 'Votre mot de passe a été modifié avec succès.')

        // Redirige vers le tableau de bord.
        return response.redirect().toRoute('dashboard')
    
    }
}