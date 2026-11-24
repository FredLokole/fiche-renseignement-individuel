import { PermissionSchema } from '#database/schema'
import { manyToMany } from '@adonisjs/lucid/orm'
import Role from '#models/role'
import type { ManyToMany } from '@adonisjs/lucid/types/relations'

export default class Permission extends PermissionSchema 
{
    // =====================================================
    // RELATION AVEC LES RÔLES
    // =====================================================

    // Une permission peut être associée à plusieurs rôles.
    @manyToMany(() => Role, {

        // Table intermédiaire entre permission et rôle
        pivotTable: 'role_permissions',
        // Clé étrangère de la table pivot vers permissions
        pivotForeignKey: 'permission_id',
        // Clé étrangère de la table pivot vers rôles
        pivotRelatedForeignKey: 'role_id',
        // La table pivot possède created_at et updated_at
        pivotTimestamps: true,

    })

    declare roles: ManyToMany<typeof Role>

}