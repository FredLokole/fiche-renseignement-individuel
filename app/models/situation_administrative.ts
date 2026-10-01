import { SituationAdministrativeSchema } from '#database/schema'
import Agent from '#models/agent'
import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Structure from '#models/structure'
import Function from '#models/function'
import Grade from '#models/grade'

export default class SituationAdministrative extends SituationAdministrativeSchema 
{
    // LES RELATIONS 

    // Une Situation Administrative concerne un seul Agent
     @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>

    // Une Situation Administrative appartient à une seule Structure
    @belongsTo(() => Structure, {
        foreignKey: 'structureId',
    })
    declare structure: BelongsTo<typeof Structure>

    // Une Situation Administrative est occupée par une seule Fonction
    @belongsTo(() => Function, {
        foreignKey: 'functionId',
    })
    declare function: BelongsTo<typeof Function>

    // Une Situation Administrative est attribuée par un seul Grade
    @belongsTo(() => Grade, {
        foreignKey: 'gradeId',
    })
    declare grade: BelongsTo<typeof Grade>

    // Utilisateur qui a créé la Situation Administrative
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
        
    // Utilisateur qui a modifié la Situation Administrative
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}