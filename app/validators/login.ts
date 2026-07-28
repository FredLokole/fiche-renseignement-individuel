import vine, { SimpleMessagesProvider } from '@vinejs/vine'

// Schéma de validation pour la connexion (login)
const loginSchema = vine.object({

    // E-mail ou Téléphone
    login: vine.string().trim().minLength(3),

    // Mot de passe
    password: vine.string().trim().minLength(8),

})

// Création du validateur.
export const loginValidator  = vine.create(loginSchema)

// Ajoute des messages d'erreur personnalisés
loginValidator.messagesProvider = new SimpleMessagesProvider({
    
    'login.required': 'Veuillez saisir votre e-mail ou votre numéro de téléphone.',
    'login.string': 'Le champ e-mail ou téléphone est invalide.',
    'login.minLength': "L'e-mail ou le numéro de téléphone est trop court.",

    'password.required': 'Veuillez saisir votre mot de passe.',
    'password.string': 'Le mot de passe est invalide.',
    'password.minLength': 'Le mot de passe doit contenir au moins 8 caractères.',
  
})