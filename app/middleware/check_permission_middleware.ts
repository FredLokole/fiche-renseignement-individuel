import type { HttpContext } from '@adonisjs/core/http'

export default class CheckPermissionMiddleware 
{
  async handle({ auth, response, session }: HttpContext,next: () => Promise<void>, options: { permission: string }) 
  {
    // Vérifier si l'utilisateur est connecté
    const user = auth.user

    if (!user) 
    {
      // Enregistrer un message Flash de type error
      session.flash('error', 'Vous devez être connecté pour accéder à cette page.')

      // Rediriger vers la page de connexion
      return response.redirect().toRoute('auth.login')
    }

    // Vérifier si le compte de l'utilisateur est toujours actif.
    if (!user.isActive) 
    {
      // Déconnecter automatiquement l'utilisateur.
      await auth.use('web').logout()

      // Enregistrer un message d'erreur.
      session.flash('error', 'Votre compte a été désactivé. Veuillez contacter un administrateur.')

      // Rediriger vers la page de connexion.
      return response.redirect().toRoute('auth.login')
    }

    // Vérifier si le compte a été supprimé logiquement.
    if (user.deletedAt) 
    {
      await auth.use('web').logout()

      session.flash('error', 'Votre compte a été supprimé. Veuillez contacter un administrateur.')

      return response.redirect().toRoute('auth.login')
    }
    
    // Vérifier si l'utilisateur possède la permission demandée
    const hasPermission = await user.hasPermission(options.permission)

    // Refuser l'accès si la permission n'est pas accordée
    // Refuser l'accès si la permission n'est pas accordée
    if (!hasPermission) 
    {
      // Afficher une réponse HTTP 403 (Accès interdit).
      return response.status(403).send({
        message: 'Vous ne disposez pas des autorisations nécessaires.'
      })
    }
    // Autoriser l'accès
    await next()
  }
}