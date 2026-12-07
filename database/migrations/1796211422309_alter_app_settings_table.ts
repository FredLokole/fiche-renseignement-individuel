import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'app_settings'
  
  async up() {
    this.schema.alterTable(this.tableName, (table) => {

      table.boolean('notifications_enabled').notNullable().defaultTo(true)
      table.boolean('in_app_enabled').notNullable().defaultTo(true)
      table.boolean('email_enabled').notNullable().defaultTo(false)
      table.boolean('sms_enabled').notNullable().defaultTo(false)
      
    })
  }
  async down() {
    this.schema.alterTable(this.tableName, (table) => {

      table.dropColumn('notifications_enabled')
      table.dropColumn('in_app_enabled')
      table.dropColumn('email_enabled')
      table.dropColumn('sms_enabled')

    })
  }
}