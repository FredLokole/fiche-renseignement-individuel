import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agent_languages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('level_language', 30).notNullable()
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('agents.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      table
        .integer('language_id')
        .unsigned()
        .notNullable()
        .references('languages.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

      // Empêche d'associer deux fois le même agent à la même langue
      table.unique(['agent_id', 'language_id'])

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
