import { CountrySchema } from '#database/schema'
import { belongsTo, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, ManyToMany } from '@adonisjs/lucid/types/relations'
import Continent from '#models/continent'
import Agent from '#models/agent'

export default class Countrie extends CountrySchema 
{
    // Un pays appartient à un seul continent
    // La relation est définie par la clé étrangère "continentId" dans la table "countries".
    // Cette relation est de type "belongsTo", ce qui signifie qu'un pays appartient à un seul continent.
    // La propriété "continent" sera utilisée pour accéder au continent associé à un pays.
    // Par exemple, pour obtenir le continent d'un pays, on pourra utiliser "country.continent".
    // La relation est définie dans le modèle "Continent" avec la méthode "hasMany".
    // Cela permet de naviguer facilement entre les pays et leurs continents dans l'application.
    // La relation est bidirectionnelle, ce qui signifie que l'on peut accéder aux pays depuis les continents et vice versa.
    // Cela facilite la gestion des données géographiques dans l'application.
    // La relation est également utile pour effectuer des requêtes complexes sur les pays et leurs continents.
    // Par exemple, on peut récupérer tous les pays avec leur continent en une seule requête.
    // Cela améliore les performances de l'application en réduisant le nombre de
    // requêtes nécessaires pour obtenir les données.
    @belongsTo(() => Continent, {
        foreignKey: 'continentId',
    })
    declare continent: BelongsTo<typeof Continent>


    // RELATION : PAYS VISITES → AGENTS
    // Un Pays peut être visité par plusieurs Agents.
    @manyToMany(() => Agent, {
    // Table intermédiaire entre pays visites et agents
    pivotTable: 'agent_countries',
        
    // Clé étrangère de la table pivot vers pays visites
    pivotForeignKey: 'country_id',
        
    // Clé étrangère de la table pivot vers agents
    pivotRelatedForeignKey: 'agent_id',
        
    // Colonnes supplémentaires présentes dans la table pivot
    pivotColumns: ['visit_date', 'purpose'],
        
    // La table pivot possède created_at et updated_at
    pivotTimestamps: true,
    })
    // Déclare la propriété "agents". Elle contient plusieurs agents liés à cette formation.
    declare agents: ManyToMany<typeof Agent>
}