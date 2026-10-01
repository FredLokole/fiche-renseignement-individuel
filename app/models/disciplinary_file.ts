import { DisciplinaryFileSchema } from '#database/schema'
import Agent from '#models/agent'
import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class DisciplinaryFile extends DisciplinaryFileSchema 
{
    // RELATION : DOSSIER DISCIPLIANAIRE → AGENT
    // Un dossier disciplinaire concerne un seul agent.
     @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>

    // Utilisateur ayant créé l'enregistrement du dossier
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
            
    // Utilisateur ayant modifié l'enregistrement du dossier
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}