import { StudySchema } from '#database/schema'
import Agent from '#models/agent'
import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Study extends StudySchema 
{
    // Relation avec Agent
    // Une étude faite appartient à un seul agent..
    @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>

    // Utilisateur ayant créé l'étude
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
            
    // Utilisateur ayant modifié l'étude
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}