import env from '#start/env'
import { defineConfig, transports } from '@adonisjs/mail'
import { InferMailers } from '@adonisjs/mail/types'

const mailConfig = defineConfig({
  /**
   * Mailer par défaut
  */
  default: env.get('MAIL_MAILER'),

  /**
   * Expéditeur par défaut
  */
  from: {
    address: env.get('MAIL_FROM_ADDRESS'),
    name: env.get('MAIL_FROM_NAME'),
  },

  /**
   * Variables globales accessibles dans les templates d'e-mail
  */

  globals: {
    brandName: 'Econcept'
  },

  /**
   * Configuration des différents mailers
  */
  mailers: { 
    smtp: transports.smtp({
      host: env.get('SMTP_HOST'),
      port: Number(env.get('SMTP_PORT')),
      secure: env.get('SMTP_SECURE'),
			/**
       * Uncomment the auth block if your SMTP
       * server needs authentication
       */
       auth: {
        type: 'login',
        user: env.get('SMTP_USERNAME'),
        pass: env.get('SMTP_PASSWORD'),
      }, 
    }),
		     
  },
})

export default mailConfig

declare module '@adonisjs/mail/types' {
  export interface MailersList extends InferMailers<typeof mailConfig> {}
}