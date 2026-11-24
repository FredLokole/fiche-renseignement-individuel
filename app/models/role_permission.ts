import { RolePermissionSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import Role from '#models/role'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Permission from '#models/permission'

export default class RolePermission extends RolePermissionSchema 
{
    @belongsTo(() => Role, {
        foreignKey: 'roleId',
    })
    declare role: BelongsTo<typeof Role>
            
    @belongsTo(() => Permission, {
        foreignKey: 'permissionId',
    })
    declare permission: BelongsTo<typeof Permission>
}