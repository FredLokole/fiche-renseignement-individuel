// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT PROVINCE
 * =====================================================
*/

// Schéma de validation d'ajout pour province
const provinceSchema = vine.object({
  name_province: vine.string().trim().minLength(3).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'provinces',
      column: 'name_province',
      caseInsensitive: true,
    })
    .transform((value) => {
        return value
        .toLowerCase()
        .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
            return separateur + lettre.toUpperCase()
        })
    })
})


// Création du validateur d'ajout
export const provinceValidator = vine.create(provinceSchema)

// Ajoute des messages d'erreur personnalisés
provinceValidator.messagesProvider = new SimpleMessagesProvider({
  'name_province.required': "Le nom de la province est obligatoire.",
  'name_province.minLength': "Le nom de la province doit contenir au moins 3 caractères.",
  'name_province.maxLength': "Le nom de la province ne peut pas dépasser 50 caractères.",
  'name_province.regex': "Le nom de la province ne doit contenir que des lettres, des espaces ou des tirets.",
  'name_province.database.unique': 'Cette province existe déjà dans la base de données.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION PROVINCE
 * =====================================================
*/

// Schéma de validation de modification pour province
export const updateProvinceValidator = vine
  .withMetaData<{ provinceId: number }>()
  .create(vine.object({name_province: vine.string().trim().minLength(3).maxLength(50)
        .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
        .unique({
          table: 'provinces',
          column: 'name_province',
          caseInsensitive: true,

          // On ignore la province actuellement modifiée
          filter: (db, _value, field) => {
            db.whereNot('id', field.meta.provinceId)
          },
        })
        .transform((value) => {
            return value
            .toLowerCase()
            .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
                return separateur + lettre.toUpperCase()
            })
        })
    })
  )

updateProvinceValidator.messagesProvider = new SimpleMessagesProvider({
  'name_province.required': "Le nom de la province est obligatoire.",
  'name_province.minLength': "Le nom de la province doit contenir au moins 3 caractères.",
  'name_province.maxLength': "Le nom de la province ne peut pas dépasser 50 caractères.",
  'name_province.regex': "Le nom de la province ne doit contenir que des lettres, des espaces ou des tirets.",
  'name_province.database.unique': 'Cette province existe déjà dans la base de données.',
}) 
