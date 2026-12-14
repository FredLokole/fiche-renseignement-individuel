import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agents'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')

      // Identité & État civil
      table.string('last_name', 50).notNullable()
      table.string('middle_name', 50).notNullable()
      table.string('first_name', 50).notNullable()
      table.string('place_of_birth', 50).notNullable()
      table.date('date_of_birth').notNullable()
      table.string('gender', 20).notNullable()
      table.string('marital_status', 30).notNullable()

      // Coordonnées & Photo
      table.string('phone_number', 20).nullable().unique()
      table.string('email', 100).nullable().unique()
      table.string('address', 150).notNullable()
      table.string('photo', 255).nullable()

      // ============================================
      // CLES ETRANGERES
      // ============================================

      // SUPERVISEUR HIÉRARCHIQUE
      table
        .integer('supervisor_id')
        .unsigned()
        .nullable()
        .references('hierarchical_supervisors.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // SECTEUR D'ORIGINE
      table
        .integer('sector_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('sectors')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // NATIONALITÉ
      table
        .integer('nationality_id')
        .unsigned()
        .notNullable()
        .references('nationalities.id')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Traçabilité (Créé par / Modifié par)
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      table
        .integer('updated_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Dates de création et mise à jour
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
