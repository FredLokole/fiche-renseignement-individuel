import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      //=========================================
      // RELATION AVEC LES RÔLES
      // =========================================

      // Ajouter la clé étrangère vers la table roles
      table
        .integer('role_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('roles')
        .onDelete('RESTRICT')
        .onUpdate('CASCADE')
    })
  }

  async down() {
    this.schema.alterTable(this.tableName, (table) => {
      // Supprimer la contrainte et la colonne role_id
      table.dropColumn('role_id')
    })
  }
}
