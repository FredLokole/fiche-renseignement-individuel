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
    // Vérifier si l'OTP a été validé.
    const isVerified = session.get('password_reset_verified')
    // Récupérer la date d'expiration de l'autorisation.
    const expiresAt = session.get('password_reset_verified_expires_at')

    // Vérifier si l'autorisation existe et n'est pas expirée.
    if (!isVerified || !expiresAt || Date.now() >= expiresAt)
    {
      // Supprimer les autorisations expirées.
      session.forget('password_reset_verified')
      session.forget('password_reset_verified_expires_at')
      session.forget('password_reset_user_id')

      session.flash('error', 'Votre autorisation a expiré. Veuillez recommencer la procédure.')

      return response.redirect().toRoute('auth.forgot')
    }

    return view.render('pages/auth/reset_password')
  }

  // Enregistre le nouveau mot de passe.
  async store({ request, response, session, auth }: HttpContext) 
  {
    // Vérifier si l'OTP a été validé.
    const isVerified = session.get('password_reset_verified')
    // Récupérer la date d'expiration de l'autorisation.
    const expiresAt = session.get('password_reset_verified_expires_at')

    // Vérifier si l'autorisation existe et n'est pas expirée.
    if (!isVerified || !expiresAt || Date.now() >= expiresAt)
    {
      // Supprimer les autorisations expirées.
      session.forget('password_reset_verified')
      session.forget('password_reset_verified_expires_at')
      session.forget('password_reset_user_id')

      session.flash('error', 'Votre autorisation a expiré. Veuillez recommencer la procédure.')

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

    // Vérifier que le compte est actif et non supprimé.
    if (!user.isActive || user.deletedAt) 
    {
      session.forget('password_reset_verified')
      session.forget('password_reset_verified_expires_at')
      session.forget('password_reset_user_id')

      session.flash('error', "Ce compte n'est pas autorisé à réinitialiser son mot de passe.")

      return response.redirect().toRoute('auth.forgot')
    }


    // Met à jour le mot de passe.
    // Le hook beforeSave() du modèle User va automatiquement le hasher.
    user.password = payload.password

    // Supprime toutes les données OTP.
    user.clearOtp()

    // Sauvegarde.
    await user.save()

    // Supprime toutes les variables temporaires de réinitialisation.
    session.forget('password_reset_verified')
    session.forget('password_reset_verified_expires_at')
    session.forget('password_reset_user_id')

    // Connecte automatiquement l'utilisateur.
    await auth.use('web').login(user)

    // Message de succès.
    session.flash('success', 'Votre mot de passe a été modifié avec succès.')

    // Redirige vers le tableau de bord.
    return response.redirect().toRoute('dashboard')
    
  }
    
}