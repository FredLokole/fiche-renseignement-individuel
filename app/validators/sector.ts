// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT TERRITOIRE
 * =====================================================
*/

// Schéma de validation d'ajout pour territoire
const sectorSchema = vine.object({
  name_sector: vine.string().trim().minLength(3).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'sectors',
      column: 'name_sector',
      caseInsensitive: true,
    })
    .transform((value) => {
      return value
        .toLowerCase()
        .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
    }),

  territory_id: vine.number().positive().exists({
    table: 'territories',
    column: 'id',
  }),
})


// Création du validateur d'ajout
export const sectorValidator = vine.create(sectorSchema)

// Ajoute des messages d'erreur personnalisés
sectorValidator.messagesProvider = new SimpleMessagesProvider
({
    'name_sector.required': 'Le nom du secteur est obligatoire.',
    'name_sector.minLength': 'Le nom du secteur doit contenir au moins 3 caractères.',
    'name_sector.maxLength': 'Le nom du secteur ne peut pas dépasser 50 caractères.',
    'name_sector.regex': 'Le nom du secteur ne doit contenir que des lettres, des espaces ou des tirets.',
    'name_sector.database.unique': 'Ce secteur existe déjà dans la base de données.',

    'territory_id.required': 'Le territoire est obligatoire.',
    'territory_id.number': 'Le territoire sélectionnée est invalide.',
    'territory_id.positive': 'Le territoire sélectionnée est invalide.',
    'territory_id.database.exists': 'Le territoire sélectionnée est introuvable.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION TERRITOIRE
 * =====================================================
*/

// Schéma de validation de modification pour territoire
export const updateSectorValidator = vine
  .withMetaData<{ sectorId: number }>()
  .create(vine.object({
    name_sector: vine.string().trim().minLength(3).maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
      .unique({
        table: 'sectors',
        column: 'name_sector',
        caseInsensitive: true,

        // On ignore le secteur actuellement modifié
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.sectorId)
        },
      })
      .transform((value) => {
        return value
          .toLowerCase()
          .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
            return separateur + lettre.toUpperCase()
          })
      }),

    territory_id: vine.number().positive().exists({
      table: 'territories',
      column: 'id',
    }),
  }))

updateSectorValidator.messagesProvider = new SimpleMessagesProvider({
  'name_sector.required': 'Le nom du secteur est obligatoire.',
  'name_sector.minLength': 'Le nom du secteur doit contenir au moins 3 caractères.',
  'name_sector.maxLength': 'Le nom du secteur ne peut pas dépasser 50 caractères.',
  'name_sector.regex': 'Le nom du secteur ne doit contenir que des lettres, des espaces ou des tirets.',
  'name_sector.database.unique': 'Ce secteur existe déjà dans la base de données.',

  'territory_id.required': 'Le territoire est obligatoire.',
  'territory_id.number': 'Le territoire sélectionné est invalide.',
  'territory_id.positive': 'Le territoire sélectionné est invalide.',
  'territory_id.database.exists': 'Le territoire sélectionné est introuvable.',

})
