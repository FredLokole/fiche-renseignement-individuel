import { LanguageSchema } from '#database/schema'
import { manyToMany } from '@adonisjs/lucid/orm'
import Agent from '#models/agent'
import type { ManyToMany } from '@adonisjs/lucid/types/relations'

export default class Language extends LanguageSchema 
{
    // RELATION : LANGUE → AGENTS
    // Une langue peut être parlée par plusieurs agents.
    @manyToMany(() => Agent, {
    // Table intermédiaire entre langues et agents
    pivotTable: 'agent_languages',
    
    // Clé étrangère de la table pivot vers languages
    pivotForeignKey: 'language_id',
    
    // Clé étrangère de la table pivot vers agents
    pivotRelatedForeignKey: 'agent_id',
    
    // Colonnes supplémentaires présentes dans la table pivot
    pivotColumns: ['level_language'],
    
    // La table pivot possède created_at et updated_at
    pivotTimestamps: true,
    })
    // Déclare la propriété "agents". Elle contient plusieurs agents liés à cette langue.
    declare agents: ManyToMany<typeof Agent>
}