// Importe le type HttpContext d'AdonisJS.
import type { HttpContext } from '@adonisjs/core/http'
// Gestion des dates.
import { DateTime } from 'luxon'
// Modèle User.
import User from '#models/user'
// Service OTP.
import OtpService from '#services/opt_service'
// Service de notification.
import NotificationService from '#services/notification_service'

export default class ResendResetOtpController
{
    // Génère et renvoie un nouveau code OTP pour la réinitialisation du mot de passe.
    async store({ response, session }: HttpContext)
    {
        // Récupère l'identifiant de l'utilisateur enregistré dans la session.
        const userId = session.get('password_reset_user_id')

        // Vérifie que la session existe.
        if (!userId)
        {
            session.flash('error', 'Votre session a expiré. Veuillez recommencer la récupération du mot de passe.')
            return response.redirect().toRoute('auth.forgot')
        }

        // Recherche l'utilisateur.
        const user = await User.find(userId)

        // Vérifie que l'utilisateur existe.
        if (!user)
        {
            session.flash('error', 'Utilisateur introuvable.')
            return response.redirect().toRoute('auth.forgot')
        }

        // Vérifie si un nouvel OTP peut être envoyé.
        if (!user.canResendOtp())
        {
            session.flash('error','Veuillez patienter 60 secondes avant de demander un nouveau code.')
            return response.redirect().back()
        }

        // Génère un nouvel OTP.
        const { otp, hashedOtp, expiresAt } = await OtpService.createOtp()

        // Met à jour les informations OTP.
        user.otpCode = hashedOtp
        user.otpExpiresAt = expiresAt
        user.otpAttempts = 0
        user.otpLastSentAt = DateTime.now()

        // Sauvegarde les modifications.
        await user.save()

        // Envoie le nouveau code OTP pour la réinitialisation du mot de passe.
        await NotificationService.sendPasswordReset(user, otp)

        // Retourne sur la page de vérification OTP.
        return response.redirect().back()
    }
}