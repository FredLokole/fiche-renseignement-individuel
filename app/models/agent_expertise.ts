import { AgentExpertiseSchema } from '#database/schema'
import Agent from '#models/agent'
import DomainExpertise from '#models/domain_expertise'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class AgentExpertise extends AgentExpertiseSchema 
{
    // Agent ayant l'expertise
    @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>
    
    // Domaine d'expertise
    @belongsTo(() => DomainExpertise, {
        foreignKey: 'domainId',
    })
    declare domain: BelongsTo<typeof DomainExpertise>
}