// Importe le contexte HTTP d'AdonisJS
import type { HttpContext } from '@adonisjs/core/http'
// Validateur OTP
import { verifyOtpValidator } from '#validators/otp'
import User from '#models/user'


export default class VerifyOtpController 
{
    /**
    * Affiche le formulaire de vérification otp.
    */
    async create( { view }: HttpContext )
    {
        return view.render('pages/auth/verify_otp')
    }

    async store({ request, response, session, auth }: HttpContext)
    {
        const { otp } = await request.validateUsing(verifyOtpValidator)

        /**
         * Récupère l'utilisateur
         * stocké dans la session
        */
        const userId = session.get('pending_user_id')

        if (!userId) 
        {
            session.flash('error', 'Session expirée. Veuillez vous réinscrire.')
            return response.redirect().toRoute('auth.signup')
        }

        // Recherche l'utilisateur.
        const user = await User.find(userId)

        if (!user) 
        {
            session.flash('error', 'Utilisateur introuvable.')
            return response.redirect().toRoute('auth.signup')
        }

        /**
         * Vérifie si le compte est déjà activé.
        */
        if (user.isVerified) 
        {
            session.flash('error', 'Ce compte est déjà vérifié.')
            return response.redirect().toRoute('auth.login')
        }

        /**
         * Vérifie qu'un OTP existe.
        */
        if (!user.otpCode) 
        {
            session.flash('error', "Aucun code OTP n'a été trouvé.")
            return response.redirect().back()
        }

        /**
         * Vérifie si le nombre maximal de tentatives est atteint.
        */
        if (!user.canAttemptOtp()) 
        {
            session.flash('error', "Vous avez dépassé le nombre maximal de tentatives. Veuillez demander un nouveau code OTP.")
            return response.redirect().back()
        }

        /**
         * Vérifie si le code a expiré.
        */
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

        /**
         * Le code est correct.
         * Vérifie le compte.
         * et supprime les informations OTP.
        */
        user.verify()

        // Sauvegarde les modifications.
        await user.save()

        // Supprime la session temporaire.
        session.forget('pending_user_id')

        // Connecte automatiquement l'utilisateur.
        await auth.use('web').login(user)

        // Message de succès.
        session.flash('success', 'Votre compte a été vérifié avec succès. Connectez-vous.')

        // Redirige vers le tableau de bord.
        return response.redirect().toRoute('dashboard')

    }
}
