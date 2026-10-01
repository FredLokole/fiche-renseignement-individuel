import { FunctionSchema } from '#database/schema'
import SituationAdministrative from '#models/situation_administrative'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class Function extends FunctionSchema 
{
    // Une Fonction occupée dans plusieurs Situations Administratives
    @hasMany(() => SituationAdministrative, {
        foreignKey: 'functionId',
    })
    declare situationsAdministratives: HasMany<typeof SituationAdministrative>
}