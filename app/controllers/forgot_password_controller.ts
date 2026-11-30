// On importe le type HttpContext.
// Il donne accès à request, response, session, view, auth, etc.
import type { HttpContext } from '@adonisjs/core/http'
// On importe une fonction qui normalise
// les numéros de téléphone.
// Exemple : 0898123456 devient +243898123456.
import { normalizePhoneNumber } from '../utils/phone.ts'
// On importe le validateur du formulaire
// de récupération du mot de passe.
import { forgotPasswordValidator } from '#validators/forgot'
// On importe le modèle User.
// Ce modèle permet de lire, créer, modifier et supprimer
// les utilisateurs dans la base de données.
import User from '#models/user'
// On importe le service OTP.
// Il sert à générer et sécuriser les codes OTP.
import OtpService from '#services/opt_service'
// On importe DateTime depuis Luxon.
// Il sert à manipuler les dates et les heures.
import { DateTime } from 'luxon'
// On importe le service de notification.
// Il permet d'envoyer les OTP par e-mail ou SMS.
import NotificationService from '#services/notification_service'



// ==============================
// Contrôleur ForgotPasswordController
// ==============================

// On crée un contrôleur chargé de gérer la récupération du mot de passe.
export default class ForgotPasswordController 
{
    
    /**
     * Affiche le formulaire
     * de récupération du mot de passe.
    */
    async create({ view }: HttpContext) 
    {
       return view.render('pages/auth/forgot_password')
    }
    

    /**
     * Recherche l'utilisateur,
     * génère un OTP et l'envoie
     * par e-mail ou SMS.
    */
    async store({ request, response, session }: HttpContext) 
    {
        // =====================================================
        // 1. RÉINITIALISATION DES ANCIENNES DONNÉES DE SESSION
        // =====================================================
        session.forget('password_reset_verified')
        session.forget('password_reset_verified_expires_at')
        session.forget('password_reset_user_id')

        // =====================================================
        // 2. RÉCUPÉRATION DES DONNÉES
        // =====================================================

        // On récupère toutes les données envoyées par le formulaire.
        const data = request.all()
       
        // ============================
        // 3. NORMALISATION DU TELEPHONE
        // ============================

        /**
         * On vérifie que le champ contact existe,
         * et qu'il ne contient pas "@",
         * (donc ce n'est pas une adresse e-mail).
        */
        if (data.contact && !data.contact.includes('@')) 
        {
            // On transforme le numéro dans un format international uniforme.
            data.contact = normalizePhoneNumber(data.contact)
        }

        // ============================
        // 4. VALIDATION DES DONNEES
        // ============================

        /**
         * On valide les données grâce au validateur,
         * Si une erreur existe, AdonisJS interrompt,
         * automatiquement l'exécution.
        */
        const payload = await request.validateUsing(forgotPasswordValidator, {data})

        // ============================
        // 5. RECHERCHE DE L'UTILISATEUR
        // ============================

        // On recherche un utilisateur dont l'e-mail ou le numéro correspond à la valeur saisie.
        const user = await User.query()
        // Recherche par e-mail.
        .where('email', payload.contact)
        // Ou recherche par téléphone.
        .orWhere('phoneNumber', payload.contact)
        // On récupère uniquement le premier résultat.
        .first()

        // =====================================================
        // 6. COMPTE INTROUVABLE OU NON AUTORISÉ
        // =====================================================

        /**
        * Ne pas révéler si le compte existe réellement.
        * Les comptes désactivés ou supprimés sont également
        * traités comme des comptes introuvables.
        */
        if (!user || !user.isActive || user.deletedAt)
        {
            session.flash('success', 'Si un compte correspond aux informations fournies, vous recevrez un code de vérification.')
            return response.redirect().toRoute('auth.verify.reset')
        }


        // =====================================================
        // 7. CONSERVATION DES ANCIENNES INFORMATIONS OTP
        // =====================================================

        const previousOtpCode = user.otpCode
        const previousOtpExpiresAt = user.otpExpiresAt
        const previousOtpAttempts = user.otpAttempts
        const previousOtpLastSentAt = user.otpLastSentAt

        // =====================================================
        // 7. GÉNÉRATION DU NOUVEL OTP
        // =====================================================

        // On demande au service OTP de créer un nouveau code.
        const { otp, hashedOtp, expiresAt } = await OtpService.createOtp()


        // ============================
        // Sauvegarde de l'OTP
        // ============================

        // On enregistre le code chiffré.
        user.otpCode = hashedOtp
        // On enregistre la date d'expiration.
        user.otpExpiresAt = expiresAt
        // On remet le compteur des tentatives à zéro.
        user.otpAttempts = 0
        // On mémorise la date d'envoi.
        user.otpLastSentAt = DateTime.now()

        // On sauvegarde toutes les modifications dans la base de données.
        await user.save()
        
        // =====================================================
        // 9. ENVOI DE L'OTP
        // =====================================================

        try
        {
            // On envoie le code OTP par e-mail ou SMS selon les informations de l'utilisateur.
            await NotificationService.sendPasswordReset(user, otp)

            // Enregistrer l'utilisateur dans la session
            // uniquement après la réussite de l'envoi.
            session.put('password_reset_user_id', user.id)

            session.flash('success', 'Si un compte correspond aux informations fournies, vous recevrez un code de vérification.')

            return response.redirect().toRoute('auth.verify.reset')
        }
        catch (error)
        {
            session.flash('error','Erreur lors de l’envoi du code de réinitialisation.')

            // Restaurer les anciennes informations OTP.
            user.otpCode = previousOtpCode
            user.otpExpiresAt = previousOtpExpiresAt
            user.otpAttempts = previousOtpAttempts
            user.otpLastSentAt = previousOtpLastSentAt

            await user.save()

            session.flash('success', 'Si un compte correspond aux informations fournies, vous recevrez un code de vérification.')

            // On redirige l'utilisateur vers la page de vérification OTP.
            return response.redirect().toRoute('auth.verify.reset')
        }
        
    }
}