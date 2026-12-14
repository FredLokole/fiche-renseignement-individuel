import vine, { SimpleMessagesProvider } from '@vinejs/vine'

// =====================================================
// OUTILS DE NORMALISATION
// =====================================================

function formatTitleCase(value: string): string {
  const exceptions = [
    'de',
    'du',
    'des',
    'la',
    'le',
    'les',
    'au',
    'aux',
    'à',
    'en',
    'et',
    'ou',
    'un',
    'une',
    'dans',
    'par',
    'pour',
    'sur',
    'avec',
    'sans',
  ]

  const acronyms = ['rdc']

  return value
    .trim()
    .toLocaleLowerCase('fr-FR')
    .replace(/\bV(?=\s*\.?\d)/gi, 'v')
    .replace(/\p{L}[\p{L}\p{M}]*/gu, (word, offset, text) => {
      // Vérifier si c'est le premier mot
      const isFirstWord = !/\p{L}/u.test(text.slice(0, offset))

      // Conserver les versions en minuscules
      if (/^v(?=\s*\.?\d)/i.test(text.slice(offset))) {
        return 'v'
      }

      // Conserver les sigles en majuscules
      if (acronyms.includes(word)) {
        return word.toUpperCase()
      }

      // Conserver les mots de liaison en minuscules
      if (exceptions.includes(word) && !isFirstWord) {
        return word
      }

      // Première lettre en majuscule
      return word.charAt(0).toLocaleUpperCase('fr-FR') + word.slice(1)
    })
}

function formatDescription(value: string): string {
  let texte = value.toLowerCase()
  texte = texte.charAt(0).toUpperCase() + texte.slice(1)
  // Première lettre après ., ! ou ? en majuscule
  texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu, (_, ponctuation, lettre) => {
    return ponctuation + lettre.toUpperCase()
  })
  return texte
}

function formatInstitutionPhone(value: string): string {
  // Supprimer les espaces et les caractères de séparation
  let phone = value.replace(/[\s().-]/g, '')

  // Remplacer le préfixe national 0 par +243
  if (phone.startsWith('0')) {
    phone = '+243' + phone.slice(1)
  }

  // Ajouter + devant 243 si nécessaire
  else if (phone.startsWith('243')) {
    phone = '+' + phone
  }

  return phone
}

function formatWebsite(value: string): string {
  let website = value.trim().toLowerCase()

  // Ajouter HTTPS si aucun protocole n'est renseigné
  if (!/^https?:\/\//i.test(website)) {
    website = `https://${website}`
  }

  return website
}

// =====================================================
// VALIDATION DE LA MODIFICATION DES INFORMATIONS GÉNÉRALES
// =====================================================

const updateAppSettingSchema = vine.object({
  // Nom court de l'application
  appName: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(100)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform((value) => {
      return value.toUpperCase().replace(/\bV(?=\d|\.)/g, 'v')
    }),

  // Nom complet de l'application
  fullName: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform((value) => formatTitleCase(value)),

  // Sigle
  acronym: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(30)
    .regex(/^[\p{L}\p{N}]+$/u)
    .transform((value) => value.toUpperCase()),

  // Description de l'application
  description: vine
    .string()
    .trim()
    .minLength(10)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform(formatDescription)
    .optional(),

  // =================================================
  // LOGO DE L'APPLICATION
  // =================================================
  logo: vine.file({ size: '2mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] }).optional(),

  removeLogo: vine.string().optional(),

  // Nom de l'institution
  institutionName: vine
    .string()
    .trim()
    .minLength(10)
    .maxLength(150)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .optional()
    .transform((value) => formatTitleCase(value)),

  // 	Adresse de l'institution
  institutionAddress: vine
    .string()
    .trim()
    .minLength(5)
    .maxLength(255)
    .regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u)
    .transform((value) => formatTitleCase(value))
    .optional(),

  // Adresse électronique
  institutionEmail: vine.string().trim().toLowerCase().email().maxLength(100).optional(),

  // Numéro de téléphone
  institutionPhone: vine
    .string()
    .trim()
    .minLength(9)
    .maxLength(20)
    .regex(/^(?:(?:\+?243)|0)(?:[\s().-]*\d){9}$/)
    .transform((value) => formatInstitutionPhone(value))
    .optional(),

  // Site web
  website: vine
    .string()
    .trim()
    .url()
    .maxLength(150)
    .transform((value) => formatWebsite(value))
    .optional(),
})

// Creer un validateur
export const updateAppSettingValidator = vine.create(updateAppSettingSchema)

// Message personnalié
const appSettingsMessages = {
  // Nom de l'application
  'appName.required': "Le nom de l'application est obligatoire.",
  'appName.minLength': "Le nom de l'application doit contenir au moins 2 caractères.",
  'appName.maxLength': 'Le nom ne peut pas dépasser 100 caractères.',
  'appName.regex': "Le nom de l'application contient des caractères non autorisés.",

  // Nom complet de l'application
  'fullName.required': "Le nom complet de l'application est obligatoire.",
  'fullName.minLength': 'Le nom complet doit contenir au moins 3 caractères.',
  'fullName.maxLength': 'Le nom complet ne doit pas dépasser 150 caractères.',
  'fullName.regex': 'Le nom complet contient des caractères non autorisés.',

  // Sigle de l'application
  'acronym.required': "Le sigle de l'application est obligatoire.",
  'acronym.minLength': 'Le sigle doit contenir au moins 2 caractères.',
  'acronym.maxLength': 'Le sigle ne peut pas dépasser 30 caractères.',
  'acronym.regex': 'Le sigle ne doit contenir que des lettres et des chiffres.',

  // Description de l'application
  'description.minLength': 'La description doit contenir au moins 10 caractères.',
  'description.regex': 'La description contient des caractères non autorisés.',

  // Nom de l'institution
  'institutionName.minLength': "Le nom de l'institution doit contenir au moins 10 caractères.",
  'institutionName.maxLength': "Le nom de l'institution ne doit pas dépasser 150 caractères.",
  'institutionName.regex': "Le nom de l'institution contient des caractères non autorisés.",

  // Adresse de l'institution
  'institutionAddress.minLength': "L'adresse de l'institution doit contenir au moins 5 caractères.",
  'institutionAddress.maxLength': "L'adresse de l'institution ne doit pas dépasser 255 caractères.",
  'institutionAddress.regex': "L'adresse de l'institution contient des caractères non autorisés.",

  // Adresse électronique
  'institutionEmail.email': 'Veuillez saisir une adresse e-mail institutionnelle valide.',
  'institutionEmail.maxLength': "L'adresse e-mail ne doit pas dépasser 100 caractères.",

  // Numéro de téléphone
  'institutionPhone.minLength': 'Le numéro de téléphone doit contenir au moins 9 chiffres.',
  'institutionPhone.maxLength': 'Le numéro de téléphone ne peut pas dépasser 20 chiffres.',
  'institutionPhone.regex': 'Veuillez saisir un numéro de téléphone valide au format RDC (+243).',

  // Site web
  'website.url': 'Veuillez saisir une adresse de site web valide.',
  'website.maxLength': "L'adresse du site web ne doit pas dépasser 150 caractères.",

  // Logo de l'institution
  'logo.file': 'Veuillez sélectionner un fichier image valide.',
  'file.size': 'Le logo ne doit pas dépasser 2 Mo.',
  'file.extname': 'Formats acceptés : JPG, JPEG, PNG et WEBP. Taille maximale : 2 Mo.',
}

updateAppSettingValidator.messagesProvider = new SimpleMessagesProvider(appSettingsMessages)
