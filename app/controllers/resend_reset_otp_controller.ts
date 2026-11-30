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
        const isVerified = session.get('password_reset_verified')
        const authorizationExpiresAt = session.get('password_reset_verified_expires_at')

        // Empêche le renvoi d'un OTP si l'autorisation est encore valide.
        if (isVerified && authorizationExpiresAt && Date.now() < authorizationExpiresAt) 
        {
            return response.redirect().toRoute('auth.reset')
        }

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

        // Vérifier que le compte est actif et non supprimé.
        if (!user.isActive || user.deletedAt)
        {
            // Supprimer les informations de récupération.
            session.forget('password_reset_user_id')
            session.forget('password_reset_verified')
            session.forget('password_reset_verified_expires_at')

            session.flash('error', "Ce compte n'est pas autorisé à récupérer son mot de passe.")

            return response.redirect().toRoute('auth.forgot')
        }

        // Vérifie si un nouvel OTP peut être envoyé.
        if (!user.canResendOtp())
        {
            session.flash('error','Veuillez patienter 60 secondes avant de demander un nouveau code.')
            return response.redirect().back()
        }

        // =====================================================
        // 1. CONSERVATION DES ANCIENNES INFORMATIONS OTP
        // =====================================================
        const previousOtpCode = user.otpCode
        const previousOtpExpiresAt = user.otpExpiresAt
        const previousOtpAttempts = user.otpAttempts
        const previousOtpLastSentAt = user.otpLastSentAt

        // =====================================================
        // 2. GÉNÉRATION DU NOUVEL OTP
        // =====================================================
        const { otp, hashedOtp, expiresAt } = await OtpService.createOtp()

        // Met à jour les informations OTP.
        user.otpCode = hashedOtp
        user.otpExpiresAt = expiresAt
        user.otpAttempts = 0
        user.otpLastSentAt = DateTime.now()

        // Sauvegarde les modifications.
        await user.save()

        // =====================================================
        // 3. ENVOI DU NOUVEL OTP
        // =====================================================
        try 
        {
            // Envoie le nouveau code OTP.
            // Envoie le nouveau code OTP pour la réinitialisation du mot de passe.
            await NotificationService.sendPasswordReset(user, otp)

            session.flash('success', 'Un nouveau code OTP vient de vous être envoyé.')

            // Retourne sur la page de vérification OTP.
            return response.redirect().back()

        } 
        catch (error) 
        {
            // Journalise l'erreur pour faciliter le diagnostic.
            console.error('Erreur lors de l’envoi du code OTP :', error)

            // =====================================================
            // 4. RESTAURATION DES ANCIENNES INFORMATIONS OTP
            // =====================================================

            user.otpCode = previousOtpCode
            user.otpExpiresAt = previousOtpExpiresAt
            user.otpAttempts = previousOtpAttempts
            user.otpLastSentAt = previousOtpLastSentAt

            // Sauvegarde les anciennes informations.
            await user.save()

            session.flash('error', "Impossible d'envoyer le nouveau code OTP. Votre ancien code a été conservé.")

            return response.redirect().back()
        }

    }
}