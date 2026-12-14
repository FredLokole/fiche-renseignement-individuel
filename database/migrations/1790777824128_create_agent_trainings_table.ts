import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'agent_trainings'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('year_training').notNullable()
      table.boolean('certificate_obtained').nullable()
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('agents.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      table
        .integer('training_id')
        .unsigned()
        .notNullable()
        .references('training_continuous.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')

      // Empêche un même agent de suivre deux fois la même formation la même année
      table.unique(['agent_id', 'training_id', 'year_training'])

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
