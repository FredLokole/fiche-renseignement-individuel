import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agent_countries'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      // Date de visite du pays par l'agent
      table.date('visit_date').notNullable()
      // Motif de la visite du pays par l'agent (optionnel)
      table.string('purpose', 255).nullable()

      // Table de liaison entre les agents et les pays visités
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('agents.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      // Table de liaison entre les agents et les pays visités
      table
        .integer('country_id')
        .unsigned()
        .notNullable()
        .references('countries.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

      // Empêche d'associer deux fois le même agent au même pays à la même date de visite
      table.unique(['agent_id', 'country_id', 'visit_date'])

      // Date de création et de mise à jour des enregistrements
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
