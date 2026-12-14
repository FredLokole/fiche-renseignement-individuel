import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'evaluations'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      // Moyenne générale calculée automatiquement sur 100
      table.decimal('average_score', 5, 2).nullable()
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('average_score')
    })
  }
}
