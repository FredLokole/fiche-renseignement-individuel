import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT PARENT
 * =====================================================
 */

// Vérifie les données nécessaires à l'enregistrement d'un parent.
const parentSchema = vine.object({
    // Nom complet du parent.
    full_name_parent: vine.string().trim().minLength(3).maxLength(100).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    }),

    // Un agent peut avoir un Père et une Mère.
    type_parent: vine.enum(['Père', 'Mère',]),

    // Statut actuel du parent.
    status_parent: vine.enum(['Vivant', 'Décédé']),

    // Vérifie que l'agent associé existe dans la base de données.
    agent_id: vine.number().positive().exists({
        table: 'agents',
        column: 'id',
    }),
})

// Crée le validateur utilisé par ParentController.store().
export const parentValidator = vine.create(parentSchema)

// Crée le validateur utilisé par ParentController.update().
// Les mêmes règles sont appliquées aux données modifiées.
export const updateParentValidator = vine.create(parentSchema)

// Définit les messages affichés dans le formulaire en cas d'erreur.
const parentMessages = {

    'full_name_parent.required': 'Le nom complet du parent est obligatoire.',
    'full_name_parent.string': 'Le nom complet du parent doit être une chaîne de caractères.',
    'full_name_parent.minLength': 'Le nom complet doit contenir au moins 3 caractères.',
    'full_name_parent.maxLength': 'Le nom complet ne peut pas dépasser 100 caractères.',
    'full_name_parent.regex': 'Le nom complet du superviseur ne doit contenir que des lettres et des espaces.',

    'type_parent.required': 'Le type de parent est obligatoire.',
    'type_parent.enum': 'Le type de parent doit être Père ou Mère.',

    'status_parent.required': 'Le statut du parent est obligatoire.',
    'status_parent.enum': 'Le statut doit être Vivant ou Décédé.',

    'agent_id.required': "L'agent associé est obligatoire.",
    'agent_id.number': "L'identifiant de l'agent est invalide.",
    'agent_id.positive': "L'identifiant de l'agent est invalide.",
    'agent_id.database.exists': "L'agent sélectionné est introuvable.",
}

// Configure les messages du formulaire d'ajout.
parentValidator.messagesProvider = new SimpleMessagesProvider(parentMessages)

// Configure les messages du formulaire de modification.
updateParentValidator.messagesProvider = new SimpleMessagesProvider(parentMessages)
