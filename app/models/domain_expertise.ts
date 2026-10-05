import { DomainExpertiseSchema } from '#database/schema'
import { manyToMany } from '@adonisjs/lucid/orm'
import type { ManyToMany } from '@adonisjs/lucid/types/relations'
import Agent from '#models/agent'

export default class DomainExpertise extends DomainExpertiseSchema 
{
    // RELATION : DOMAINE D'EXPERTISE → AGENTS
    // Un domaine d'expertise peut être associé à plusieurs agents.
    @manyToMany(() => Agent, {
    // Table intermédiaire entre domaines d'expertise et agents
    pivotTable: 'agent_expertises',
    
    // Clé étrangère de la table pivot vers domaines d'expertise
    pivotForeignKey: 'domain_id',
    
    // Clé étrangère de la table pivot vers agents
    pivotRelatedForeignKey: 'agent_id',
    
    // Colonnes supplémentaires présentes dans la table pivot
    pivotColumns: ['level_expertise', 'years_experience'],
    
    // La table pivot possède created_at et updated_at
    pivotTimestamps: true,
    })
    // Déclare la propriété "agents". Elle contient plusieurs agents liés à cette formation.
    declare agents: ManyToMany<typeof Agent>
}