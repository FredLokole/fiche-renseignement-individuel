// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT TERRITOIRE
 * =====================================================
*/

// Schéma de validation d'ajout pour territoire
const territoireSchema = vine.object({
  name_territory: vine.string().trim().minLength(3).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'territories',
      column: 'name_territory',
      caseInsensitive: true,
    })
    .transform((value) => {
      return value
        .toLowerCase()
        .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
    }),

  province_id: vine.number().positive().exists({
    table: 'provinces',
    column: 'id',
  }),
})


// Création du validateur d'ajout
export const territoireValidator = vine.create(territoireSchema)

// Ajoute des messages d'erreur personnalisés
territoireValidator.messagesProvider = new SimpleMessagesProvider
({
    'name_territory.required': 'Le nom du territoire est obligatoire.',
    'name_territory.minLength': 'Le nom du territoire doit contenir au moins 3 caractères.',
    'name_territory.maxLength': 'Le nom du territoire ne peut pas dépasser 50 caractères.',
    'name_territory.regex': 'Le nom du territoire ne doit contenir que des lettres, des espaces ou des tirets.',
    'name_territory.database.unique': 'Ce territoire existe déjà dans la base de données.',

    'province_id.required': 'La province est obligatoire.',
    'province_id.number': 'La province sélectionnée est invalide.',
    'province_id.positive': 'La province sélectionnée est invalide.',
    'province_id.database.exists': 'La province sélectionnée est introuvable.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION TERRITOIRE
 * =====================================================
*/

// Schéma de validation de modification pour territoire
export const updateTerritoireValidator = vine
  .withMetaData<{ territoryId: number }>()
  .create(vine.object({
    name_territory: vine.string().trim().minLength(3).maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
      .unique({
        table: 'territories',
        column: 'name_territory',
        caseInsensitive: true,

        // On ignore le territoire actuellement modifié
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.territoryId)
        },
      })
      .transform((value) => {
        return value
          .toLowerCase()
          .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
            return separateur + lettre.toUpperCase()
          })
      }),

    province_id: vine.number().positive().exists({
      table: 'provinces',
      column: 'id',
    }),
  }))

updateTerritoireValidator.messagesProvider = new SimpleMessagesProvider({
  'name_territory.required': 'Le nom du territoire est obligatoire.',
  'name_territory.minLength': 'Le nom du territoire doit contenir au moins 3 caractères.',
  'name_territory.maxLength': 'Le nom du territoire ne peut pas dépasser 50 caractères.',
  'name_territory.regex': 'Le nom du territoire ne doit contenir que des lettres, des espaces ou des tirets.',
  'name_territory.database.unique': 'Ce territoire existe déjà dans la base de données.',

  'province_id.required': 'La province est obligatoire.',
  'province_id.number': 'La province sélectionnée est invalide.',
  'province_id.positive': 'La province sélectionnée est invalide.',
  'province_id.database.exists': 'La province sélectionnée est introuvable.',

})
