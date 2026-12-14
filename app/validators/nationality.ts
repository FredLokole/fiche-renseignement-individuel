// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT NATIONALITÉ
 * =====================================================
 */

// Schéma de validation d'ajout pour nationality
const nationalitySchema = vine.object({
  name_nationality: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'nationalities',
      column: 'name_nationality',
      caseInsensitive: true,
    })
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    }),
})

// Création du validateur d'ajout
export const nationalityValidator = vine.create(nationalitySchema)

// Ajoute des messages d'erreur personnalisés
nationalityValidator.messagesProvider = new SimpleMessagesProvider({
  'name_nationality.required': "Le nom d'une nationalité est obligatoire.",
  'name_nationality.minLength': "Le nom d'une nationalité doit contenir au moins 3 caractères.",
  'name_nationality.maxLength': "Le nom d'une nationalité ne peut pas dépasser 50 caractères.",
  'name_nationality.regex':
    "Le nom d'une nationalité ne doit contenir que des lettres et des espaces.",
  'name_nationality.database.unique': 'Cette nationalité existe déjà dans la base de données.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION NATIONALITÉ
 * =====================================================
 */

// Schéma de validation de modification pour nationality
export const updateNationalityValidator = vine.withMetaData<{ nationalityId: number }>().create(
  vine.object({
    name_nationality: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
      .unique({
        table: 'nationalities',
        column: 'name_nationality',
        caseInsensitive: true,

        // On ignore la nationalité actuellement modifiée
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.nationalityId)
        },
      })
      .transform((value) => {
        return value
          .toLowerCase()
          .split(' ')
          .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
          .join(' ')
      }),
  })
)

updateNationalityValidator.messagesProvider = new SimpleMessagesProvider({
  'name_nationality.required': "Le nom d'une nationalité est obligatoire.",
  'name_nationality.minLength': "Le nom d'une nationalité doit contenir au moins 3 caractères.",
  'name_nationality.maxLength': "Le nom d'une nationalité ne peut pas dépasser 50 caractères.",
  'name_nationality.regex':
    "Le nom d'une nationalité ne doit contenir que des lettres et des espaces.",
  'name_nationality.database.unique': 'Cette nationalité existe déjà dans la base de données.',
})
