import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'training_continuous'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Clé primaire
      table.increments('id')
      // Catégorie de la formation
      table.string('category', 100).notNullable()
      // Type de formation : séminaire, atelier, conférence...
      table.string('type_training', 100).notNullable()
      // Intitulé / nom de la formation
      table.string('title', 100).notNullable()
      // Thème abordé pendant la formation
      table.string('theme', 100).nullable()
      // Organisme ayant organisé la formation
      table.string('organization', 100).notNullable()
      // Lieu où la formation a eu lieu
      table.string('localization_training', 50).notNullable()

      // Utilisateur ayant créé la formation continue
      table
        .integer('created_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')
      // Utilisateur ayant effectué la dernière modification
      table
        .integer('updated_by')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('users')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
