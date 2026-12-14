// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

//Schéma de validation de la vérification OTP. (verify_otp)
const verifyResetOtpSchema = vine.object({
  //Code OTP saisi par l'utilisateur.
  otp: vine
    .string()
    .trim()
    .fixedLength(6)
    .regex(/^[0-9]{6}$/),
})

//Création du validateur.
export const verifyResetOtpValidator = vine.create(verifyResetOtpSchema)

// Ajoute des messages d'erreur personnalisés
verifyResetOtpValidator.messagesProvider = new SimpleMessagesProvider({
  // OTP obligatoire
  'otp.required': 'Le code OTP est obligatoire.',

  // Longueur
  'otp.fixedLength': 'Le code OTP doit contenir exactement 6 chiffres.',

  // Chiffres uniquement
  'otp.regex': 'Le code OTP doit contenir uniquement des chiffres.',
})
