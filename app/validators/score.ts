import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT ET MODIFICATION NOTE EVALUATION
 * =====================================================
 */
const scoreSchema = vine.object({
  evaluation_id: vine.number().positive().exists({
    table: 'evaluations',
    column: 'id',
  }),

  criterion_id: vine.number().positive().exists({
    table: 'criteria_evaluations',
    column: 'id',
  }),

  value: vine.number().min(0).max(999.99),
})

export const scoreValidator = vine.create(scoreSchema)
export const updateScoreValidator = vine.create(scoreSchema)

const scoreMessages = {
  'evaluation_id.required': "L'évaluation est obligatoire.",
  'evaluation_id.number': "L'identifiant de l'évaluation est invalide.",
  'evaluation_id.positive': "L'identifiant de l'évaluation est invalide.",
  'evaluation_id.database.exists': "L'évaluation sélectionnée est introuvable.",

  'criterion_id.required': "Le critère d'évaluation est obligatoire.",
  'criterion_id.number': "L'identifiant du critère est invalide.",
  'criterion_id.positive': "L'identifiant du critère est invalide.",
  'criterion_id.database.exists': 'Le critère sélectionné est introuvable.',

  'value.required': 'La note est obligatoire.',
  'value.number': 'La note doit être un nombre valide.',
  'value.min': 'La note ne peut pas être inférieure à 0.',
  'value.max': 'La note ne peut pas dépasser 999.99.',
}

scoreValidator.messagesProvider = new SimpleMessagesProvider(scoreMessages)
updateScoreValidator.messagesProvider = new SimpleMessagesProvider(scoreMessages)
