import type { HttpContext } from '@adonisjs/core/http'

export default class VerifyOtpsController 
{
   async confirmOtp( { view }: HttpContext )
    {
        return view.render('pages/auth/confirm')
    }
}