import { StructureSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import SituationAdministrative from '#models/situation_administrative'


export default class Structure extends StructureSchema 
{
    // LES RELATIONS
    
    // Structure parent
    @belongsTo(() => Structure, {
        foreignKey: 'parentStructureId',
    })
    declare parent: BelongsTo<typeof Structure>

    // Structures enfants
    @hasMany(() => Structure, {
        foreignKey: 'parentStructureId',
    })
    declare children: HasMany<typeof Structure>

    // Utilisateur qui a créé la structure
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>
    
    // Utilisateur qui a modifié la structure
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>

    // Une Structure possède plusieurs Situations Administratives
    @hasMany(() => SituationAdministrative, {
        foreignKey: 'structureId',
    })
    declare situationsAdministratives: HasMany<typeof SituationAdministrative>
}