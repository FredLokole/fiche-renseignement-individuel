import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'app_settings'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      // ============================================
      // IDENTITÉ DE L'APPLICATION
      // ============================================
      table.string('app_name', 100).notNullable().defaultTo('SIGRI v2.0')
      table
        .string('full_name', 150)
        .notNullable()
        .defaultTo('Système Intrégé de Gestion des Renseignements Individuels')
      table.string('acronym', 30).notNullable().defaultTo('SIGRI')
      table.text('description').nullable()
      table.string('logo', 255).nullable()

      // ============================================
      // INFORMATIONS INSTITUTIONNELLES
      // ============================================
      table.string('institution_name', 150).nullable()
      table.string('institution_address', 255).nullable()
      table.string('institution_email', 100).nullable()
      table.string('institution_phone', 20).nullable()
      table.string('website', 150).nullable()

      // Utilisateur ayant modifié le parametre
      table
        .integer('updated_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
