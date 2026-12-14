import { AgentTrainingSchema } from '#database/schema'
import Agent from '#models/agent'
import TrainingContinuou from '#models/training_continuou'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class AgentTraining extends AgentTrainingSchema {
  // Agent ayant suivi la formation
  @belongsTo(() => Agent, {
    foreignKey: 'agentId',
  })
  declare agent: BelongsTo<typeof Agent>

  // Formation continue suivie
  @belongsTo(() => TrainingContinuou, {
    foreignKey: 'trainingId',
  })
  declare training: BelongsTo<typeof TrainingContinuou>
}
