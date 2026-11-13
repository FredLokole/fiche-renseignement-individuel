import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'criteria_evaluations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('label_criterion', 100).notNullable().unique()
      table.text('description').nullable()
      table.decimal('maximum_score', 5, 2).notNullable() 
      table.decimal('weighting', 5, 2).notNullable()

      // La note maximale doit être supérieure à zéro 
      table.check('"maximum_score" > 0')
      // La pondération doit être comprise entre 0 et 100 
      table.check('"weighting" >= 0 AND "weighting" <= 100')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}