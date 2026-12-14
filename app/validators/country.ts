import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const countrySchema = vine.object({
  name_country: vine.string().trim().minLength(2).maxLength(100).unique({
    table: 'countries',
    column: 'name_country',
    caseInsensitive: true,
  }),
  continent_id: vine.number().positive().exists({
    table: 'continents',
    column: 'id',
  }),
})

const countryMessages = {
  'name_country.required': 'Le nom du pays est obligatoire.',
  'name_country.minLength': 'Le nom du pays doit contenir au moins 2 caractères.',
  'name_country.maxLength': 'Le nom du pays ne peut pas dépasser 100 caractères.',
  'name_country.database.unique': 'Ce pays existe déjà dans la base de données.',

  'continent_id.required': 'Le continent est obligatoire.',
  'continent_id.number': 'L’identifiant du continent est invalide.',
  'continent_id.positive': 'L’identifiant du continent est invalide.',
  'continent_id.database.exists': 'Le continent sélectionné est introuvable.',
}

export const countryValidator = vine.create(countrySchema)
countryValidator.messagesProvider = new SimpleMessagesProvider(countryMessages)

export const updateCountryValidator = vine.withMetaData<{ countryId: number }>().create(
  vine.object({
    name_country: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(100)
      .unique({
        table: 'countries',
        column: 'name_country',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.countryId)
        },
      }),
    continent_id: vine.number().positive().exists({
      table: 'continents',
      column: 'id',
    }),
  })
)

updateCountryValidator.messagesProvider = new SimpleMessagesProvider(countryMessages)
