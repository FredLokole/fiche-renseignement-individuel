import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'parents'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Identifiant unique du parent.
      table.increments('id').notNullable()

      // Informations sur le parent.
      table.string('full_name_parent', 100).notNullable()
      table.string('type_parent', 15).notNullable()
      table.string('status_parent', 12).notNullable()

      // Agent auquel le parent est rattaché.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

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

      // CONTRAINTE
      // Un agent ne peut avoir qu'un seul parent pour chaque type
      // (un seul Père et une seule Mère).
      table.unique(['agent_id', 'type_parent'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
