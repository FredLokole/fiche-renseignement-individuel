import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'letter_missions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('reference', 100).notNullable().unique()
      table.date('letter_date').notNullable()
      table.text('objective').notNullable()
      table.text('description').nullable()
      table.text('expected_result').notNullable()

      // Relation avec agents
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('agents.id')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')
      // Relation avec periods
      table
        .integer('period_id')
        .unsigned()
        .notNullable()
        .references('periods.id')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Utilisateur ayant créé la lettre
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant modifié la lettre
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
