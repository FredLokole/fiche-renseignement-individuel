import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'permissions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {

      // =========================================
      // IDENTIFIANT
      // =========================================
      table.increments('id')

      // =========================================
      // INFORMATIONS DE LA PERMISSION
      // =========================================

      // Nom technique de la permission
      table.string('name', 100).notNullable().unique()

      // Nom lisible de la permission
      table.string('label', 150).notNullable()

      // Description facultative
      table.string('description', 255).nullable()

      // =========================================
      // DATES
      // =========================================
      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}