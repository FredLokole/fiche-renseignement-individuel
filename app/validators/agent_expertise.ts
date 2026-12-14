import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const agentExpertiseSchema = vine.object({
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),
  domain_id: vine.number().positive().exists({
    table: 'domain_expertises',
    column: 'id',
  }),

  level_expertise: vine.enum([
    'Débutant(e)',
    'Junior',
    'Intermédiaire',
    'Avancé',
    'Senior',
    'Expert',
  ]),
  years_experience: vine.number().min(0).max(80),
})

export const agentExpertiseValidator = vine.create(agentExpertiseSchema)
export const updateAgentExpertiseValidator = vine.create(agentExpertiseSchema)

const agentExpertiseMessages = {
  'agent_id.required': 'L’agent est obligatoire.',
  'agent_id.number': 'L’identifiant de l’agent est invalide.',
  'agent_id.positive': 'L’identifiant de l’agent est invalide.',
  'agent_id.database.exists': 'L’agent sélectionné est introuvable.',

  'domain_id.required': 'Le domaine d’expertise est obligatoire.',
  'domain_id.number': 'L’identifiant du domaine est invalide.',
  'domain_id.positive': 'L’identifiant du domaine est invalide.',
  'domain_id.database.exists': 'Le domaine sélectionné est introuvable.',

  'level_expertise.required': 'Le niveau d’expertise est obligatoire.',
  'level_expertise.enum': 'Le niveau d’expertise est invalide.',

  'years_experience.required': 'Les années d’expérience sont obligatoires.',
  'years_experience.number': 'Les années d’expérience doivent être un nombre.',
  'years_experience.min': 'Les années d’expérience ne peuvent pas être négatives.',
  'years_experience.max': 'Les années d’expérience ne peuvent pas dépasser 80.',
}

agentExpertiseValidator.messagesProvider = new SimpleMessagesProvider(agentExpertiseMessages)
updateAgentExpertiseValidator.messagesProvider = new SimpleMessagesProvider(agentExpertiseMessages)
