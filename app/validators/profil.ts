import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Schéma de validation pour l'inscription (singup)
 */
const ProfilSchema = vine.object({
  // Nom (facultative)
  name: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    })
    .optional(),

  bio: vine
    .string()
    .trim()
    .maxLength(500)
    .transform((value) => {
      return value
        .toLowerCase()
        .split(' ')
        .map((mot) => mot.charAt(0).toUpperCase() + mot.slice(1))
        .join(' ')
    })
    .optional(),

  // Liens Sociaux (facultative)
  facebook: vine.string().trim().url().maxLength(255).optional(),

  whatsapp: vine.string().trim().url().maxLength(255).optional(),

  github: vine.string().trim().url().maxLength(255).optional(),

  linkedin: vine.string().trim().url().maxLength(255).optional(),

  avatar: vine.file({ size: '2mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] }).optional(),
})

// Création du validateur
export const updateProfilValidator = vine.create(ProfilSchema)

// Ajoute des messages d'erreur personnalisés
updateProfilValidator.messagesProvider = new SimpleMessagesProvider({
  // Name
  'name.minLength': 'Le nom doit contenir au moins 3 caractères.',
  'name.maxLength': 'Le nom ne peut pas dépasser 50 caractères.',
  'name.regex': "Le nom d'utilisateur ne doit contenir que des lettres et des espaces.",

  // Bio
  'bio.maxLength': 'La biographie ne peut pas dépasser 500 caractères.',

  // Facebook
  'facebook.url': "L'adresse Facebook n'est pas valide.",
  'facebook.maxLength': "L'adresse Facebook est trop longue.",

  // Whatsapp
  'whatsapp.url': "L'adresse Whatsapp n'est pas valide.",
  'whatsapp.maxLength': "L'adresse WhatsApp est trop longue.",

  // Github
  'github.url': "L'adresse GitHub n'est pas valide.",
  'github.maxLength': "L'adresse GitHub est trop longue.",

  // Linkedin
  'linkedin.url': "L'adresse LinkedIn n'est pas valide.",
  'linkedin.maxLength': "L'adresse LinkedIn est trop longue.",

  // Avatar
  'avatar.file': "L'avatar doit être un fichier image valide.",
  'file.size': "L'avatar ne doit pas dépasser 2 Mo.",
  'file.extname': "L'avatar doit être au format JPG, JPEG, PNG ou WEBP.",
})
