import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'disciplinary_files'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Clé primaire
      table.increments('id')
      // Date d'ouverture du dossier disciplinaire
      table.date('opening_date').notNullable()
      // Grief / accusation portée contre l'agent
      table.string('charge_against', 255).notNullable()
      // Date de clôture
      table.date('closing_date').nullable()
      // Grief retenu après examen
      table.string('upheld_charges', 255).nullable()
      // Peine infligée
      table.string('penalty_imposed', 255).nullable()
      // Décision
      table.string('decision', 255).nullable()

      // Agent auquel le dossier est rattachée.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Empêcher les doublons pour un même agent
      table.unique(['agent_id', 'opening_date', 'charge_against'])

      // Utilisateur ayant créé le dossier
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant effectué la dernière modification du dossier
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
