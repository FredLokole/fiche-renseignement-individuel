// Importe le gestionnaire des variables d'environnement (.env)
import env from '#start/env'
// Importe les fonctions permettant de créer la configuration
// et les différents types de transport (SMTP, etc.)
import { defineConfig, transports } from '@adonisjs/mail'
// Importe un type TypeScript qui permet à AdonisJS
// de connaître automatiquement les mailers disponibles.
import { type InferMailers } from '@adonisjs/mail/types'

// Crée la configuration principale du système d'envoi d'e-mails.
const mailConfig = defineConfig({
  // Définit le mailer à utiliser par défaut.
  // La valeur vient du fichier .env.
  // Exemple : MAIL_MAILER=smtp
  default: env.get('MAIL_MAILER'),

  /**
   * Expéditeur par défaut
   */
  from: {
    // Adresse e-mail qui sera utilisée comme expéditeur.
    // Exemple : no-reply@econcept.com
    address: env.get('MAIL_FROM_ADDRESS'),
    name: env.get('MAIL_FROM_NAME'),
  },

  /**
   * Variables globales accessibles dans les templates d'e-mail
   */

  globals: {
    // Variable disponible dans tous les modèles d'e-mails.
    // Tu pourras l'utiliser dans tes templates.
    // Exemple : {{ brandName }}
    brandName: 'Econcept',
  },

  /**
   * Configuration des différents mailers
   */
  mailers: {
    // Création d'un mailer SMTP.
    smtp: transports.smtp({
      // Adresse du serveur SMTP.
      // Exemple : smtp-relay.brevo.com
      host: env.get('SMTP_HOST'),
      // Port du serveur SMTP.
      // Number() convertit la chaîne en nombre.
      // Exemple : 587
      port: Number(env.get('SMTP_PORT')),
      // Indique si la connexion est sécurisée.
      // true = SSL/TLS
      // false = STARTTLS ou connexion normale
      secure: env.get('SMTP_SECURE'),
      /**
       * Authentification SMTP
       */
      auth: {
        // Type d'authentification.
        // "login" signifie utilisateur + mot de passe.
        type: 'login',
        // Nom d'utilisateur SMTP.
        // Chez Brevo c'est généralement "apikey"
        // ou l'utilisateur fourni.
        user: env.get('SMTP_USERNAME'),
        // Mot de passe SMTP ou clé API.
        pass: env.get('SMTP_PASSWORD'),
      },
    }),
  },
})

// Rend cette configuration disponible dans toute l'application.
export default mailConfig

// Étend les types de AdonisJS.
declare module '@adonisjs/mail/types' {
  // Cette interface indique à TypeScript
  // quels mailers existent dans ton projet.
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}
