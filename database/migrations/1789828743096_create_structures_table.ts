import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'structures'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      // Clé primaire
      table.increments('id')
      // Nom de la structure
      table.string('name_structure', 150).notNullable()
      // Type de structure
      table.string('type_structure', 60).notNullable()
      // Structure parent
      table
        .integer('parent_structure_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('structures')
        .onDelete('SET NULL')
        .onUpdate('CASCADE')

      // Un même nom de structure ne peut pas être répété sous le même parent.
      // tu peux créer une contrainte unique composée.
      table.unique(['name_structure', 'parent_structure_id'])

      // Utilisateur ayant créé la structure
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
