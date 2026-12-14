import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agent_expertises'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('level_expertise', 30).notNullable()
      table.integer('years_experience').unsigned().notNullable()

      // Table de liaison entre les agents et les domaines d'expertise
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('agents.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      table
        .integer('domain_id')
        .unsigned()
        .notNullable()
        .references('domain_expertises.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

      // Empêche d'associer deux fois le même agent au même domaine d'expertise
      table.unique(['agent_id', 'domain_id'])

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
