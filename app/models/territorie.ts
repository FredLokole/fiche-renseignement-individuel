import { TerritorySchema } from '#database/schema'
import { belongsTo } from '@adonisjs/lucid/orm'
import Province from '#models/province'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class Territorie extends TerritorySchema 
{
    // Un territoire appartient à une seule province 
    @belongsTo(() => Province)
    declare province: BelongsTo<typeof Province>
}
