import { EvaluationScoreSchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Evaluation from '#models/evaluation'
import CriteriaEvaluation from '#models/criteria_evaluation'
import User from '#models/user'

export default class EvaluationScore extends EvaluationScoreSchema 
{
    // Relation Note Evaluation avec Evaluation
    // Évaluation concernée
    @belongsTo(() => Evaluation, { 
        foreignKey: 'evaluationId',
    }) 
    declare evaluation: BelongsTo<typeof Evaluation>

    // Relation Note Evaluation avec Critère Evaluation
    // Critère évalué
    @belongsTo(() => CriteriaEvaluation, { 
        foreignKey: 'criterionId', 
    }) 
    declare criterion: BelongsTo<typeof CriteriaEvaluation>

    // Utilisateur ayant créé la note
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
                    
    // Utilisateur ayant modifié la note
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}