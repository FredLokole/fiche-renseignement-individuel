// Importe le contexte HTTP d'AdonisJS
import type { HttpContext } from '@adonisjs/core/http'
// Gestion des dates
import { DateTime } from 'luxon'
// Modèle User
import User from '#models/user'
// Service OTP
import OtpService from '#services/opt_service'
// Service de notification
import NotificationService from '#services/notification_service'

export default class ResendOtpController 
{
    /**
     * Génère et renvoie un nouveau code OTP.
    */
    async store({ response, session }: HttpContext)
    {
        /**
         * Récupère l'identifiant de l'utilisateur
         * stocké dans la session.
        */ 
        const userId = session.get('pending_user_id')

        if (!userId) 
        {
            session.flash('error', "Session expirée. Veuillez recommencer l'inscription.")
            return response.redirect().toRoute('auth.signup')
        }

        // Recherche l'utilisateur.
        const user = await User.find(userId)

        //Vérifie que l'utilisateur existe.
         if (!user) 
        {
            session.flash('error', 'Utilisateur introuvable.')
            return response.redirect().toRoute('auth.signup')
        }

        // Vérifie si le compte est déjà activé.
        if (user.isVerified) 
        {
            session.flash('error', 'Ce compte est déjà vérifié.')
            return response.redirect().toRoute('auth.login')
        }

        // Vérifie si un nouvel OTP peut être renvoyé.
        if (!user.canResendOtp()) 
        {
            session.flash('error', "Veuillez patienter 60 secondes avant de demander un nouveau code.")
            return response.redirect().back()
        }

        // Génère un nouvel OTP (One Time Password).
        const { otp, hashedOtp, expiresAt } = await OtpService.createOtp()

        // Met à jour les informations OTP.
        user.otpCode = hashedOtp
        user.otpExpiresAt = expiresAt
        user.otpAttempts = 0
        user.otpLastSentAt = DateTime.now()

        // Sauvegarde.
        await user.save()

        // Envoie le nouveau code OTP par e-mail ou SMS.
        await NotificationService.sendOtp(user, otp)

        // Message de succès.
        session.flash('success','Un nouveau code de vérification a été envoyé.')

        // Retour sur la page OTP.
        return response.redirect().back()
    
    }
}