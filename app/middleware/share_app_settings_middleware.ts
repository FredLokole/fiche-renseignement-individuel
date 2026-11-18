import type { HttpContext } from '@adonisjs/core/http'
import AppSetting from '#models/app_setting'


export default class ShareAppSettingsMiddleware 
{
    async handle({ view }: HttpContext, next: () => Promise<void>) 
    {

        // Récupérer les paramètres de l'application
        const appSettings = await AppSetting.first()

        // Partager les paramètres avec toutes les vues Edge
        view.share({
            appSettings,
        })

        await next()
    }
}