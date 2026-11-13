import { CriteriaEvaluationSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import EvaluationScore from '#models/evaluation_score'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class CriteriaEvaluation extends CriteriaEvaluationSchema 
{
    // Relation Critère Evaluation avec Note Evaluation
    @hasMany(() => EvaluationScore, {
        foreignKey: 'criterionId',
    })
    declare scores: HasMany<typeof EvaluationScore>
}