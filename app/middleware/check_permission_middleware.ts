import type { HttpContext } from '@adonisjs/core/http'

export default class CheckPermissionMiddleware 
{
  async handle({ auth, response }: HttpContext,next: () => Promise<void>, options: { permission: string }) 
  {
    // Vérifier si l'utilisateur est connecté
    const user = auth.user

    if (!user) 
    {
      return response.redirect().toRoute('auth.login')
    }
    
    // Vérifier si l'utilisateur possède la permission demandée
    const hasPermission = await user.hasPermission(options.permission)

    // Refuser l'accès si la permission n'est pas accordée
    if (!hasPermission) 
    {
      return response.forbidden({message: 'Vous ne disposez pas des autorisations nécessaires.',})
    }
    
    // Autoriser l'accès
    await next()
  }
}