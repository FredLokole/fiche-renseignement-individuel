// Importe Axios pour effectuer des requêtes HTTP vers l'API Open Admin Data.
import axios from 'axios'


// Définit la structure d'un territoire retourné par l'API.
export interface OpenAdminTerritory 
{
  // Identifiant unique du territoire.
  id: string

  // Nom du territoire dans la langue locale.
  name_local: string

  // Nom du territoire en anglais.
  name_en: string

  // Nom simplifié du territoire utilisé notamment pour les URLs.
  slug: string

  // Latitude du territoire.
  // Le ? signifie que cette information est facultative.
  lat?: number

  // Longitude du territoire.
  // Le ? signifie que cette information est facultative.
  lon?: number

  // Identifiant de la division administrative parente.
  // Par exemple, l'identifiant de la province.
  parent_id?: string

  // Nom local de la division administrative parente.
  parent_name_local?: string

  // Nom anglais de la division administrative parente.
  parent_name_en?: string
}


// Définit la structure complète de la réponse envoyée par l'API.
interface OpenAdminTerritoryResponse 
{
  // Contient les informations sur le pays.
  country: {

    // Code ISO du pays.
    // Pour la RDC : CD.
    code: string

    // Nom du pays en anglais.
    name_en: string
  }

  // Contient les informations sur le niveau administratif.
  level: {

    // Clé permettant d'identifier le niveau administratif.
    key: string

    // Nom du niveau administratif dans la langue locale.
    name_local: string

    // Nom du niveau administratif en anglais.
    name_en: string
  }

  // Nombre total de territoires retournés par l'API.
  count: number

  // Tableau contenant tous les territoires.
  entities: OpenAdminTerritory[]
}

// Définit le service responsable de la récupération des territoires.
export default class TerritoryService 
{

  // URL de l'API Open Admin Data pour les territoires de la RDC.
  // private = accessible uniquement dans cette classe.
  // static = appartient directement à la classe.
  // readonly = sa valeur ne doit pas être modifiée.
  private static readonly API_URL = 'https://api.openadmindata.org/api/v1/cd/territory.json'

  /**
   * Récupère tous les territoires de la RDC
   * depuis l'API Open Admin Data.
   */
  public static async getTerritories(): Promise<OpenAdminTerritory[]> {

    // Commence un bloc permettant de gérer les erreurs.
    try 
    {
      // Effectue une requête HTTP GET vers l'API.
      // await attend la réponse de l'API.
      // OpenAdminTerritoryResponse indique à TypeScript
      // la structure attendue de la réponse.
      const response =
        await axios.get<OpenAdminTerritoryResponse>(

          // Utilise l'URL définie précédemment.
          this.API_URL,

          // Configuration supplémentaire de la requête Axios.
          {
            // Attend au maximum 10 secondes la réponse de l'API.
            timeout: 10000,
          }
        )


      // Affiche dans le terminal le nombre de territoires récupérés.
      console.log('Nombre de territoires Open Admin Data :', response.data.count)

      // Retourne uniquement la liste des territoires.
      // response.data = réponse envoyée par l'API.
      // entities = tableau des territoires.
      return response.data.entities

    } 
    catch (error) 
    {
      // Affiche l'erreur complète dans le terminal.
      console.error('Erreur Open Admin Data territoires :', error)

      // Génère une nouvelle erreur compréhensible
      // pour le reste de l'application.
      throw new Error('Impossible de récupérer les territoires depuis Open Admin Data.')
    }
  }
}