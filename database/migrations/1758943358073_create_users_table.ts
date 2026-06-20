import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {

      // Informations utilisateur
      table.increments('id').notNullable()
      table.string('username', 50).notNullable()
      table.string('email', 254).nullable().unique()
      table.string('phone_number', 20).nullable().unique()
      table.string('password', 254).notNullable()
      table.string('role', 20).notNullable().defaultTo('user')

      // Vérification OTP
      table.string('otp_code', 6).nullable()
      table.timestamp('otp_expires_at').nullable()
      table.integer('otp_attempts').notNullable().defaultTo(0)
      table.timestamp('otp_last_sent_at').nullable()

      table.boolean('is_verified').notNullable().defaultTo(false)

      // Dates
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
