// Importer le schéma de la table roles
import { RoleSchema } from '#database/schema'
// Importer les décorateurs de relation
import { hasMany, manyToMany } from '@adonisjs/lucid/orm'
// Importer le modèle User
import User from '#models/user'
// Importer le type de relation
import type { HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import Permission from '#models/permission'

/*
 * Classe représentant un rôle.
 * Un rôle peut être attribué à plusieurs utilisateurs.
 */
export default class Role extends RoleSchema 
{
    // =====================================================
    // RELATION AVEC USER
    // =====================================================
    
    /*
    * Un rôle peut appartenir à plusieurs utilisateurs.
    * Exemple : Le rôle Administrateur peut être attribué à plusieurs utilisateurs.
    */
    @hasMany(() => User, {
        foreignKey: 'roleId',
    })

    declare users: HasMany<typeof User>

    // =====================================================
    // RELATION AVEC LES PERMISSIONS
    // Un rôle peut posséder plusieurs permissions.
    // =====================================================
    @manyToMany(() => Permission, {

        // Table intermédiaire entre rôle et permission
        pivotTable: 'role_permissions',
        // Clé étrangère de la table pivot vers rôles
        pivotForeignKey: 'role_id',
        // Clé étrangère de la table pivot vers permissions
        pivotRelatedForeignKey: 'permission_id',
        // La table pivot possède created_at et updated_at
        pivotTimestamps: true,

    })

    declare permissions: ManyToMany<typeof Permission>

}