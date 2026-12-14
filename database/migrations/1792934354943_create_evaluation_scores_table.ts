import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'evaluation_scores'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.decimal('value', 5, 2).notNullable()

      // Relation avec evaluations
      table
        .integer('evaluation_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('evaluations')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      // Relation avec criteria_evaluation
      table
        .integer('criterion_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('criteria_evaluations')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')

      // Utilisateur ayant créé la note
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant modifié la note
      table
        .integer('updated_by')
        .unsigned()
        .nullable()
        .references('users.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Un seul score par critère et par évaluation
      table.unique(['evaluation_id', 'criterion_id'])

      // La note doit être positive ou égale à zéro
      table.check('"value" >= 0')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
