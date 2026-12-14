import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR EXPERIENCE PROFESSIONNELLE (AJOUT & MODIFICATION)
 * =====================================================
 */

const experienceSchema = vine.object({
  // Institution précédente / Entreprise
  institution_previous: vine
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
        .replace(/(^|[\s'’-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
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

  // Fonction / Poste occupé
  position_held: vine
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
        .replace(/(^|[\s'’-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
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
  localization_previous: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s,-]+[A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      const motsMinuscules = ['de', 'des', 'du', 'et', 'la', 'le', 'les', 'en', 'au', 'aux', 'pour']
      return (
        value
          .toLowerCase()
          // Majuscule après un espace, un tiret ou une virgule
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
      )
    }),

  // Date de début
  start_date: vine.date().beforeOrEqual('today'),

  // Date de fin
  end_date: vine.date(),

  // Motif de départ
  reason_for_leaving: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(255)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s'’-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      // Transforme tout en minuscules
      // Exemple : FIN DE STAGE devient fin de stage
      const texte = value.toLowerCase()
      // met uniquement la première lettre en majuscule
      // Exemple : Fin de stage
      return texte.charAt(0).toUpperCase() + texte.slice(1)
    }),

  // Agent associé
  agent_id: vine.number().positive().exists({
    table: 'agents',
    column: 'id',
  }),
})

export const experienceValidator = vine.create(experienceSchema)
export const updateExperienceValidator = vine.create(experienceSchema)

const experienceMessages = {
  'institution_previous.required': "L'institution précédente est obligatoire.",
  'institution_previous.string': "L'institution précédente doit être une chaîne de caractères.",
  'institution_previous.minLength': "L'institution précédente doit contenir au moins 2 caractères.",
  'institution_previous.maxLength': "L'institution précédente ne peut pas dépasser 150 caractères.",
  'institution_previous.regex':
    'L’institution précédente ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.',

  'position_held.required': 'La fonction occupée est obligatoire.',
  'position_held.string': 'La fonction occupée doit être une chaîne de caractères.',
  'position_held.minLength': 'La fonction occupée doit contenir au moins 2 caractères.',
  'position_held.maxLength': 'La fonction occupée ne peut pas dépasser 150 caractères.',
  'position_held.regex':
    'La fonction occupée ne doit contenir que des lettres, des espaces, des tirets, des virgules ou des apostrophes.',

  'localization_previous.required': 'La localisation précédente est obligatoire.',
  'localization_previous.string': 'La localisation précédente doit être une chaîne de caractères.',
  'localization_previous.minLength':
    'La localisation précédente doit contenir au moins 2 caractères.',
  'localization_previous.maxLength':
    'La localisation précédente ne peut pas dépasser 150 caractères.',
  'localization_previous.regex':
    'La localisation ne doit contenir que des lettres, des espaces, des tirets, des virgules ou des apostrophes.',

  'start_date.required': 'La date de début est obligatoire.',
  'start_date.date': 'La date de début est invalide.',
  'start_date.date.beforeOrEqual': "La date de début doit être antérieure ou égale à aujourd'hui.",
  'date.beforeOrEqual': "La date de début doit être antérieure ou égale à aujourd'hui.",

  'end_date.required': 'La date de fin est obligatoire.',
  'end_date.date': 'La date de fin est invalide.',

  'reason_for_leaving.required': 'Le motif de départ est obligatoire.',
  'reason_for_leaving.string': 'Le motif de départ doit être une chaîne de caractères.',
  'reason_for_leaving.minLength': 'Le motif de départ doit contenir au moins 2 caractères.',
  'reason_for_leaving.maxLength': 'Le motif de départ ne peut pas dépasser 255 caractères.',
  'reason_for_leaving.regex':
    'Le motif de départ ne doit contenir que des lettres, des espaces, des tirets ou des apostrophes.',

  'agent_id.required': "L'agent associé est obligatoire.",
  'agent_id.number': "L'identifiant de l'agent est invalide.",
  'agent_id.positive': "L'identifiant de l'agent est invalide.",
  'agent_id.database.exists': "L'agent sélectionné est introuvable.",
}

experienceValidator.messagesProvider = new SimpleMessagesProvider(experienceMessages)
updateExperienceValidator.messagesProvider = new SimpleMessagesProvider(experienceMessages)
