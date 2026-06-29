// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Schéma de validation pour l'inscription (singup)
*/
const signupSchema = vine.object({
  username: vine.string().trim().minLength(3).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/).transform((value) => {
    return value
      .toLowerCase()
      .split(' ')
      .map(
        (mot) => mot.charAt(0).toUpperCase() + mot.slice(1)
      )
      .join(' ')
  }),

  email: vine.string().trim().toLowerCase().email().maxLength(254).unique({table: 'users', column: 'email',}).optional(),

  phone_number: vine.string().trim().minLength(9).maxLength(20).regex(/^\+?[0-9]{9,20}$/).unique
  ({table: 'users', column: 'phone_number',}).optional(),

  password: vine.string().minLength(8).maxLength(100).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),

  role: vine.enum(['admin', 'user', 'agent']),
})
.use(
  // Création d'une règle personnalisée
  vine.createRule((value: any, _options, field) => // value = toutes les données envoyées
  {
    // Si aucun e-mail ET aucun téléphone
    if (!value.email && !value.phone_number) 
    {
      // Retourne une erreur
      field.report
      (
        // Message d'erreur
        'Vous devez renseigner une adresse e-mail ou un numéro de téléphone.',
        // Nom de la règle
        'email_or_phone',
        // Champ concerné
        field
      )
    }

    // Retourne les données
    return value
    // Nom de la règle
  }, { name: 'email_or_phone' })()
)

// Création du validateur
export const signupValidator = vine.create(signupSchema)

// Ajoute des messages d'erreur personnalisés
signupValidator.messagesProvider = new SimpleMessagesProvider
({
    // Username
    'username.required': "Le nom d'utilisateur est obligatoire.",
    'username.minLength': "Le nom d'utilisateur doit contenir au moins 3 caractères.",
    'username.maxLength': "Le nom d'utilisateur ne peut pas dépasser 50 caractères.",
    'username.regex': "Le nom d'utilisateur ne doit contenir que des lettres et des espaces.",
  
    // Password
    'password.required': "Le mot de passe est obligatoire.",
    'password.minLength': "Le mot de passe doit contenir au moins 8 caractères.",
    'password.maxLength': "Le mot de passe ne peut pas dépasser 100 caractères.",
    'password.regex': "Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre.",

    // Role
    'role.required': "Le rôle est obligatoire.",
    'role.enum': "Le rôle sélectionné est invalide.",

    // Email
    'email.email': "Veuillez saisir une adresse e-mail valide.",
    'email.maxLength': "L'adresse e-mail ne peut pas dépasser 254 caractères.",
    'email.unique': "Cette adresse e-mail est déjà utilisée.",
  
   // Téléphone
  'phone_number.minLength': "Le numéro de téléphone doit contenir au moins 9 chiffres.",
  'phone_number.maxLength': "Le numéro de téléphone ne peut pas dépasser 20 chiffres.",
  'phone_number.regex': "Le numéro de téléphone est invalide.",
  'phone_number.unique': "Ce numéro de téléphone est déjà utilisé.",

  // Règle personnalisée Téléphone ou E-mail
  'email_or_phone': 'Vous devez renseigner une adresse e-mail ou un numéro de téléphone.',
})
