import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'periods'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name_period', 50).notNullable() 
      table.string('type_period', 30).notNullable()
      // La date de début est obligatoire
      table.date('start_date').notNullable() 
      // La date de fin peut être renseignée ultérieurement
      table.date('end_date').nullable()

      // Empêche le nom et type de la même periode
      table.unique(['name_period', 'type_period'])

      // La date de fin doit être supérieure ou égale à la date de début
      table.check( '"end_date" IS NULL OR "end_date" >= "start_date"')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}