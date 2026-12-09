import { UserPreferenceSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class UserPreference extends UserPreferenceSchema 
{
    // =====================================================
    // RELATION AVEC USER
    // =====================================================

    @belongsTo(() => User, {
        foreignKey: 'userId',
    })
    declare user: BelongsTo<typeof User>
}