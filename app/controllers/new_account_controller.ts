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

    /**
    * Validation des données du formulaire.
    * Valide les données du formulaire.
    */
    const payload = await request.validateUsing(signupValidator)
     
    let phoneNumber = payload.phone_number

    if (phoneNumber) 
    {
      phoneNumber = phoneNumber.trim()

      // Si le numéro commence par 0
      if (phoneNumber.startsWith('0')) 
      {
        phoneNumber = '+243' + phoneNumber.slice(1)
      }

      // Si le numéro commence directement par 9 ou 8
      else if (!phoneNumber.startsWith('+243') && /^\d+$/.test(phoneNumber)) 
      {
      phoneNumber = '+243' + phoneNumber
      }
    }
    /**
    * Création d'un nouvel utilisateur avec les données validées.
    * Crée le compte utilisateur.
    */
    const user = await User.create({ 
      username: payload.username,
      password: payload.password,
      email: payload.email,
      phoneNumber,
      role: payload.role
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
     * Envoie le code OTP par e-mail ou SMS.
    */
    await NotificationService.sendOtp(user, otp)

    /**
    * Mémorise l'identifiant de l'utilisateur 
    * dans la session afin de poursuivre
    * la vérification OTP.
    */
    session.put('otp_user_id', user.id)

    /**
     * Message flash.
    */
    session.flash('success','Un code de vérification a été envoyé.')
 
    /**
    * Redirection vers la page de confirmation du code OTP.
    */
    return response.redirect().toRoute('auth.confirm')
   
  }
}
