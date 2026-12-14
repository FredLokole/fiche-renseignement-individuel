import { ParentSchema } from '#database/schema'
import Agent from '#models/agent'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from './user.ts'

export default class Parent extends ParentSchema {
  // RELATION : PARENT → AGENT
  // Un parent appartient à un seul agent.
  @belongsTo(() => Agent, {
    foreignKey: 'agentId',
  })
  declare agent: BelongsTo<typeof Agent>

  // Utilisateur ayant créé l'enregistrement
  @belongsTo(() => User, {
    foreignKey: 'createdBy',
  })
  declare creator: BelongsTo<typeof User>

  // Utilisateur ayant modifié l'enregistrement
  @belongsTo(() => User, {
    foreignKey: 'updatedBy',
  })
  declare updater: BelongsTo<typeof User>
}
