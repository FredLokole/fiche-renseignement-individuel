import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'user_preferences'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Identifiant de la préférence
      table.increments('id')

      // Utilisateur auquel appartiennent ces préférences
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .unique()
        .references('users.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

      // =====================================================
      // APPARENCE
      // =====================================================

      // light, dark ou system
      table.string('theme', 20).notNullable().defaultTo('system')

      // =====================================================
      // LANGUE
      // =====================================================

      // fr ou en
      table.string('language', 10).notNullable().defaultTo('fr')

      // =====================================================
      // AFFICHAGE DES DONNÉES
      // =====================================================

      // Nombre d'éléments affichés par page
      table.integer('items_per_page').notNullable().defaultTo(10)

      // Format des dates
      // DD/MM/YYYY ou YYYY-MM-DD
      table.string('date_format', 20).notNullable().defaultTo('DD/MM/YYYY')

      // =====================================================
      // FUSEAU HORAIRE
      // =====================================================

      table.string('timezone', 50).notNullable().defaultTo('Africa/Kinshasa')

      // =====================================================
      // PAGE D'ACCUEIL
      // =====================================================

      // Page affichée après la connexion
      table.string('dashboard_page', 100).notNullable().defaultTo('dashboard')

      // Dates de création et de modification
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
