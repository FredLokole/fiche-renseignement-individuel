import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT CONJOINT
 * =====================================================
 */

// Schéma de validation pour l'ajout d'un conjoint
const spouseSchema = vine.object({
    // Nom complet du conjoint
    full_name_spouse: vine.string().trim().minLength(3).maxLength(100).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
        .transform((value) => {
            return value
                .toLowerCase()
                .split(' ')
                .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
                .join(' ')
        }),

    // Numéro de téléphone unique
    phone_number: vine.string().trim().minLength(9).maxLength(20).regex(/^(\+243|0)?(8|9)\d{8}$/)
        .unique({table: 'spouses', column: 'phone_number', caseInsensitive: true,}),

    // Agent associé (un agent ne peut avoir qu'un seul conjoint)
    agent_id: vine.number().positive()
        .exists({
            table: 'agents',
            column: 'id',
        })
        .unique({
            table: 'spouses',
            column: 'agent_id',
        }),
})

// Validateur pour l'ajout
export const spouseValidator = vine.create(spouseSchema)

/**
 * =====================================================
 * VALIDATEUR MODIFICATION CONJOINT
 * =====================================================
 */

// Schéma de validation pour la modification d'un conjoint
export const updateSpouseValidator = vine
    .withMetaData<{ spouseId: number }>()
    .create(
        vine.object({
            full_name_spouse: vine.string().trim().minLength(3).maxLength(100).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
                .transform((value) => {
                    return value
                        .toLowerCase()
                        .split(' ')
                        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
                        .join(' ')
                }),

            phone_number: vine.string().trim().minLength(9).maxLength(20).regex(/^(\+243|0)?(8|9)\d{8}$/)
                .unique({
                    table: 'spouses',
                    column: 'phone_number',
                    caseInsensitive: true,
                    filter: (db, _value, field) => {
                        db.whereNot('id', field.meta.spouseId)
                    },
                }),

            agent_id: vine.number().positive()
                .exists({
                    table: 'agents',
                    column: 'id',
                })
                .unique({
                    table: 'spouses',
                    column: 'agent_id',
                    filter: (db, _value, field) => {
                        db.whereNot('id', field.meta.spouseId)
                    },
                }),
        })
    )

// Messages d'erreur personnalisés en français
const spouseMessages = {
    'full_name_spouse.required': 'Le nom complet du conjoint est obligatoire.',
    'full_name_spouse.string': 'Le nom complet du conjoint doit être une chaîne de caractères.',
    'full_name_spouse.minLength': 'Le nom complet du conjoint doit contenir au moins 3 caractères.',
    'full_name_spouse.maxLength': 'Le nom complet du conjoint ne peut pas dépasser 100 caractères.',
    'full_name_spouse.regex': 'Le nom complet du conjoint ne doit contenir que des lettres et des espaces.',

    'phone_number.required': 'Le numéro de téléphone est obligatoire.',
    'phone_number.string': 'Le numéro de téléphone doit être une chaîne de caractères.',
    'phone_number.minLength': 'Le numéro de téléphone doit contenir au moins 9 chiffres.',
    'phone_number.maxLength': 'Le numéro de téléphone ne peut pas dépasser 20 chiffres.',
    'phone_number.regex': 'Le numéro de téléphone est invalide.',
    'phone_number.unique': 'Ce numéro de téléphone est déjà utilisé par un autre conjoint.',
    'phone_number.database.unique': 'Ce numéro de téléphone est déjà utilisé par un autre conjoint.',

    'agent_id.required': "L'agent associé est obligatoire.",
    'agent_id.number': "L'identifiant de l'agent est invalide.",
    'agent_id.positive': "L'identifiant de l'agent est invalide.",
    'agent_id.database.exists': "L'agent sélectionné est introuvable.",
    'agent_id.unique': 'Cet agent a déjà un conjoint enregistré.',
    'agent_id.database.unique': 'Cet agent a déjà un conjoint enregistré.',
}

spouseValidator.messagesProvider = new SimpleMessagesProvider(spouseMessages)
updateSpouseValidator.messagesProvider = new SimpleMessagesProvider(spouseMessages)