import { NotificationSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import NotificationDeliveryLog from '#models/notification_delivery_log'

export default class Notification extends NotificationSchema 
{
    // Relation avec Users
    @belongsTo(() => User, {
        foreignKey: 'userId',
    })
    declare user: BelongsTo<typeof User>

    // Relation avec Notification delivery log
      @hasMany(() => NotificationDeliveryLog, {
        foreignKey: 'notificationId',
    })
    declare notificationDeliveryLogs: HasMany<typeof NotificationDeliveryLog>
}