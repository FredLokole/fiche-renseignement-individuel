import { translateContinent } from "../utils/continent.ts"

// Cette interface décrit la structure d'un continent renvoyé par OpenAlex.
interface OpenAlexContinent 
{
  /// Identifiant fourni par OpenAlex.
  // Exemple : https://openalex.org/continents/Africa
  id: string

  // Nom du continent en anglais.
  // Exemple : Africa
  display_name: string
}

// Cette interface décrit la réponse globale envoyée par OpenAlex.
interface OpenAlexResponse 
{
  // Liste des continents.
  results: OpenAlexContinent[]
}

// Service chargé de communiquer avec l'API OpenAlex.
export default class ContinentService 
{
  //  Récupère les continents depuis OpenAlex.
  static async getContinents() 
  {
    // Envoie une requête HTTP vers OpenAlex.
    const response = await fetch('https://api.openalex.org/continents')

    // Vérifie si la requête a réussi.
    if (!response.ok) 
    {
      throw new Error(`Erreur lors de l'appel de l'API : ${response.status}`)
    }

    // Transforme la réponse JSON en objet JavaScript.
    const data = (await response.json()) as OpenAlexResponse

    // Transforme les données OpenAlex dans le format utilisé par notre application.
    return data.results.map((continent) => ({
      /**
       * Traduit le nom anglais en français.
       *
       * Africa → Afrique
       * Asia → Asie
       * Europe → Europe
       */
      name: translateContinent(
        continent.display_name
      ),
    }))
  }
}