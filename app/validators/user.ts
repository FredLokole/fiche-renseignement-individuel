import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Validation de la partie inscription (login)
 */
export const signupValidator = vine.create
({
  username: vine.string().trim().minLength(3).maxLength(50).alphaNumeric(),

  email: vine.string().trim().email().maxLength(254).unique(async (db, value) => 
    {
      const user = await db.from('users').where('email', value).first()
      return !user
    }).optional(),

  phone_number: vine.string().trim().regex(/^\+?[0-9]{9,20}$/).minLength(9).maxLength(20).unique(async (db, value) => 
    {
      const user = await db.from('users').where('phone_number', value).first()
      return !user
    }).optional(),

  password: vine.string().minLength(8).maxLength(254),

  role: vine.enum(['admin', 'user', 'agent']),
})

signupValidator.messagesProvider = new SimpleMessagesProvider
({
  // Username
  'username.required': "Le nom d'utilisateur est obligatoire.",
  'username.minLength': "Le nom d'utilisateur doit contenir au moins 3 caractères.",
  'username.maxLength': "Le nom d'utilisateur ne peut pas dépasser 50 caractères.",
  'username.alphaNumeric': "Le nom d'utilisateur ne peut contenir que des lettres et des chiffres.",
  
  // Password
  'password.required': "Le mot de passe est obligatoire.",
  'password.minLength': "Le mot de passe doit contenir au moins 8 caractères.",
  'password.maxLength': "Le mot de passe ne peut pas dépasser 254 caractères.",

  // Role
  'role.required': "Le rôle est obligatoire.",
  'role.enum': "Le rôle sélectionné est invalide.",

  'email.required': "Le champ e-mail est obligatoire.",
  
   // Téléphone
  'phone_number.required': "Le champ numéro de téléphone est obligatoire.",
  'phone_number.regex': "Veuillez saisir un numéro de téléphone valide (9 à 20 chiffres)."
})
