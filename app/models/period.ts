import { PeriodSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import LetterMission from '#models/letter_mission'

export default class Period extends PeriodSchema 
{
    // Relation Periode avec Lettre de mission
    @hasMany(() => LetterMission, {
        foreignKey: 'periodId',
    })
    declare lettersMissions: HasMany<typeof LetterMission>
}