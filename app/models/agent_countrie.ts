import { AgentCountrySchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Agent from '#models/agent'
import Countrie from '#models/countrie'

export default class AgentCountrie extends AgentCountrySchema
{
    // Agent ayant un pays
    @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>
        
    // Pays de l'agent
    @belongsTo(() => Countrie, {
        foreignKey: 'countryId',
    })
    declare country: BelongsTo<typeof Countrie>
}