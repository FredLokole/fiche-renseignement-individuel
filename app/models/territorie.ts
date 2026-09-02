import { TerritorySchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import Province from '#models/province'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import Sector from '#models/sector'

export default class Territorie extends TerritorySchema 
{
    // Un territoire appartient à une seule province 
    @belongsTo(() => Province)
    declare province: BelongsTo<typeof Province>

    // Un territoire possède plusieurs secteurs
    @hasMany(() => Sector, {
        foreignKey: 'territoryId',
    })
    declare sectors: HasMany<typeof Sector>
}
