import vine, { SimpleMessagesProvider } from '@vinejs/vine'

// On crée une règle de validation personnalisée appelée passwordConfirmationRule.
// vine.createRule() permet de créer une nouvelle règle qui sera utilisée dans un validateur.
const passwordConfirmationRule = vine.createRule((value, _, field) => {
    // On vérifie si la valeur du champ actuel est différente
    // de la valeur du champ "password".
    // Ici, "value" représente le champ "password_confirmation".
    // field.parent contient toutes les données envoyées dans le formulaire.
    if (value !== field.parent.password) {
        // Si les deux mots de passe sont différents,
        // on signale une erreur de validation.
        field.report(
            // Message d'erreur qui sera affiché à l'utilisateur.
            'Les deux mots de passe ne correspondent pas.',
            // Nom (ou code) de la règle qui a échoué.
            // "confirmed" est simplement un identifiant de cette erreur.
            'confirmed',
            // On indique le champ qui contient l'erreur.
            field
        )
    }
})

// Schéma de validation pour la réintialisation de mot de passe (reset_password)
const resetPasswordSchema = vine.object({

    // Nouveau mot de passe.
    password: vine.string().trim().minLength(8).maxLength(100).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/),

    password_confirmation: vine.string().trim().use(passwordConfirmationRule())

})

// Création du validateur.
export const resetPasswordValidator  = vine.create(resetPasswordSchema)

// Ajoute des messages d'erreur personnalisés
resetPasswordValidator.messagesProvider = new SimpleMessagesProvider({
    
    // Password
    'password.required': "Veuillez saisir votre nouveau mot de passe.",
    'password.minLength': "Le mot de passe doit contenir au moins 8 caractères.",
    'password.maxLength': "Le mot de passe ne peut pas dépasser 100 caractères.",
    'password.regex': "Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre.",

    // Password_confirmation
    'password_confirmation.required': 'Veuillez confirmer votre mot de passe.'
    
})