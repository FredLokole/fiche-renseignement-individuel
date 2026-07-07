import type { HttpContext } from '@adonisjs/core/http'

export default class VerifyOtpController 
{
    async confirmOtp( { view }: HttpContext )
    {
        return view.render('pages/auth/confirm')
    }
}