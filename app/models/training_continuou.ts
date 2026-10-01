import { TrainingContinuousSchema } from '#database/schema'
import User from '#models/user'
import { belongsTo, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import Agent from '#models/agent'

export default class TrainingContinuou extends TrainingContinuousSchema 
{
    // Utilisateur qui a créé la formation continue
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
        
    // Utilisateur qui a modifié la formation continue
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>

    // RELATION : FORMATION CONTINUE → AGENTS
    // Une formation continue peut être suivie par plusieurs agents.
    @manyToMany(() => Agent, {
    // Table intermédiaire entre formations et agents
    pivotTable: 'agent_trainings',

    // Clé étrangère de la table pivot vers training_continuous
    pivotForeignKey: 'training_id',

    // Clé étrangère de la table pivot vers agents
    pivotRelatedForeignKey: 'agent_id',

    // Colonnes supplémentaires présentes dans la table pivot
    pivotColumns: ['year_training', 'certificate_obtained'],

    // La table pivot possède created_at et updated_at
    pivotTimestamps: true,
    })
    // Déclare la propriété "agents". Elle contient plusieurs agents liés à cette formation.
    declare agents: ManyToMany<typeof Agent>
}