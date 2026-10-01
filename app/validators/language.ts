import vine, { SimpleMessagesProvider } from '@vinejs/vine'


/**
 * =====================================================
 * VALIDATEUR AJOUT LANGUE
 * =====================================================
 */
const languageSchema = vine.object({
  name_language: vine.string().trim().minLength(2).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .unique({
      table: 'languages',
      column: 'name_language',
      caseInsensitive: true,
    })
    .transform((value) => {
        return value
        .toLowerCase()
        .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
            return separateur + lettre.toUpperCase()
        })
    }),

  type_language: vine.enum(['Locale', 'Nationale', 'Internationale'])

})

export const languageValidator = vine.create(languageSchema)

/**
 * =====================================================
 * VALIDATEUR MODIFICATION LANGUE
 * =====================================================
 */
export const updateLanguageValidator = vine
  .withMetaData<{ languageId: number }>()
  .create(
    vine.object({
      name_language: vine.string().trim().minLength(2).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
        .unique({
          table: 'languages',
          column: 'name_language',
          caseInsensitive: true,
          filter: (db, _value, field) => {
            db.whereNot('id', field.meta.languageId)
          },
        })
        .transform((value) => {
            return value
            .toLowerCase()
            .replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
                return separateur + lettre.toUpperCase()
            })
        }),

      type_language: vine.enum(['Locale', 'Nationale', 'Internationale'])

    })
  )

const languageMessages = {
  'name_language.required': 'Le nom de la langue est obligatoire.',
  'name_language.string': 'Le nom de la langue doit être une chaîne de caractères.',
  'name_language.minLength': 'Le nom de la langue doit contenir au moins 2 caractères.',
  'name_language.maxLength': 'Le nom de la langue ne peut pas dépasser 50 caractères.',
  'name_language.regex': 'Le nom de la langue ne doit contenir que des lettres, des espaces ou des tirets.',
  'name_language.database.unique': 'Cette langue existe déjà dans la base de données.',

  'type_language.required': 'Le type de langue est obligatoire.',
  'type_language.enum': 'Le type de langue doit être Locale, Nationale ou Internationale.',
}

languageValidator.messagesProvider = new SimpleMessagesProvider(languageMessages)
updateLanguageValidator.messagesProvider = new SimpleMessagesProvider(languageMessages)