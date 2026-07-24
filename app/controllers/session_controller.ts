import type { HttpContext } from '@adonisjs/core/http'

export default class SessionController 
{
  /**
   * Affiche le formulaire d'inscription.
  */
  async create({ view }: HttpContext) {
    return view.render('pages/auth/login')
  }

  /**
   * Authenticate user credentials and create a new session
   */
  /*async store({ request, auth, response }: HttpContext) {
    const { email, password } = request.all()
    const user = await User.verifyCredentials(email, password)

    await auth.use('web').login(user)
    response.redirect().toRoute('welcome')
  }*/

  /**
   * Log out the current user and destroy their session
   */
  /*async destroy({ auth, response }: HttpContext) {
    await auth.use('web').logout()
    response.redirect().toRoute('auth.login')
  }*/
}
