import { NationalitySchema } from '#database/schema'
import Agent from '#models/agent'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class Nationalitie extends NationalitySchema 
{
    // Une nationalité possède plusieurs agents
    @hasMany(() => Agent, {
        foreignKey: 'nationalityId',
    })
    declare agents: HasMany<typeof Agent>
}