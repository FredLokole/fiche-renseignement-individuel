import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const domainSchema = vine.object({
  name_domain: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()-][A-Za-zÀ-ÿ0-9]+)*$/)
    .unique({
      table: 'domain_expertises',
      column: 'name_domain',
      caseInsensitive: true,
    })
    .transform((value) => value.charAt(0).toLocaleUpperCase('fr-FR') + value.slice(1)),
})

export const domainValidator = vine.create(domainSchema)

domainValidator.messagesProvider = new SimpleMessagesProvider({
  'name_domain.required': 'Le nom du domaine est obligatoire.',
  'name_domain.minLength': 'Le nom du domaine doit contenir au moins 3 caractères.',
  'name_domain.maxLength': 'Le nom du domaine ne peut pas dépasser 100 caractères.',
  'name_domain.regex': 'Le nom du domaine contient des caractères non autorisés.',
  'name_domain.database.unique': 'Ce domaine existe déjà dans la base de données.',
})

export const updateDomainValidator = vine.withMetaData<{ domainId: number }>().create(
  vine.object({
    name_domain: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(100)
      .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()-][A-Za-zÀ-ÿ0-9]+)*$/)
      .unique({
        table: 'domain_expertises',
        column: 'name_domain',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.domainId)
        },
      })
      .transform((value) => value.charAt(0).toLocaleUpperCase('fr-FR') + value.slice(1)),
  })
)

updateDomainValidator.messagesProvider = new SimpleMessagesProvider({
  'name_domain.required': 'Le nom du domaine est obligatoire.',
  'name_domain.minLength': 'Le nom du domaine doit contenir au moins 3 caractères.',
  'name_domain.maxLength': 'Le nom du domaine ne peut pas dépasser 100 caractères.',
  'name_domain.regex': 'Le nom du domaine contient des caractères non autorisés.',
  'name_domain.database.unique': 'Ce domaine existe déjà dans la base de données.',
})
