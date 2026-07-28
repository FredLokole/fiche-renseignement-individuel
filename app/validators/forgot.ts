import vine, { SimpleMessagesProvider } from '@vinejs/vine'

// Schéma de validation pour la connexion (login)
const forgotPasswordSchema  = vine.object({

    // E-mail ou Téléphone
    contact: vine.string().trim().minLength(3),

})

// Création du validateur.
export const forgotPasswordValidator  = vine.create(forgotPasswordSchema )

// Ajoute des messages d'erreur personnalisés
forgotPasswordValidator.messagesProvider = new SimpleMessagesProvider({
    
    'contact.required': 'Veuillez saisir votre e-mail ou votre numéro de téléphone.',
    'contact.string': 'Le champ e-mail ou téléphone est invalide.',
    'contact.minLength': "L'e-mail ou le numéro de téléphone est trop court.",
  
})