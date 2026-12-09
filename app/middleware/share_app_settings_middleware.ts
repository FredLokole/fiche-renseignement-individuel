import type { HttpContext } from '@adonisjs/core/http'
import AppSetting from '#models/app_setting'
import UserPreference from '#models/user_preference'

export default class ShareAppSettingsMiddleware 
{
    async handle({ view, auth }: HttpContext, next: () => Promise<void>) 
    {
        
        // =====================================================
        // PARAMÈTRES GÉNÉRAUX DE L'APPLICATION
        // =====================================================

        // Récupérer les paramètres généraux
        const appSettings = await AppSetting.first()

        // =====================================================
        // PRÉFÉRENCES PERSONNELLES DE L'UTILISATEUR
        // =====================================================

        // Initialiser les préférences à null
        let userPreferences = null

        // Vérifier si un utilisateur est connecté
        if (auth.user) 
        {
            // Récupérer ses préférences personnelles
            userPreferences = await UserPreference.query().where('userId', auth.user.id).first()
        }
    
        // =====================================================
        // PARTAGE AVEC LES VUES EDGE
        // =====================================================

        view.share({
            appSettings,
            userPreferences,
        })

        await next()
    }
}