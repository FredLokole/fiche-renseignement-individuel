import { EvaluationSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import LetterMission from '#models/letter_mission'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import EvaluationScore from '#models/evaluation_score'

export default class Evaluation extends EvaluationSchema 
{

    // Relation Evaluation avec Lettre de mission
    // Une évaluation concerne une seule lettre de mission
    @belongsTo(() => LetterMission, { 
        foreignKey: 'letterId', 
    }) 
    declare letterMission: BelongsTo<typeof LetterMission>

    // Utilisateur ayant créé l'évaluation
    // Une évaluation peut référencer son créateur
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
                
    // Utilisateur ayant modifié l'évaluation
    // Une évaluation peut référencer son dernier modificateur
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>

    // Relation Evaluation avec Note Evaluation
    @hasMany(() => EvaluationScore, {
        foreignKey: 'evaluationId',
    })
    declare scores: HasMany<typeof EvaluationScore>
}