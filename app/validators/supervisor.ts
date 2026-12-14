// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT SUPERVISEUR
 * =====================================================
 */

// Schéma de validation d'ajout pour un superviseur
const supervisorSchema = vine.object({
  full_name: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'hierarchical_supervisors',
      column: 'full_name',
      caseInsensitive: true,
    })
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    }),

  job_title: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(100)
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    }),
})

// Création du validateur d'ajout
export const supervisorValidator = vine.create(supervisorSchema)

// Ajoute des messages d'erreur personnalisés
supervisorValidator.messagesProvider = new SimpleMessagesProvider({
  'full_name.required': 'Le nom complet du superviseur est obligatoire.',
  'full_name.minLength': 'Le nom complet du superviseur doit contenir au moins 3 caractères.',
  'full_name.maxLength': 'Le nom complet du superviseur ne peut pas dépasser 100 caractères.',
  'full_name.regex':
    'Le nom complet du superviseur ne doit contenir que des lettres et des espaces.',
  'full_name.database.unique': 'Ce superviseur existe déjà dans la base de données.',

  'job_title.required': 'La fonction du superviseur est obligatoire.',
  'job_title.minLength': 'La fonction du superviseur doit contenir au moins 3 caractères.',
  'job_title.maxLength': 'La fonction du superviseur ne peut pas dépasser 100 caractères.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION SUPERVISEUR HIÉRARCHIQUE
 * =====================================================
 */
// Schéma de validation de modification d'un superviseur
export const updateSupervisorValidator = vine.withMetaData<{ supervisorId: number }>().create(
  vine.object({
    full_name: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(100)
      .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
      .unique({
        table: 'hierarchical_supervisors',
        column: 'full_name',
        caseInsensitive: true,

        // On ignore le superviseur actuellement modifié
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.supervisorId)
        },
      })
      .transform((value) => {
        return value
          .toLowerCase()
          .split(' ')
          .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
          .join(' ')
      }),

    job_title: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(100)
      .transform((value) => {
        return value
          .toLowerCase()
          .split(' ')
          .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
          .join(' ')
      }),
  })
)

// Messages d'erreur personnalisés
updateSupervisorValidator.messagesProvider = new SimpleMessagesProvider({
  // Messages pour le nom complet
  'full_name.required': 'Le nom complet du superviseur est obligatoire.',
  'full_name.minLength': 'Le nom complet du superviseur doit contenir au moins 3 caractères.',
  'full_name.maxLength': 'Le nom complet du superviseur ne peut pas dépasser 100 caractères.',
  'full_name.regex':
    'Le nom complet du superviseur ne doit contenir que des lettres et des espaces.',
  'full_name.database.unique': 'Un superviseur avec ce nom existe déjà dans la base de données.',

  // Messages pour la fonction
  'job_title.required': 'La fonction du superviseur est obligatoire.',
  'job_title.minLength': 'La fonction du superviseur doit contenir au moins 3 caractères.',
  'job_title.maxLength': 'La fonction du superviseur ne peut pas dépasser 100 caractères.',
})
