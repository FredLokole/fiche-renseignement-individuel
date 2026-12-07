import { NotificationPreferenceSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class NotificationPreference extends NotificationPreferenceSchema 
{
    // ============================================
    // RELATION AVEC L'UTILISATEUR
    // ============================================

    @belongsTo(() => User, {
        foreignKey: 'userId',
    })
    declare user: BelongsTo<typeof User>
}