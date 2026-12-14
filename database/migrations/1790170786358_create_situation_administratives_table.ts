import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'situation_administratives'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Clé primaire
      table.increments('id')
      // Type de situation administrative
      table.string('type_situation', 100).notNullable()
      // Référence de l'acte administratif
      table.string('reference', 100).notNullable().unique()
      // Date de l'acte administratif
      table.date('acte_date').notNullable()

      // Agent auquel la situation administrative est rattaché.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Structure concernée
      table
        .integer('structure_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('structures')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')
      // Fonction exercée
      table
        .integer('function_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('functions')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')
      // Grade de l'agent
      table
        .integer('grade_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('grades')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Utilisateur ayant créé la situation administrative
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant effectué la dernière modification
      table
        .integer('updated_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Dates de création et de modification
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
