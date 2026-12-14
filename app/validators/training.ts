import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Fonction de formatage pour les textes (Majuscule au début des mots principaux).
 */
const formatText = (value: string) => {
  const motsMinuscules = [
    'de',
    'des',
    'du',
    'd',
    'd’',
    'et',
    'l’',
    'la',
    'le',
    'les',
    'en',
    'au',
    'aux',
    'pour',
    'à',
  ]
  const valeur = value.trim()

  // Si c'est un sigle / acronyme court en majuscules (ex: ENA, ITIL, PMP, DGI)
  if (/^[A-Za-z0-9]+$/.test(valeur) && valeur.length <= 6 && valeur === valeur.toUpperCase()) {
    return valeur.toUpperCase()
  }

  return valeur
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
 * VALIDATEUR FORMATION CONTINUE (AJOUT & MODIFICATION)
 * =====================================================
 */
const trainingSchema = vine.object({
  // Catégorie de la formation (ex: Informatique, Management, Droit, Finances publiques)
  category: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatText),

  // Type de formation : séminaire, atelier, conférence, formation certifiante...
  type_training: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatText),

  // Intitulé / nom de la formation
  title: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatText),

  // Thème abordé pendant la formation (facultatif)
  theme: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .optional()
    .nullable()
    .transform((value) => (value ? formatText(value) : value)),

  // Organisme ayant organisé la formation
  organization: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatText),

  // Lieu où la formation a eu lieu (ville, pays, en ligne...)
  localization_training: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatText),
})

export const trainingValidator = vine.create(trainingSchema)
export const updateTrainingValidator = vine.create(trainingSchema)

const trainingMessages = {
  'category.required': 'La catégorie de la formation est obligatoire.',
  'category.string': 'La catégorie de la formation doit être une chaîne de caractères.',
  'category.minLength': 'La catégorie de la formation doit contenir au moins 2 caractères.',
  'category.maxLength': 'La catégorie de la formation ne peut pas dépasser 100 caractères.',
  'category.regex': 'La catégorie de la formation contient des caractères non autorisés.',

  'type_training.required': 'Le type de formation est obligatoire.',
  'type_training.string': 'Le type de formation doit être une chaîne de caractères.',
  'type_training.minLength': 'Le type de formation doit contenir au moins 2 caractères.',
  'type_training.maxLength': 'Le type de formation ne peut pas dépasser 100 caractères.',
  'type_training.regex': 'Le type de formation contient des caractères non autorisés.',

  'title.required': "L'intitulé de la formation est obligatoire.",
  'title.string': "L'intitulé de la formation doit être une chaîne de caractères.",
  'title.minLength': "L'intitulé de la formation doit contenir au moins 2 caractères.",
  'title.maxLength': "L'intitulé de la formation ne peut pas dépasser 100 caractères.",
  'title.regex': "L'intitulé de la formation contient des caractères non autorisés.",

  'theme.string': 'Le thème doit être une chaîne de caractères.',
  'theme.minLength': 'Le thème doit contenir au moins 2 caractères.',
  'theme.maxLength': 'Le thème ne peut pas dépasser 100 caractères.',
  'theme.regex': 'Le thème contient des caractères non autorisés.',

  'organization.required': "L'organisme formateur est obligatoire.",
  'organization.string': "L'organisme formateur doit être une chaîne de caractères.",
  'organization.minLength': "L'organisme formateur doit contenir au moins 2 caractères.",
  'organization.maxLength': "L'organisme formateur ne peut pas dépasser 100 caractères.",
  'organization.regex': "L'organisme formateur contient des caractères non autorisés.",

  'localization_training.required': 'Le lieu de la formation est obligatoire.',
  'localization_training.string': 'Le lieu de la formation doit être une chaîne de caractères.',
  'localization_training.minLength': 'Le lieu de la formation doit contenir au moins 2 caractères.',
  'localization_training.maxLength': 'Le lieu de la formation ne peut pas dépasser 50 caractères.',
  'localization_training.regex': 'Le lieu de la formation contient des caractères non autorisés.',
}

trainingValidator.messagesProvider = new SimpleMessagesProvider(trainingMessages)
updateTrainingValidator.messagesProvider = new SimpleMessagesProvider(trainingMessages)
