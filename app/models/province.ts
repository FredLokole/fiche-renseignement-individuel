import { ProvinceSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import Territorie from '#models/territorie'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class Province extends ProvinceSchema 
{
    // Une province possède plusieurs territoires 
    @hasMany(() => Territorie)
    declare territories: HasMany<typeof Territorie>
}
