import { ContinentSchema } from '#database/schema'
import { hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Countrie from '#models/countrie'

export default class Continent extends ContinentSchema 
{
    // Un continent contient plusieurs pays.
    // La relation est définie par la clé étrangère "continentId" dans la table "countries".
    // Cette relation est de type "hasMany", ce qui signifie qu'un continent peut avoir plusieurs pays associés.
    // La propriété "countries" sera utilisée pour accéder aux pays associés à un continent.
    // Par exemple, pour obtenir tous les pays d'un continent, on pourra utiliser "continent.countries".
    // La relation est définie dans le modèle "Countrie" avec la méthode "belongsTo".
    // Cela permet de naviguer facilement entre les continents et leurs pays dans l'application.
    // La relation est bidirectionnelle, ce qui signifie que l'on peut accéder aux continents depuis les pays et vice versa.
    // Cela facilite la gestion des données géographiques dans l'application.
    // La relation est également utile pour effectuer des requêtes complexes sur les continents et leurs pays.
    // Par exemple, on peut récupérer tous les continents avec leurs pays en une seule requête.
    // Cela améliore les performances de l'application en réduisant le nombre de
    // requêtes nécessaires pour obtenir les données.
    @hasMany(() => Countrie, {
        foreignKey: 'continentId',
    })
    declare countries: HasMany<typeof Countrie>
}
