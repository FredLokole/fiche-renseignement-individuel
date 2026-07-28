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
     * Vérifie que l'utilisateur existe,
     * génère un OTP puis l'envoie
     * par e-mail ou SMS.
    */
    async store({ request, response, session }: HttpContext) 
    {
        // ============================
        // Récupération des données
        // ============================

        // On récupère toutes les données envoyées par le formulaire.
        const data = request.all()

      
        // ============================
        // Normalisation du téléphone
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
        // Validation des données
        // ============================

        /**
         * On valide les données grâce au validateur,
         * Si une erreur existe, AdonisJS interrompt,
         * automatiquement l'exécution.
        */
        const payload = await request.validateUsing(forgotPasswordValidator, {data})

        // ============================
        // Recherche de l'utilisateur
        // ============================

        // On recherche un utilisateur dont l'e-mail ou le numéro correspond à la valeur saisie.
        const user = await User.query()
            // Recherche par e-mail.
            .where('email', payload.contact)
            // Ou recherche par téléphone.
            .orWhere('phoneNumber', payload.contact)
            // On récupère uniquement le premier résultat.
            .first()

        // ============================
        // Utilisateur introuvable
        // ============================

        // Si aucun utilisateur n'est trouvé...
        if (!user) 
        {
            // On enregistre un message d'erreur dans la session.
            session.flash('error', "L'adresse e-mail ou le numéro de téléphone est introuvable.")
            // Retourne à la page précédente.
            return response.redirect().back()
        }

        // ============================
        // Génération de l'OTP
        // ============================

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

        // ============================
        // Envoi de l'OTP
        // ============================

        // On envoie le code OTP par e-mail ou SMS selon les informations de l'utilisateur.
        NotificationService.sendPasswordReset(user, otp)

        // ============================
        // Session
        // ============================

        /**
         * On mémorise l'identifiant de l'utilisateur,
         * dans la session afin de savoir,
         * qui est en train de réinitialiser,
         * son mot de passe. 
        */
        session.put('password_reset_user_id', user.id)

        // ============================
        // Redirection
        // ============================ 

        // On redirige l'utilisateur vers la page de vérification OTP.
        return response.redirect().toRoute('auth.verify.reset')
        
    }
}