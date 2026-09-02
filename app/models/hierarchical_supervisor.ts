import { HierarchicalSupervisorSchema } from '#database/schema'
import Agent from '#models/agent'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class HierarchicalSupervisor extends HierarchicalSupervisorSchema
{
    // Un supérieur hiérarchique supervise plusieurs agents
    @hasMany(() => Agent, {
        foreignKey: 'supervisorId',
    })
    declare agents: HasMany<typeof Agent>
}
