import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'notification_delivery_logs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      // Utilisateur destinataire
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('users.id')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
      // Notification interne associée (facultative)
      table
        .integer('notification_id')
        .unsigned()
        .nullable()
        .references('notifications.id')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Informations de la notification
      table.string('title').notNullable()
      table.text('message').notNullable()

      // Canal : in_app, email ou sms
      table.string('channel').notNullable()

      // Statut : sent ou failed
      table.string('status').notNullable()

      // Détail de l'erreur éventuelle
      table.text('error_message').nullable()

      // Date de réussite de l'envoi
      table.timestamp('sent_at').nullable()

      // Index pour accélérer les recherches
      table.index(['user_id'])
      table.index(['channel'])
      table.index(['status'])
      table.index(['created_at'])

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
