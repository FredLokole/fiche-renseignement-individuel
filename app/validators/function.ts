import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT FONCTION
 * =====================================================
 */

const functionSchema = vine.object({
  name_function: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()-][A-Za-zÀ-ÿ0-9]+)*$/)
    .unique({
      table: 'functions',
      column: 'name_function',
      caseInsensitive: true,
    })
    .transform((value) => {
      const motsMinuscules = [
        'de',
        'des',
        'du',
        'd',
        'd’',
        'et',
        'la',
        'le',
        'les',
        'en',
        'au',
        'aux',
        'pour',
      ]
      return value
        .toLowerCase()
        .replace(/(^|[\s'’(/-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
        .split(' ')
        .map((mot, index) => {
          const motMinuscule = mot.toLowerCase()
          if (index !== 0 && motsMinuscules.includes(motMinuscule)) {
            return motMinuscule
          }
          return mot
        })
        .join(' ')
    }),
})

export const functionValidator = vine.create(functionSchema)

functionValidator.messagesProvider = new SimpleMessagesProvider({
  'name_function.required': 'Le nom de la fonction est obligatoire.',
  'name_function.minLength': 'Le nom de la fonction doit contenir au moins 3 caractères.',
  'name_function.maxLength': 'Le nom de la fonction ne peut pas dépasser 100 caractères.',
  'name_function.regex': 'Le nom de la fonction contient des caractères non autorisés.',
  'name_function.database.unique': 'Cette fonction existe déjà dans la base de données.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION FONCTION
 * =====================================================
 */

export const updateFunctionValidator = vine.withMetaData<{ functionId: number }>().create(
  vine.object({
    name_function: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(100)
      .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()-][A-Za-zÀ-ÿ0-9]+)*$/)
      .unique({
        table: 'functions',
        column: 'name_function',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.functionId)
        },
      })
      .transform((value) => {
        const motsMinuscules = [
          'de',
          'des',
          'du',
          'd',
          'd’',
          'et',
          'la',
          'le',
          'les',
          'en',
          'au',
          'aux',
          'pour',
        ]
        return value
          .toLowerCase()
          .replace(/(^|[\s'’(/-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
            return separateur + lettre.toUpperCase()
          })
          .split(' ')
          .map((mot, index) => {
            const motMinuscule = mot.toLowerCase()
            if (index !== 0 && motsMinuscules.includes(motMinuscule)) {
              return motMinuscule
            }
            return mot
          })
          .join(' ')
      }),
  })
)

updateFunctionValidator.messagesProvider = new SimpleMessagesProvider({
  'name_function.required': 'Le nom de la fonction est obligatoire.',
  'name_function.minLength': 'Le nom de la fonction doit contenir au moins 3 caractères.',
  'name_function.maxLength': 'Le nom de la fonction ne peut pas dépasser 100 caractères.',
  'name_function.regex': 'Le nom de la fonction contient des caractères non autorisés.',
  'name_function.database.unique': 'Cette fonction existe déjà dans la base de données.',
})
