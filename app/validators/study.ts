import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR ÉTUDES FAITES (AJOUT & MODIFICATION)
 * =====================================================
 */

const studySchema = vine.object({
  // Domaine d'études (ex: Informatique, Droit, Médecine)
  field_of_study: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s'’-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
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
    }),

  // Niveau d'études (ex: Primaire, Secondaire, Graduat, Licence, Master, Doctorat)
  level: vine.enum([
    'Primaire',
    'Secondaire',
    'Humanités',
    'Graduat',
    'Licence',
    'Master',
    'Doctorat',
    'Autres',
  ]),

  // Établissement / Université / Institut
  institution_name: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s'’-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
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
    }),

  // Localisation / Ville / Pays
  location_study: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s,-]+[A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      const motsMinuscules = ['de', 'des', 'du', 'et', 'la', 'le', 'les', 'en', 'au', 'aux', 'pour']
      return value
        .toLowerCase()
        .replace(/(^|[\s,-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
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
    }),

  // Titre ou diplôme obtenu (ex: Diplôme d'État, Licencié, Master)
  title_obtained: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s'’-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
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
    }),

  // Année d'études / d'obtention
  year_study: vine
    .number()
    .min(1950)
    .max(new Date().getFullYear() + 1),

  // Agent associé
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),
})

export const studyValidator = vine.create(studySchema)
export const updateStudyValidator = vine.create(studySchema)

const studyMessages = {
  'field_of_study.required': "Le domaine d'études est obligatoire.",
  'field_of_study.string': "Le domaine d'études doit être une chaîne de caractères.",
  'field_of_study.minLength': "Le domaine d'études doit contenir au moins 2 caractères.",
  'field_of_study.maxLength': "Le domaine d'études ne peut pas dépasser 100 caractères.",
  'field_of_study.regex':
    "Le domaine d'études ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.",

  'level.required': "Le niveau d'études est obligatoire.",
  'level.enum': "Le niveau d'études sélectionné est invalide.",

  'institution_name.required': "L'établissement d'études est obligatoire.",
  'institution_name.string': "L'établissement doit être une chaîne de caractères.",
  'institution_name.minLength': "L'établissement doit contenir au moins 2 caractères.",
  'institution_name.maxLength': "L'établissement ne peut pas dépasser 150 caractères.",
  'institution_name.regex':
    "L'établissement ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.",

  'location_study.required': "La localisation de l'établissement est obligatoire.",
  'location_study.string': 'La localisation doit être une chaîne de caractères.',
  'location_study.minLength': 'La localisation doit contenir au moins 2 caractères.',
  'location_study.maxLength': 'La localisation ne peut pas dépasser 150 caractères.',
  'location_study.regex':
    'La localisation ne doit contenir que des lettres, des espaces, des tirets, des virgules ou des apostrophes.',

  'title_obtained.required': 'Le titre ou diplôme obtenu est obligatoire.',
  'title_obtained.string': 'Le titre ou diplôme doit être une chaîne de caractères.',
  'title_obtained.minLength': 'Le titre ou diplôme doit contenir au moins 2 caractères.',
  'title_obtained.maxLength': 'Le titre ou diplôme ne peut pas dépasser 50 caractères.',
  'title_obtained.regex':
    'Le titre ou diplôme ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.',

  'year_study.required': "L'année d'études est obligatoire.",
  'year_study.number': "L'année d'études doit être un nombre valide.",
  'year_study.min': "L'année d'études doit être supérieure ou égale à 1950.",
  'year_study.max': "L'année d'études indiquée est invalide.",

  'agent_id.required': "L'agent associé est obligatoire.",
  'agent_id.number': "L'identifiant de l'agent est invalide.",
  'agent_id.positive': "L'identifiant de l'agent est invalide.",
  'agent_id.database.exists': "L'agent sélectionné est introuvable.",
}

studyValidator.messagesProvider = new SimpleMessagesProvider(studyMessages)
updateStudyValidator.messagesProvider = new SimpleMessagesProvider(studyMessages)
