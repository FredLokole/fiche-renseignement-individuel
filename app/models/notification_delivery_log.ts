import { NotificationDeliveryLogSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import User from '#models/user'
import Notification from '#models/notification'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class NotificationDeliveryLog extends NotificationDeliveryLogSchema 
{
    // Utilisateur destinataire
    @belongsTo(() => User, { 
        foreignKey: 'userId' 
    })
    declare user: BelongsTo<typeof User>

    // Notification interne associée
    @belongsTo(() => Notification, { 
        foreignKey: 'notificationId' 
    })
    declare notification: BelongsTo<typeof Notification>
}