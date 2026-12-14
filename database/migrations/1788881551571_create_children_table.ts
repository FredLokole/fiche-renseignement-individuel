import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'children'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Identifiant unique de l'enfant.
      table.increments('id').notNullable()

      // Informations sur l'enfant.
      table.string('full_name_child', 100).notNullable()
      table.date('date_birth_child').notNullable()
      table.string('status_child', 15).notNullable()
      table.string('observation_child', 255).nullable()

      // Agent auquel l'enfant est rattaché.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Empêche de créer deux fois le même enfant pour un même agent.
      table.unique(['agent_id', 'full_name_child', 'date_birth_child'])

      // Utilisateurs responsables de la création et de la modification.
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
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Dates de traçabilité.
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
