// Importe la classe BaseSchema qui permet de créer, modifier ou supprimer des tables dans la base de données.
import { BaseSchema } from '@adonisjs/lucid/schema'

// Exporte une classe de migration qui hérite de BaseSchema.
export default class extends BaseSchema {
  // Nom de la table qui sera créée.
  protected tableName = 'users'

  // La méthode up() est exécutée lorsqu'on lance la migration.
  async up() {
    this.schema.createTable(this.tableName, (table) => {

      
      // =========================================
      // IDENTIFIANT
      // =========================================
      table.increments('id').notNullable()

      // ============================
      // INFORMATIONS DE L'UTILISATEUR
      // ============================
      table.string('username', 50).notNullable()
      table.string('email', 254).nullable().unique()
      table.string('phone_number', 20).nullable().unique()
      table.string('password', 254).notNullable()

      // =========================================
      // ÉTAT DU COMPTE
      // =========================================
      table.boolean('is_active').notNullable().defaultTo(true)

      // =====================
      // Vérification par OTP
      // =====================

      // Stocke le code OTP (par exemple : 483921).
      // Maximum 6 caractères.
      // Champ facultatif.
      table.string('otp_code').nullable()
      // Date et heure d'expiration du code OTP.
      // Après cette date, le code devient invalide.
      table.timestamp('otp_expires_at').nullable()
      // Nombre de tentatives de saisie du code OTP.
      // Valeur initiale : 0.
      table.integer('otp_attempts').notNullable().defaultTo(0)
      // Date et heure du dernier envoi du code OTP.
      // Permet par exemple de limiter les renvois de code.
      table.timestamp('otp_last_sent_at').nullable()

      // Indique si l'utilisateur a confirmé son compte.
      // false = non vérifié
      // true = vérifié
      // Valeur par défaut : false.
      table.boolean('is_verified').notNullable().defaultTo(false)


      // =========================================
      // DATES
      // =========================================

      // Date de création du compte.
      // Obligatoire.
      table.timestamp('created_at').notNullable()
      // Date de la dernière modification du compte.
      // Facultative car au moment de la création il n'y a encore aucune modification.
      table.timestamp('updated_at').nullable()
    })
  }

  // La méthode down() est exécutée lorsqu'on annule la migration.
  async down() {
    // Supprime complètement la table "users".
    this.schema.dropTable(this.tableName)
  }
}
