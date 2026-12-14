import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'evaluations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.date('evaluation_date').notNullable()
      // Mention générale calculée automatiquement
      table.string('rating', 25).nullable()
      table.text('results_obtained').nullable()
      table.text('observation').nullable()

      // Relation avec la lettre de mission
      table
        .integer('letter_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('letter_missions')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Utilisateur ayant créé l'évaluation
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant modifié l'évaluation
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
