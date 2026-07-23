import type { HttpContext } from '@adonisjs/core/http'

export default class DashboardController 
{
     /**
   * Affiche le formulaire le tableau de bord.
  */
  async create({ view }: HttpContext) 
  {
    return view.render('pages/dashboard')
  }
}