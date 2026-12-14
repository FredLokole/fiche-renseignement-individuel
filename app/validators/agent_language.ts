import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const agentLanguageSchema = vine.object({
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),
  language_id: vine.number().positive().exists({
    table: 'languages',
    column: 'id',
  }),

  level_language: vine.enum([
    'Maternel',
    'Courant',
    'Débutant(e)',
    'Élémentaire',
    'Intermédiaire',
    'Avancé',
    'Bilingue',
    'Professionnel',
  ]),
})

export const agentLanguageValidator = vine.create(agentLanguageSchema)
export const updateAgentLanguageValidator = vine.create(agentLanguageSchema)

const agentLanguageMessages = {
  'agent_id.required': 'L’agent associé est obligatoire.',
  'agent_id.number': 'L’identifiant de l’agent est invalide.',
  'agent_id.positive': 'L’identifiant de l’agent est invalide.',
  'agent_id.database.exists': 'L’agent sélectionné est introuvable.',

  'language_id.required': 'La langue est obligatoire.',
  'language_id.number': 'L’identifiant de la langue est invalide.',
  'language_id.positive': 'L’identifiant de la langue est invalide.',
  'language_id.database.exists': 'La langue sélectionnée est introuvable.',

  'level_language.required': 'Le niveau de langue est obligatoire.',
  'level_language.enum': 'Le niveau de langue est invalide.',
}

agentLanguageValidator.messagesProvider = new SimpleMessagesProvider(agentLanguageMessages)
updateAgentLanguageValidator.messagesProvider = new SimpleMessagesProvider(agentLanguageMessages)
