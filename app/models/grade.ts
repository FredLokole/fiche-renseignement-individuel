import { GradeSchema } from '#database/schema'
import SituationAdministrative from '#models/situation_administrative'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class Grade extends GradeSchema 
{
    // Un Grade attribué à plusieurs Situations Administratives
    @hasMany(() => SituationAdministrative, {
        foreignKey: 'gradeId',
    })
    declare situationsAdministratives: HasMany<typeof SituationAdministrative>
}