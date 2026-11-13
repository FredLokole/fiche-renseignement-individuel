/*
|--------------------------------------------------------------------------
| Préparation des données du formulaire de modification d'un agent
|--------------------------------------------------------------------------
|
| Objectifs :
| - Convertir les chaînes numériques en nombres.
| - Transformer les chaînes vides en undefined.
| - Conserver endDate vide sous forme undefined.
| - Conserver les dates sous leur format HTML YYYY-MM-DD.
| - Préserver les tableaux et les objets imbriqués.
|
*/

const numericFields = ['id', 'sectorId', 'nationalityId', 'supervisorId', 'yearStudy',]

// =====================================================
// NORMALISER UN OBJET ET SES DONNÉES IMBRIQUÉES
// =====================================================
function normalizeObject(data: Record<string, any>): Record<string, any> 
{

    const normalized: Record<string, any> = {}

    for (const [key, value] of Object.entries(data)) 
    {

        // 1. Transformer les chaînes vides en undefined
        if (typeof value === 'string' && value.trim() === '') 
        {
            normalized[key] = undefined
            continue
        }
        

        // 2. Convertir les champs numériques
        if (numericFields.includes(key) && typeof value === 'string') 
        {

            const numberValue = Number(value)

            normalized[key] = Number.isFinite(numberValue) ? numberValue : value

            continue
        }

        // 3. Traiter les tableaux et leurs objets imbriqués
        if (Array.isArray(value)) {

            normalized[key] = value.map((item) => {

                if (item !== null && typeof item === 'object' && !Array.isArray(item)) 
                {
                    return normalizeObject(item)
                }

                return item
            })

            continue
        }

        // 4. Traiter les objets imbriqués
        if (value !== null && typeof value === 'object' &&Object.getPrototypeOf(value) === Object.prototype) 
        {
            normalized[key] = normalizeObject(value)
            continue
        }

        // 5. Conserver les autres valeurs
        normalized[key] = value
    }

    return normalized
}

// =====================================================
// EXPORTATION
// =====================================================

export function normalizeAgentDetails(data: Record<string, any>) {
    return normalizeObject(data)
}
