// Modèle User
import User from '#models/user'
// Service Notification
import NotificationService from '#services/notification_service'
// Validateur
import { signupValidator } from '#validators/user'
// Types HTTP d'AdonisJS
import type { HttpContext } from '@adonisjs/core/http'
// Service OTP
import OtpService from '#services/opt_service'
// Gestion des dates
import { DateTime } from 'luxon'
import { normalizePhoneNumber } from '../utils/phone.ts'
import Role from '#models/role'
import ActivityLogService from '#services/activity_log_service'
import ActivityNotificationService from '#services/activity_notification_service'


export default class NewAccountController 
{
  /**
   * Affiche le formulaire d'inscription.
  */
  async create({ view }: HttpContext) 
  {
    return view.render('pages/auth/signup')
  }

  /**
   * Traite l'inscription d'un nouvel utilisateur.
  */
  async store({ request, response, session }: HttpContext) 
  {
    // Récupère toutes les données envoyées par la requête HTTP (formulaire ou JSON)
    // Exemple : username, email, phone_number, password...
    const data = request.all()

    // Vérifie si le champ "phone_number" existe et contient une valeur
    // Cela évite d'exécuter la normalisation sur une valeur vide ou inexistante
    if (data.phone_number) 
    {
      // Transforme le numéro de téléphone reçu dans un format standard
      // Exemple :
      // Entrée : 0871425300
      // Résultat : +243871425300
      //
      // La fonction normalizePhoneNumber() supprime les espaces
      // et ajoute automatiquement le préfixe +243 si nécessaire
      data.phone_number = normalizePhoneNumber(data.phone_number)
    }

    // Validation des données du formulaire.
    const payload = await request.validateUsing(signupValidator, {data})

    // =====================================================
    // RÉCUPÉRATION DU RÔLE UTILISATEUR
    // =====================================================

    // Recherche le rôle Utilisateur dans la table roles.
    const userRole = await Role.findByOrFail('name', 'Utilisateur')
     
    /**
    * Création d'un nouvel utilisateur avec les données validées.
    * Crée le compte utilisateur.
    */
    const user = await User.create({ 
      username: payload.username,
      password: payload.password,
      email: payload.email ?? null,
      phoneNumber: payload.phone_number ?? null,
      roleId: userRole.id,
      isVerified: false
    })

    // Enregistrer la création du compte dans l'historique.
    await ActivityLogService.log({
      userId: Number(user.id),
      actorName: user.username,
      action: 'USER_REGISTERED',
      subjectType: 'User',
      subjectId: Number(user.id),
      description: `L'utilisateur "${user.username}" a créé son compte par inscription publique.`,
    })

    
    // =====================================================
    // NOTIFICATION LORS D'UNE NOUVELLE INSCRIPTION
    // =====================================================

    // Informer les utilisateurs actifs autorisés à consulter
    // les comptes utilisateurs.
    await ActivityNotificationService.sendToUsersWithPermission('users.view', {
      title: 'Nouvelle inscription',
      message: `Un nouvel utilisateur nommé "${user.username}" vient de créer un compte sur SIGRI. Son compte est en attente de vérification.`,
      type: 'info',
      link: null,
    })

    /**
     * Génération de l'OTP.
     * Génère un OTP sécurisé (One Time Password).
    */
    const { otp, hashedOtp, expiresAt } = await OtpService.createOtp()

    /**
     * Sauvegarde les informations OTP.
    */
    user.otpCode = hashedOtp
    user.otpExpiresAt = expiresAt
    user.otpAttempts = 0
    user.otpLastSentAt = DateTime.now()

    await user.save()

    /**
    * Mémorise l'identifiant de l'utilisateur 
    * dans la session afin de poursuivre
    * la vérification OTP.
    */
    session.put('pending_user_id', user.id)

    try 
    {
      await NotificationService.sendOtp(user, otp)
    } 
    catch (error) 
    {
      console.error('Erreur lors de l’envoi de l’OTP :', error)
      session.flash('error', 'Votre compte a été créé, mais le code n’a pas pu être envoyé. Veuillez réessayer.')

      return response.redirect().toRoute('auth.verify')
    }
 
    // Redirection vers la page de confirmation du code OTP.
    return response.redirect().toRoute('auth.verify')
   
  }
}
