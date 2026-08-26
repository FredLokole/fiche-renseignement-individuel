import type { HttpContext } from '@adonisjs/core/http'

export default class DashboardController 
{
  /**
   * Affiche le formulaire le tableau de bord.
  */
  async create({ view, auth }: HttpContext) 
  {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!
    // Charge la relation "profil" de l'utilisateur.
    await user.load('profil')
    return view.render('pages/dashboard')
  }
}