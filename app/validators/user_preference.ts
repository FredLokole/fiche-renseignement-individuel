import vine from '@vinejs/vine'

/**
 * Validateur des préférences générales de l'utilisateur.
 *
 * Vérifie les valeurs envoyées par le formulaire
 * avant leur enregistrement en base de données.
*/
export const userPreferenceValidator = vine.create(
    
    
    vine.object({

        // Apparence
        theme: vine.enum(['light', 'dark', 'system'] as const),

        // Langue
        language: vine.enum(['fr', 'en'] as const),

        // Nombre d'éléments par page
        items_per_page: vine.enum(['10', '15', '25', '50'] as const),

        // Format des dates
        date_format: vine.enum(['DD/MM/YYYY', 'YYYY-MM-DD'] as const),

        // Fuseau horaire
        timezone: vine.enum(['Africa/Kinshasa', 'UTC', 'Europe/Paris', 'Europe/Brussels'] as const),

        // Page d'accueil
        dashboard_page: vine.enum(['dashboard', 'agents', 'notifications'] as const),
        
    })

)