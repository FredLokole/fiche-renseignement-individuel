import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

import AppSetting from '#models/app_setting'
import UserPreference from '#models/user_preference'

export default class ShareAppSettingsMiddleware 
{
    async handle({ view, auth }: HttpContext, next: () => Promise<void>) 
    {

        // =====================================================
        // PARAMÈTRES GÉNÉRAUX DE L'APPLICATION
        // =====================================================

        const appSettings = await AppSetting.first()

        // =====================================================
        // PRÉFÉRENCES PERSONNELLES DE L'UTILISATEUR
        // =====================================================

        let userPreferences = null

        if (auth.user) 
        {
            userPreferences = await UserPreference.query().where('userId', auth.user.id).first()
        }

        // =====================================================
        // FONCTION DE FORMATAGE DES DATES
        // =====================================================

        const formatUserDate = (date: DateTime | Date | null | undefined,  includeTime : boolean = true): string => 
        {

            // Vérifier que la date existe
            if (!date) 
            {
                return '—'
            }

            const luxonDate = date instanceof Date ? DateTime.fromJSDate(date): date

            // Récupérer le fuseau horaire choisi
            const timezone = userPreferences?.timezone || 'Africa/Kinshasa'

            // Récupérer le format de date choisi
            const dateFormat = userPreferences?.dateFormat || 'DD/MM/YYYY'

            // Déterminer le format Luxon
            const format = dateFormat === 'YYYY-MM-DD' ? (includeTime ? 'yyyy-LL-dd HH:mm' : 'yyyy-LL-dd') 
            : (includeTime ? 'dd/LL/yyyy HH:mm' : 'dd/LL/yyyy')

            // Appliquer le fuseau horaire et formater la date
            return luxonDate.setZone(timezone).toFormat(format)
        }

        // =====================================================
        // PARTAGE AVEC LES VUES EDGE
        // =====================================================

        view.share({
            appSettings,
            userPreferences,
            formatUserDate,
        })

        await next()
    }
}