import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Nettoyage et mise en majuscules de la référence.
 */
const formatReference = (value: string): string => {
  return value.trim().toUpperCase()
}

/**
 * Met la première lettre en majuscule.
 */
const formatSentence = (value: string) => {
  let texte = value.toLowerCase()
  texte = texte.charAt(0).toUpperCase() + texte.slice(1)
  // Première lettre après ., ! ou ? en majuscule
  texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu, (_, ponctuation, lettre) => {
    return ponctuation + lettre.toUpperCase()
  })
  return texte
}

/**
 * =====================================================
 * VALIDATEUR AJOUT LETTRE DE MISSION
 * =====================================================
 */
const letterSchema = vine.object({
  reference: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .unique({
      table: 'letter_missions',
      column: 'reference',
      caseInsensitive: true,
    })
    .transform(formatReference),

  letter_date: vine.date(),

  objective: vine
    .string()
    .trim()
    .minLength(3)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatSentence),

  description: vine
    .string()
    .trim()
    .minLength(3)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatSentence)
    .optional(),

  expected_result: vine
    .string()
    .trim()
    .minLength(3)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatSentence),

  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),

  period_id: vine.number().positive().exists({
    table: 'periods',
    column: 'id',
  }),
})

export const letterValidator = vine.create(letterSchema)

/**
 * =====================================================
 * VALIDATEUR MODIFICATION LETTRE DE MISSION
 * =====================================================
 */
export const updateLetterValidator = vine.withMetaData<{ letterId: number }>().create(
  vine.object({
    reference: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(100)
      .unique({
        table: 'letter_missions',
        column: 'reference',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.letterId)
        },
      })
      .transform(formatReference),

    letter_date: vine.date(),

    objective: vine
      .string()
      .trim()
      .minLength(3)
      .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
      .transform(formatSentence),

    description: vine
      .string()
      .trim()
      .minLength(3)
      .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
      .transform(formatSentence)
      .optional(),

    expected_result: vine
      .string()
      .trim()
      .minLength(3)
      .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
      .transform(formatSentence),

    agent_id: vine.number().positive().exists({
      table: 'agents',
      column: 'id',
    }),

    period_id: vine.number().positive().exists({
      table: 'periods',
      column: 'id',
    }),
  })
)

const letterMessages = {
  'reference.required': 'La référence de la lettre de mission est obligatoire.',
  'reference.minLength': 'La référence doit contenir au moins 2 caractères.',
  'reference.maxLength': 'La référence ne peut pas dépasser 100 caractères.',
  'reference.database.unique': 'Cette référence existe déjà dans la base de données.',

  'letter_date.required': 'La date de la lettre de mission est obligatoire.',
  'letter_date.date': 'La date de la lettre de mission est invalide.',

  'objective.required': "L'objectif de la mission est obligatoire.",
  'objective.minLength': "L'objectif doit contenir au moins 3 caractères.",
  'objective.regex':
    "L'objectif ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.",

  'description.minLength': 'La description doit contenir au moins 3 caractères.',
  'description.regex':
    'La description ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.',

  'expected_result.required': 'Le résultat attendu est obligatoire.',
  'expected_result.minLength': 'Le résultat attendu doit contenir au moins 3 caractères.',
  'expected_result.regex':
    'Le resultat attendu ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.',

  'agent_id.required': "L'agent assigné est obligatoire.",
  'agent_id.number': "L'identifiant de l'agent est invalide.",
  'agent_id.positive': "L'identifiant de l'agent est invalide.",
  'agent_id.database.exists': "L'agent sélectionné est introuvable.",

  'period_id.required': 'La période est obligatoire.',
  'period_id.number': "L'identifiant de la période est invalide.",
  'period_id.positive': "L'identifiant de la période est invalide.",
  'period_id.database.exists': 'La période sélectionnée est introuvable.',
}

letterValidator.messagesProvider = new SimpleMessagesProvider(letterMessages)
updateLetterValidator.messagesProvider = new SimpleMessagesProvider(letterMessages)
