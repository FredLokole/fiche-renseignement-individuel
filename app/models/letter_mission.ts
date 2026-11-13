import { LetterMissionSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import Agent from '#models/agent'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Period from '#models/period'
import User from '#models/user'
import Evaluation from '#models/evaluation'

export default class LetterMission extends LetterMissionSchema 
{
    // Relation Lettre de mission avec Agent
    @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>

    // Relation Letrre de mission avec Periode
    @belongsTo(() => Period, { 
        foreignKey: 'periodId', 
    })
    declare period: BelongsTo<typeof Period>

    // Utilisateur ayant créé la lettre
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
            
    // Utilisateur ayant modifié la lettre 
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>

    // Relation Lettre de Mission avec Evaluation
    // Une lettre peut avoir plusieurs évaluations
    @hasMany(() => Evaluation, {
        foreignKey: 'letterId',
    })
    declare evaluations: HasMany<typeof Evaluation>
}