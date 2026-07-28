// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

// Création d'une règle de validation personnalisée appelée "emailOrPhoneRule"
const emailOrPhoneRule = vine.createRule
// Fonction qui sera exécutée pendant la validation
((_, __, field) => 
{
  // Vérifie si le champ email ET le champ phone_number sont tous les deux absents
  if (!field.parent.email && !field.parent.phone_number) 
  {
    // Signale une erreur de validation
    field.report
    (
      // Message affiché à l'utilisateur
      'Vous devez renseigner une adresse e-mail ou un numéro de téléphone.',
      // Nom (identifiant) de cette erreur de validation
      'email_or_phone',
      // Indique à VineJS sur quel champ afficher cette erreur
      field
    )
  }
}, 
// Options de la règle
{ 
  // La règle sera exécutée même si le champ est vide
  implicit: true  
})

/**
 * Schéma de validation pour l'inscription (singup)
*/
const signupSchema = vine.object({
  // Nom et prénom
  username: vine.string().trim().minLength(3).maxLength(50).regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/).transform((value) => {
    return value
      .toLowerCase()
      .split(' ')
      .map(
        (mot) => mot.charAt(0).toUpperCase() + mot.slice(1)
      )
      .join(' ')
  }),

  // Adresse e-mail (facultative)
  email: vine.string().trim().toLowerCase().email().maxLength(254).unique({table: 'users', column: 'email',}).optional(),

  // Numéro de téléphone (facultatif)
  phone_number: vine.string().trim().minLength(9).maxLength(20).regex(/^(\+243|0)?(8|9)\d{8}$/).unique
  ({table: 'users', column: 'phone_number',}).optional().use(emailOrPhoneRule()),

  // Mot de passe
  password: vine.string().trim().minLength(8).maxLength(100).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),

  // Rôle
  role: vine.enum(['Administrateur', 'Utilisateur', 'Agent']),
})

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
    'email.database.unique': "Cette adresse e-mail est déjà utilisée.",
  
    // Téléphone
    'phone_number.minLength': "Le numéro de téléphone doit contenir au moins 9 chiffres.",
    'phone_number.maxLength': "Le numéro de téléphone ne peut pas dépasser 20 chiffres.",
    'phone_number.regex': "Le numéro de téléphone est invalide.",
    'phone_number.unique': "Ce numéro de téléphone est déjà utilisé.",
    'phone_number.database.unique': "Ce numéro de téléphone est déjà utilisé.",

    // Email ou téléphone
    'email_or_phone': "Vous devez renseigner une adresse e-mail ou un numéro de téléphone.",
  
})
