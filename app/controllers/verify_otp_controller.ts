import type { HttpContext } from '@adonisjs/core/http'

export default class VerifyOtpController 
{
    /**
    * Affiche le formulaire de vérification otp.
    */
    async create( { view }: HttpContext )
    {
        return view.render('pages/auth/verify_otp')
    }

    async store({ request, response, session }: HttpContext)
    {

    }
}