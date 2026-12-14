import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'professional_experiences'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('institution_previous', 150).notNullable()
      table.string('position_held', 150).notNullable()
      table.string('localization_previous', 150).notNullable()
      table.date('start_date').notNullable()
      table.date('end_date').notNullable()
      table.string('reason_for_leaving', 255).notNullable()

      // Pour éviter de saisir exactement deux fois la même expérience pour le même agent, tu peux créer
      // une contrainte unique composée.
      table.unique(['agent_id', 'institution_previous', 'position_held', 'start_date'])

      // Agent auquel l'expérience professionnelle est rattaché.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('RESTRICT')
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
