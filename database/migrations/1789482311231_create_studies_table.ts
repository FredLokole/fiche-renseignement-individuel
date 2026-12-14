import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'studies'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      // Domaine d'études
      table.string('field_of_study', 100).notNullable()
      // Niveau d'études
      table.string('level', 20).notNullable()
      // Établissement
      table.string('institution_name', 150).notNullable()
      // Localisation de l'établissement
      table.string('location_study', 150).notNullable()
      // Titre ou diplôme obtenu
      table.string('title_obtained', 50).notNullable()
      // Année d'études / d'obtention
      table.integer('year_study').notNullable()

      // Agent auquel l'étude est rattachée.
      table
        .integer('agent_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('agents')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Empêcher les doublons d'une même étude pour un même agent.
      table.unique([
        'agent_id',
        'field_of_study',
        'level',
        'institution_name',
        'title_obtained',
        'year_study',
      ])

      // Utilisateur responsables de la création.
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur responsables de la modification.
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
