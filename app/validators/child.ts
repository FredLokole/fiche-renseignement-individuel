import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR ENFANT (AJOUT ET MODIFICATION)
 * =====================================================
 */

// Schéma de validation des données d'un enfant
const childSchema = vine.object({
    // Nom complet de l'enfant
    full_name_child: vine.string().trim().minLength(3).maxLength(100).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
        .transform((value) => {
            return value
                .toLowerCase()
                .split(' ')
                .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
                .join(' ')
        }),

    // Date de naissance de l'enfant
    date_birth_child: vine.date().beforeOrEqual('today'),

    // Statut de l'enfant (Légitime, Adopté(e), etc.)
    status_child: vine.enum(['Légitime', 'Naturel(le)', 'Adopté(e)', 'Reconnu(e)', 'Sous tutelle']),

    // Observations éventuelles (facultatif)
    observation_child: vine.string().trim().maxLength(255).optional(),

    // Agent associé
    agent_id: vine.number().positive().exists({
        table: 'agents',
        column: 'id',
    }),
})

// Validateurs pour l'ajout et la modification
export const childValidator = vine.create(childSchema)
export const updateChildValidator = vine.create(childSchema)

// Messages d'erreur personnalisés en français
const childMessages = {
    'full_name_child.required': "Le nom complet de l'enfant est obligatoire.",
    'full_name_child.string': "Le nom complet de l'enfant doit être une chaîne de caractères.",
    'full_name_child.minLength': "Le nom complet de l'enfant doit contenir au moins 3 caractères.",
    'full_name_child.maxLength': "Le nom complet de l'enfant ne peut pas dépasser 100 caractères.",
    'full_name_child.regex': "Le nom complet de l'enfant ne doit contenir que des lettres et des espaces.",

    'date_birth_child.required': "La date de naissance de l'enfant est obligatoire.",
    'date_birth_child.date': "La date de naissance est invalide.",
    'date_birth_child.date.beforeOrEqual': "La date de naissance doit être antérieure ou égale à aujourd'hui.",
    'date.beforeOrEqual': "La date de naissance doit être antérieure ou égale à aujourd'hui.",

    'status_child.required': "Le statut de l'enfant est obligatoire.",
    'status_child.enum': 'Le statut doit être Légitime, Naturel, Adopté(e), Reconnu(e) ou Sous tutelle.',

    'observation_child.maxLength': "L'observation ne peut pas dépasser 255 caractères.",

    'agent_id.required': "L'agent associé est obligatoire.",
    'agent_id.number': "L'identifiant de l'agent est invalide.",
    'agent_id.positive': "L'identifiant de l'agent est invalide.",
    'agent_id.database.exists': "L'agent sélectionné est introuvable.",
}

childValidator.messagesProvider = new SimpleMessagesProvider(childMessages)
updateChildValidator.messagesProvider = new SimpleMessagesProvider(childMessages)