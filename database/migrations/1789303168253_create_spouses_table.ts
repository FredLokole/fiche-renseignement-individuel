import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'spouses'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('full_name_spouse', 100).notNullable()
      table.string('phone_number', 20).notNullable().unique()
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .unique()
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

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
