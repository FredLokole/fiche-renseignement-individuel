import { AgentSchema } from '#database/schema'
import Child from '#models/child'
import HierarchicalSupervisor from '#models/hierarchical_supervisor'
import Nationalitie from '#models/nationalitie'
import Parent from '#models/parent'
import Sector from '#models/sector'
import User from '#models/user'
import { belongsTo, hasMany, hasOne, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, HasOne, ManyToMany } from '@adonisjs/lucid/types/relations'
import Spouse from '#models/spouse'
import ProfessionalExperience from '#models/professional_experience'
import Study from '#models/study'
import DisciplinaryFile from '#models/disciplinary_file'
import SituationAdministrative from '#models/situation_administrative'
import TrainingContinuou from '#models/training_continuou'

export default class Agent extends AgentSchema 
{
    // LES RELATIONS

    // Un agent a une nationalité
    @belongsTo(() => Nationalitie, {
        foreignKey: 'nationalityId',
    })
    declare nationality: BelongsTo<typeof Nationalitie>

    // Un agent a un supérieur hiérarchique
    @belongsTo(() => HierarchicalSupervisor, {
        foreignKey: 'supervisorId',
    })
    declare supervisor: BelongsTo<typeof HierarchicalSupervisor>

    // Un agent appartient à un secteur
    @belongsTo(() => Sector, {
        foreignKey: 'sectorId',
    })
    declare sector: BelongsTo<typeof Sector>

    // Utilisateur ayant créé l'agent
    @belongsTo(() => User, {
        foreignKey: 'createdBy',
    })
    declare creator: BelongsTo<typeof User>

    // Utilisateur ayant modifié l'agent
    @belongsTo(() => User, {
        foreignKey: 'updatedBy',
    })
    declare updater: BelongsTo<typeof User>

    // RELATION : AGENT → PARENTS
    // Un agent peut avoir plusieurs parents, avec un seul parent par type.
    @hasMany(() => Parent, {
        foreignKey: 'agentId',
    })
    declare parents: HasMany<typeof Parent>

    // RELATION : AGENT → ENFANTS
    // Un agent peut avoir plusieurs enfants.
    @hasMany(() => Child, {
        foreignKey: 'agentId',
    })
    declare children: HasMany<typeof Child>

    // Un agent peut avoir zéro ou un seul conjoint.
    @hasOne(() => Spouse, {
        foreignKey: 'agentId',
    })
    declare spouse: HasOne<typeof Spouse>

    // RELATION : AGENT → EXPERIENCE PROFESSIONNELLE
    // Un agent peut exercer aucune ou plusieurs experience professionnelles.
    @hasMany(() => ProfessionalExperience, {
        foreignKey: 'agentId',
    })
    declare experiences: HasMany<typeof ProfessionalExperience>

    // Un agent peut avoir plusieurs études faites.
    @hasMany(() => Study, {
        foreignKey: 'agentId',
    })
    declare studies: HasMany<typeof Study>

    // RELATION : AGENT → DOSSIER DISCIPLIANAIRE
    // Un agent peut avoir plusieurs dossiers disciplinaires au cours de sa carrière.
    @hasMany(() => DisciplinaryFile, {
        foreignKey: 'agentId',
    })
    declare disciplinaryFiles: HasMany<typeof DisciplinaryFile>

    // RELATION : AGENT → SITUATION ADMINISTRATIVE
    // Un Agent possède plusieurs Situations Administratives
    @hasMany(() => SituationAdministrative, {
        foreignKey: 'agentId',
    })
    declare situationsAdministratives: HasMany<typeof SituationAdministrative>

    // RELATION : AGENT → FORMATIONS CONTINUES
    // Un agent peut suivre plusieurs formations continues.
    @manyToMany(() => TrainingContinuou, {
    // Table intermédiaire entre agents et formations
    pivotTable: 'agent_trainings',

    // Clé étrangère de la table pivot vers agents
    pivotForeignKey: 'agent_id',

    // Clé étrangère de la table pivot vers training_continuous
    pivotRelatedForeignKey: 'training_id',

    // Colonnes supplémentaires présentes dans la table pivot
    pivotColumns: ['year_training', 'certificate_obtained'],

    // La table pivot possède created_at et updated_at
    pivotTimestamps: true,
    })
    declare trainings: ManyToMany<typeof TrainingContinuou>
}


