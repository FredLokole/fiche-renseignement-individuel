import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'roles'

  async up() {
    this.schema.createTable(this.tableName, (table) => {

      // Identifiant du rôle
      table.increments('id')
      // Nom du rôle
      table.string('name', 50).notNullable().unique()
      // Description du rôle
      table.string('description', 255).nullable()

      // Dates de création et de modification
      table.timestamp('created_at')
      table.timestamp('updated_at')
      
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}