// Importe le contexte HTTP d'AdonisJS
import type { HttpContext } from '@adonisjs/core/http'
// Validateur OTP
import { verifyResetOtpValidator } from '#validators/verify_reset_otp'
// Modèle User
import User from '#models/user'


export default class VerifyResetOtpController 
{
    /**
     * Affiche le formulaire de vérification Reintialiser OTP.
    */
    async create( { view, session, response }: HttpContext )
    {
        const isVerified = session.get('password_reset_verified')
        const expiresAt = session.get('password_reset_verified_expires_at')

        // Si l'autorisation est toujours valide, passer directement à la réinitialisation.
        if (isVerified && expiresAt && Date.now() < expiresAt) 
        {
            return response.redirect().toRoute('auth.reset')
        }

        return view.render('pages/auth/verify_reset_otp')
    }
   
    // Vérifie le code OTP avant la réinitialisation du mot de passe.
    async store({ request, response, session }: HttpContext)
    {
        const isVerified = session.get('password_reset_verified')
        const expiresAt = session.get('password_reset_verified_expires_at')

        // Empêche de vérifier une nouvelle fois un OTP déjà validé.
        if (isVerified && expiresAt && Date.now() < expiresAt) 
        {
            return response.redirect().toRoute('auth.reset')
        }
        
        const { otp } = await request.validateUsing(verifyResetOtpValidator)
   
        // Récupère l'utilisateur stocké dans la session
        const userId = session.get('password_reset_user_id')
   
        if (!userId) 
        {
            session.flash('error', 'Session expirée. Veuillez recommencer.')
            return response.redirect().toRoute('auth.forgot')
        }
   
        // Recherche l'utilisateur.
        const user = await User.find(userId)
   
        if (!user) 
        {
            session.flash('error', 'Utilisateur introuvable.')
            return response.redirect().toRoute('auth.forgot')
        }

        // Vérifier que le compte est actif et non supprimé.
        if (!user.isActive || user.deletedAt) 
        {
            session.forget('password_reset_user_id')
            session.forget('password_reset_verified')
            session.forget('password_reset_verified_expires_at')

            session.flash('error', "Ce compte n'est pas autorisé à réinitialiser son mot de passe.")

            return response.redirect().toRoute('auth.forgot')
        }

        // Vérifie qu'un OTP existe.
        if (!user.otpCode) 
        {
            session.flash('error', "Aucun code OTP n'a été trouvé.")
            return response.redirect().back()
        }

        // Vérifie si le nombre maximal de tentatives est atteint.
        if (!user.canAttemptOtp()) 
        {
            session.flash('error', "Vous avez dépassé le nombre maximal de tentatives. Veuillez demander un nouveau code OTP.")
            return response.redirect().back()
        }

        // Vérifie si le code a expiré.
        if (user.isOtpExpired()) 
        {
            session.flash('error', "Votre code OTP a expiré. Veuillez demander un nouveau code.")
            return response.redirect().back()
        }
   
        // Vérifie si le code  est correct.
        const isValidOtp = await user.verifyOtp(otp)
   
        // Si le code est incorrect.
        if (!isValidOtp)
        {
            // Incrémente le nombre de tentatives
            user.otpAttempts += 1
            await user.save()
   
            session.flash('error', "Le code OTP est incorrect.")
            return response.redirect().back()
        }

        // OTP correct. On ne supprime pas encore l'OTP afin d'éviter qu'un utilisateur puisse contourner le processus.
   
        // Autorise temporairement la réinitialisation du mot de passe.
        session.put('password_reset_verified', true)
        // Définit une durée de validité de 5 minutes.
        session.put('password_reset_verified_expires_at', Date.now() + 5 * 60 * 1000)
   
        // Redirige vers le tableau de bord.
        return response.redirect().toRoute('auth.reset')
   
       } 
}