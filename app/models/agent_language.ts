import { AgentLanguageSchema } from '#database/schema'
import Agent from '#models/agent'
import Language from '#models/language'
import { belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
export default class AgentLanguage extends AgentLanguageSchema 
{
    // Agent parlant la langue
    @belongsTo(() => Agent, {
        foreignKey: 'agentId',
    })
    declare agent: BelongsTo<typeof Agent>

    // Langue parlée
    @belongsTo(() => Language, {
        foreignKey: 'languageId',
    })
    declare language: BelongsTo<typeof Language>
}