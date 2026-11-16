import { AppSettingSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class AppSetting extends AppSettingSchema 
{
    // ============================================
    // RELATIONS
    // ============================================

    // Utilisateur ayant effectué la dernière modification
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}