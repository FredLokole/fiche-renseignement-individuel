import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Fonction de formatage pour le type de situation administrative.
 */
const formatTypeSituation = (value: string) => {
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
    'à',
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
}

/**
 * =====================================================
 * VALIDATEUR AJOUT SITUATION ADMINISTRATIVE
 * =====================================================
 */
const situationSchema = vine.object({
  type_situation: vine.string().trim().minLength(2).maxLength(100).transform(formatTypeSituation),

  reference: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^(AR|DEC|NOT)-[0-9]{3}\/[0-9]{4}$|^(arr[eê]t[eé]|d[eé]cision) [0-9]{3}$/i)
    .unique({
      table: 'situation_administratives',
      column: 'reference',
      caseInsensitive: true,
    })
    .transform((value) => {
      // AR-001/2025, DEC-045/2025, NOT-012/2025
      if (/^(ar|dec|not)-[0-9]{3}\/[0-9]{4}$/i.test(value)) {
        return value.toUpperCase()
      }

      // Arrêté 001 / arrete 001 / arrêté 001
      if (/^arr[eê]t[eé] [0-9]{3}$/i.test(value)) {
        const number = value.split(' ')[1]
        return `Arrêté ${number}`
      }

      // Décision 045 / decision 045 / décision 045
      if (/^d[eé]cision [0-9]{3}$/i.test(value)) {
        const number = value.split(' ')[1]
        return `Décision ${number}`
      }

      return value
    }),

  acte_date: vine.date(),

  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),

  structure_id: vine.number().positive().exists({
    table: 'structures',
    column: 'id',
  }),

  function_id: vine.number().positive().exists({
    table: 'functions',
    column: 'id',
  }),

  grade_id: vine.number().positive().exists({
    table: 'grades',
    column: 'id',
  }),
})

export const situationValidator = vine.create(situationSchema)

/**
 * =====================================================
 * VALIDATEUR MODIFICATION SITUATION ADMINISTRATIVE
 * =====================================================
 */
export const updateSituationValidator = vine.withMetaData<{ situationId: number }>().create(
  vine.object({
    type_situation: vine.string().trim().minLength(2).maxLength(100).transform(formatTypeSituation),

    reference: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(100)
      .regex(/^(AR|DEC|NOT)-[0-9]{3}\/[0-9]{4}$|^(arr[eê]t[eé]|d[eé]cision) [0-9]{3}$/i)
      .unique({
        table: 'situation_administratives',
        column: 'reference',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.situationId)
        },
      })
      .transform((value) => {
        // AR-001/2025, DEC-045/2025, NOT-012/2025
        if (/^(ar|dec|not)-[0-9]{3}\/[0-9]{4}$/i.test(value)) {
          return value.toUpperCase()
        }

        // Arrêté 001 / arrete 001 / arrêté 001
        if (/^arr[eê]t[eé] [0-9]{3}$/i.test(value)) {
          const number = value.split(' ')[1]
          return `Arrêté ${number}`
        }

        // Décision 045 / decision 045 / décision 045
        if (/^d[eé]cision [0-9]{3}$/i.test(value)) {
          const number = value.split(' ')[1]
          return `Décision ${number}`
        }

        return value
      }),

    acte_date: vine.date(),

    agent_id: vine.number().positive().exists({
      table: 'agents',
      column: 'id',
    }),

    structure_id: vine.number().positive().exists({
      table: 'structures',
      column: 'id',
    }),

    function_id: vine.number().positive().exists({
      table: 'functions',
      column: 'id',
    }),

    grade_id: vine.number().positive().exists({
      table: 'grades',
      column: 'id',
    }),
  })
)

const situationMessages = {
  'type_situation.required': 'Le type de situation administrative est obligatoire.',
  'type_situation.minLength': 'Le type de situation doit contenir au moins 2 caractères.',
  'type_situation.maxLength': 'Le type de situation ne peut pas dépasser 100 caractères.',

  'reference.required': "La référence de l'acte est obligatoire.",
  'reference.minLength': 'La référence doit contenir au moins 2 caractères.',
  'reference.maxLength': 'La référence ne peut pas dépasser 100 caractères.',
  'reference.regex':
    'Format invalide. Exemples : AR-001/2025, DEC-045/2025, NOT-012/2025, arrete 001 ou decision 045.',
  'reference.database.unique': 'Cette référence existe déjà dans la base de données.',

  'acte_date.required': "La date de l'acte est obligatoire.",
  'acte_date.date': "La date de l'acte est invalide.",

  'agent_id.required': "L'agent est obligatoire.",
  'agent_id.number': "L'agent sélectionné est invalide.",
  'agent_id.positive': "L'agent sélectionné est invalide.",
  'agent_id.database.exists': "L'agent sélectionné est introuvable.",

  'structure_id.required': 'La structure est obligatoire.',
  'structure_id.number': 'La structure sélectionnée est invalide.',
  'structure_id.positive': 'La structure sélectionnée est invalide.',
  'structure_id.database.exists': 'La structure sélectionnée est introuvable.',

  'function_id.required': 'La fonction est obligatoire.',
  'function_id.number': 'La fonction sélectionnée est invalide.',
  'function_id.positive': 'La fonction sélectionnée est invalide.',
  'function_id.database.exists': 'La fonction sélectionnée est introuvable.',

  'grade_id.required': 'Le grade est obligatoire.',
  'grade_id.number': 'Le grade sélectionné est invalide.',
  'grade_id.positive': 'Le grade sélectionné est invalide.',
  'grade_id.database.exists': 'Le grade sélectionné est introuvable.',
}

situationValidator.messagesProvider = new SimpleMessagesProvider(situationMessages)
updateSituationValidator.messagesProvider = new SimpleMessagesProvider(situationMessages)
