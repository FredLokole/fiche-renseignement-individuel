import vine, { SimpleMessagesProvider } from '@vinejs/vine'

const agentCountrySchema = vine.object({
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),

  country_id: vine.number().positive().exists({
    table: 'countries',
    column: 'id',
  }),

  visit_date: vine.date(),

  purpose: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(255)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s'’-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      // Transforme tout en minuscules
      // Exemple : FIN DE STAGE devient fin de stage
      const texte = value.toLowerCase()
      // met uniquement la première lettre en majuscule
      // Exemple : Fin de stage
      return texte.charAt(0).toUpperCase() + texte.slice(1)
    })
    .optional(),
})

export const agentCountryValidator = vine.create(agentCountrySchema)
export const updateAgentCountryValidator = vine.create(agentCountrySchema)

const agentCountryMessages = {
  'agent_id.required': 'L’agent est obligatoire.',
  'agent_id.number': 'L’identifiant de l’agent est invalide.',
  'agent_id.positive': 'L’identifiant de l’agent est invalide.',
  'agent_id.database.exists': 'L’agent sélectionné n’existe pas.',

  'country_id.required': 'Le pays visité est obligatoire.',
  'country_id.number': 'L’identifiant du pays est invalide.',
  'country_id.positive': 'L’identifiant du pays est invalide.',
  'country_id.database.exists': 'Le pays visité sélectionné n’existe pas.',

  'visit_date.required': 'La date de la visite est obligatoire.',
  'visit_date.date': 'La date de la visite doit être une date valide.',

  'purpose.string': 'Le motif de la visite doit être une chaîne de caractères.',
  'purpose.minLength': 'Le motif de la visite doit contenir au moins 3 caractères.',
  'purpose.maxLength': 'Le motif de la visite ne peut pas dépasser 255 caractères.',
  'purpose.regex':
    'Le motif de la visite ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.',
}

agentCountryValidator.messagesProvider = new SimpleMessagesProvider(agentCountryMessages)
updateAgentCountryValidator.messagesProvider = new SimpleMessagesProvider(agentCountryMessages)
