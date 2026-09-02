import { AgentSchema } from '#database/schema'
import HierarchicalSupervisor from '#models/hierarchical_supervisor'
import Nationalitie from '#models/nationalitie'
import Sector from '#models/sector'
import User from '#models/user'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Agent extends AgentSchema 
{
    // Un agent a une nationalité
    @belongsTo(() => Nationalitie, {
        foreignKey: 'nationalityId',
    })
    declare nationality: BelongsTo<typeof Nationalitie>

    // Un agent a un supérieur hiérarchique
    @belongsTo(() => HierarchicalSupervisor, {
        foreignKey: 'supervisorId',
    })
    declare supervisor: BelongsTo<typeof HierarchicalSupervisor>

    // Un agent appartient à un secteur
    @belongsTo(() => Sector, {
        foreignKey: 'sectorId',
    })
    declare sector: BelongsTo<typeof Sector>

    // Utilisateur ayant créé l'agent
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>

    // Utilisateur ayant modifié l'agent
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>
}