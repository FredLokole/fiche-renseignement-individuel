import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR FORMATION SUIVIE PAR UN AGENT (AJOUT & MODIFICATION)
 * =====================================================
 */
const agentTrainingSchema = vine.object({
  // Agent ayant suivi la formation
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),

  // Formation continue suivie
  training_id: vine.number().positive().exists({
    table: 'training_continuous',
    column: 'id',
  }),

  // Année au cours de laquelle la formation a été suivie
  year_training: vine
    .number()
    .min(1950)
    .max(new Date().getFullYear() + 1),

  // Attestation ou certificat obtenu
  certificate_obtained: vine.boolean().optional(),
})

export const agentTrainingValidator = vine.create(agentTrainingSchema)
export const updateAgentTrainingValidator = vine.create(agentTrainingSchema)

const agentTrainingMessages = {
  'agent_id.required': "L'agent associé est obligatoire.",
  'agent_id.number': "L'identifiant de l'agent est invalide.",
  'agent_id.positive': "L'identifiant de l'agent est invalide.",
  'agent_id.database.exists': "L'agent sélectionné est introuvable.",

  'training_id.required': 'La formation continue est obligatoire.',
  'training_id.number': "L'identifiant de la formation est invalide.",
  'training_id.positive': "L'identifiant de la formation est invalide.",
  'training_id.database.exists': 'La formation continue sélectionnée est introuvable.',

  'year_training.required': "L'année de formation est obligatoire.",
  'year_training.number': "L'année de formation doit être un nombre valide.",
  'year_training.min': "L'année de formation doit être supérieure ou égale à 1950.",
  'year_training.max': "L'année de formation indiquée est invalide.",

  'certificate_obtained.boolean': 'La valeur pour le certificat obtenu est invalide.',
}

agentTrainingValidator.messagesProvider = new SimpleMessagesProvider(agentTrainingMessages)
updateAgentTrainingValidator.messagesProvider = new SimpleMessagesProvider(agentTrainingMessages)
