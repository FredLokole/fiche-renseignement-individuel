import { fetch } from 'undici'
import { translateContinent } from '../utils/continent.ts'
import env from '#start/env'

// Structure d'un pays retourné par REST Countries.
interface ApiCountry {
  // Contient les différents noms du pays.
  names: {
    // Nom commun du pays.
    common: string

    // Traductions disponibles.
    translations?: {
      // Traduction française.
      fra?: {
        common: string
      }
    }
  }

  // Continent(s) du pays.
  // REST Countries retourne le continent en anglais.
  // Exemple : ["Africa"]
  continents: string[]
}

// Informations concernant la pagination.
// Structure des informations de pagination retournées par l'API.
interface ApiMeta {
  // Nombre total de pays correspondant à la requête.
  total: number

  // Nombre de pays retournés dans cette page.
  count: number

  // Nombre maximum demandé pour cette page.
  limit: number

  // Position de départ de cette page.
  offset: number

  // Indique s'il existe encore une page.
  more: boolean
}

// Structure générale de la réponse REST Countries.
interface ApiResponse {
  data: {
    // Liste des pays de la page actuelle.
    objects: ApiCountry[]

    // Informations sur la pagination.
    meta: ApiMeta
  }
}

// Récupère tous les pays depuis REST Countries.
// Service chargé de récupérer les pays depuis REST Countries.
export default class CountryService {
  /**
   * Récupère tous les pays depuis REST Countries.
   *
   * Les résultats sont récupérés par pages de 100.
   * Ensuite, toutes les pages sont regroupées dans un seul tableau.
   */
  static async getCountries() {
    // Récupère la clé API depuis le fichier .env.
    const apiKey = env.get('REST_COUNTRIES_API_KEY')

    // Vérifie que la clé API existe.
    if (!apiKey) {
      throw new Error('REST_COUNTRIES_API_KEY est absente du fichier .env')
    }

    // Nombre maximum de pays par requête sur le forfait gratuit.
    const limit = 100

    // Position de départ de la première page.
    let offset = 0

    // Tableau qui contiendra tous les pays récupérés.
    const allCountries: ApiCountry[] = []

    // Continue tant que l'API indique qu'il existe d'autres pages.
    let hasMore = true

    while (hasMore) {
      // Construction de l'URL avec la pagination.
      const url =
        'https://api.restcountries.com/countries/v5' +
        `?response_fields=names,continents` +
        `&limit=${limit}` +
        `&offset=${offset}`

      console.log(`REST Countries : récupération des pays ` + `(offset=${offset}, limit=${limit})`)

      // Envoie la requête à REST Countries.
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
      })

      // Vérifie si la réponse HTTP est correcte.
      if (!response.ok) {
        // Récupère le contenu de l'erreur retournée par l'API.
        const errorBody = await response.text()

        console.error('Erreur REST Countries :', response.status, errorBody)

        throw new Error(`Erreur API REST Countries : ${response.status}`)
      }

      // Transforme la réponse JSON en objet TypeScript.
      const data = (await response.json()) as ApiResponse

      // Ajoute les pays de la page actuelle dans le tableau contenant tous les pays.
      //  Ajoute les pays récupérés dans notre tableau global.
      allCountries.push(...data.data.objects)

      // Vérifie si REST Countries indique qu'il existe encore une page.
      // Vérifie s'il reste encore des pays à récupérer.
      hasMore = data.data.meta.more

      // Prépare l'offset de la prochaine page.
      // Passe à la page suivante.
      offset += limit
    }

    // Transforme les données de l'API dans le format utilisé par notre application.
    return (
      allCountries
        .map((country) => ({
          // Utilise d'abord le nom français.
          // Si aucune traduction française n'existe,
          // utilise le nom commun original.
          name: country.names.translations?.fra?.common ?? country.names.common,

          // Récupère le premier continent du tableau.
          //  Traduit le continent :
          // Africa → Afrique
          // Asia → Asie
          continent: translateContinent(country.continents[0] ?? ''),
        }))

        // Trie les pays par ordre alphabétique français en tenant compte du français.
        .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    )
  }
}
