import { SectorSchema } from '#database/schema'
import Agent from '#models/agent'
import Territorie from '#models/territorie'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class Sector extends SectorSchema 
{
    // Un Secteur appartient à un Territoire
    @belongsTo(() => Territorie, {
        foreignKey: 'territoryId',
    })
    declare territorie: BelongsTo<typeof Territorie>

    // Un secteur possède plusieurs agents
    @hasMany(() => Agent, {
        foreignKey: 'sectorId',
    })
    declare agents: HasMany<typeof Agent>
}