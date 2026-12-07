import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'app_settings'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {

      // Notifications du module Agents
      table.boolean('agents_notifications_enabled').notNullable().defaultTo(true)

      // Notifications du module Utilisateurs
      table.boolean('users_notifications_enabled').notNullable().defaultTo(true)

      // Notifications du module Évaluations
      table.boolean('evaluations_notifications_enabled').notNullable().defaultTo(true)

      // Notifications du module Discipline
      table.boolean('discipline_notifications_enabled').notNullable().defaultTo(true)

    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {

      table.dropColumn('agents_notifications_enabled')
      table.dropColumn('users_notifications_enabled')
      table.dropColumn('evaluations_notifications_enabled')
      table.dropColumn('discipline_notifications_enabled')
      
    })
  }
}