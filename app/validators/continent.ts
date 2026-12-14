import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const continentSchema = vine.object({
  name_continent: vine.string().trim().minLength(2).maxLength(50).unique({
    table: 'continents',
    column: 'name_continent',
    caseInsensitive: true,
  }),
})

const continentMessages = {
  'name_continent.required': 'Le nom du continent est obligatoire.',
  'name_continent.minLength': 'Le nom du continent doit contenir au moins 2 caractères.',
  'name_continent.maxLength': 'Le nom du continent ne peut pas dépasser 50 caractères.',
  'name_continent.database.unique': 'Ce continent existe déjà dans la base de données.',
}

export const continentValidator = vine.create(continentSchema)
continentValidator.messagesProvider = new SimpleMessagesProvider(continentMessages)

export const updateContinentValidator = vine.withMetaData<{ continentId: number }>().create(
  vine.object({
    name_continent: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(50)
      .unique({
        table: 'continents',
        column: 'name_continent',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.continentId)
        },
      }),
  })
)

updateContinentValidator.messagesProvider = new SimpleMessagesProvider(continentMessages)
