import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Fonction de formatage pour les phrases (majuscule en début de phrase).
 */
const formatSentence = (value?: string | null): string => {
  if (!value) return ''
  let texte = value.trim().toLowerCase()
  texte = texte.charAt(0).toUpperCase() + texte.slice(1)
  texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu, (_, ponctuation, lettre) => {
    return ponctuation + lettre.toUpperCase()
  })
  return texte
}

/**
 * Fonction de formatage pour le libellé du critère (première lettre en majuscule).
 */
const formatLabel = (value: string): string => {
  const val = value.trim()
  return val.charAt(0).toLocaleUpperCase('fr-FR') + val.slice(1)
}

/**
 * =====================================================
 * VALIDATEUR AJOUT CRITERE D'EVALUATION
 * =====================================================
 */
const criterionSchema = vine.object({
  label_criterion: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .unique({
      table: 'criteria_evaluations',
      column: 'label_criterion',
      caseInsensitive: true,
    })
    .transform(formatLabel),

  maximum_score: vine.number().positive().min(0.01).max(999.99),

  weighting: vine.number().min(0).max(100),

  description: vine
    .string()
    .trim()
    .minLength(3)
    .optional()
    .nullable()
    .transform((value) => (value ? formatSentence(value) : null)),
})

export const criterionValidator = vine.create(criterionSchema)

const criterionMessages = {
  'label_criterion.required': 'Le libellé du critère est obligatoire.',
  'label_criterion.string': 'Le libellé du critère doit être une chaîne de caractères.',
  'label_criterion.minLength': 'Le libellé du critère doit contenir au moins 2 caractères.',
  'label_criterion.maxLength': 'Le libellé du critère ne peut pas dépasser 100 caractères.',
  'label_criterion.database.unique': "Ce critère d'évaluation existe déjà dans la base de données.",

  'maximum_score.required': 'La note maximale est obligatoire.',
  'maximum_score.number': 'La note maximale doit être un nombre valide.',
  'maximum_score.positive': 'La note maximale doit être strictement supérieure à zéro.',
  'maximum_score.min': 'La note maximale doit être supérieure à zéro.',
  'maximum_score.max': 'La note maximale ne peut pas dépasser 999.99.',

  'weighting.required': 'La pondération est obligatoire.',
  'weighting.number': 'La pondération doit être un nombre valide.',
  'weighting.min': 'La pondération ne peut pas être inférieure à 0.',
  'weighting.max': 'La pondération ne peut pas dépasser 100%.',

  'description.string': 'La description doit être une chaîne de caractères.',
  'description.minLength': 'La description doit contenir au moins 3 caractères.',
}

criterionValidator.messagesProvider = new SimpleMessagesProvider(criterionMessages)

/**
 * =====================================================
 * VALIDATEUR MODIFICATION CRITERE D'EVALUATION
 * =====================================================
 */
export const updateCriterionValidator = vine.withMetaData<{ criterionId: number }>().create(
  vine.object({
    label_criterion: vine
      .string()
      .trim()
      .minLength(2)
      .maxLength(100)
      .unique({
        table: 'criteria_evaluations',
        column: 'label_criterion',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.criterionId)
        },
      })
      .transform(formatLabel),

    maximum_score: vine.number().positive().min(0.01).max(999.99),

    weighting: vine.number().min(0).max(100),

    description: vine
      .string()
      .trim()
      .minLength(3)
      .optional()
      .nullable()
      .transform((value) => (value ? formatSentence(value) : null)),
  })
)

updateCriterionValidator.messagesProvider = new SimpleMessagesProvider(criterionMessages)
