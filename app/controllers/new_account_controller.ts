import User from '#models/user'
import NotificationService from '#services/notification_service'
import { signupValidator } from '#validators/user'
import type { HttpContext } from '@adonisjs/core/http'


export default class NewAccountController {
 
  async create({ view }: HttpContext) {
    return view.render('pages/auth/signup')
  }

 
  async store({ request, response, session }: HttpContext) 
  {
   
    /**
    * Validation des données du formulaire.
    */
    const payload = await request.validateUsing(signupValidator)
     
    /**
    * Création d'un nouvel utilisateur avec les données validées.
    */
    const user = await User.create({ 
      username: payload.username,
      password: payload.password,
      email: payload.email,
      phoneNumber: payload.phone_number,
      role: payload.role
    })

    /**
    * Mémorise l'utilisateur dans la session
    * pour la vérification OTP.
    */
    session.put('otp_user_id', user.id)

    // Envoi OTP (email ou SMS)
    await NotificationService.sendOtp(user)
      
    /**
    * Redirection vers la page de confirmation du code OTP.
    */
    return response.redirect().toRoute('auth.confirm')
   
  }
}
