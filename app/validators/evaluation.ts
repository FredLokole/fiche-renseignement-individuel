import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Met la première lettre en majuscule si texte présent.
 */
const formatEvaluation = (value: string) => {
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
 * VALIDATEUR AJOUT EVALUATION
 * =====================================================
 */
const evaluationSchema = vine.object({
  letter_id: vine.number().positive().exists({
    table: 'letter_missions',
    column: 'id',
  }),

  evaluation_date: vine.date(),

  results_obtained: vine
    .string()
    .trim()
    .minLength(3)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatEvaluation)
    .optional(),

  observation: vine
    .string()
    .trim()
    .minLength(3)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatEvaluation)
    .optional(),
})

export const evaluationValidator = vine.create(evaluationSchema)
export const updateEvaluationValidator = vine.create(evaluationSchema)

const evaluationMessages = {
  'letter_id.required': 'La lettre de mission est obligatoire.',
  'letter_id.number': "L'identifiant de la lettre de mission est invalide.",
  'letter_id.positive': "L'identifiant de la lettre de mission est invalide.",
  'letter_id.database.exists': 'La lettre de mission sélectionnée est introuvable.',

  'evaluation_date.required': "La date de l'évaluation est obligatoire.",
  'evaluation_date.date': "La date de l'évaluation est invalide.",

  'rating.minLength': 'La mention doit contenir au moins 3 caractères.',
  'rating.maxLength': 'La mention ne peut pas dépasser 25 caractères.',
  'rating.regex':
    'La mention ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.',

  'results_obtained.minLength': 'Les résultats obtenus doivent contenir au moins 3 caractères.',
  'results_obtained.regex':
    'Les resultat obtenus ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.',

  'observation.minLength': "L'observation doit contenir au moins 3 caractères.",
  'observation.regex':
    "L'observation ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.",
}

evaluationValidator.messagesProvider = new SimpleMessagesProvider(evaluationMessages)
updateEvaluationValidator.messagesProvider = new SimpleMessagesProvider(evaluationMessages)
