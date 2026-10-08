// Importe Axios, une bibliothèque permettant d'effectuer des requêtes HTTP
// vers une API REST.
import axios from 'axios'

// Définit la structure d'une province retournée par Open Admin Data.
export interface OpenAdminProvince 
{
  // Identifiant unique de la province.
  id: string

  // Nom de la province dans la langue locale.
  name_local: string

  // Nom de la province en anglais.
  name_en: string

  // Nom simplifié utilisé dans les URL ou pour identifier la province.
  slug: string

  // Latitude de la province.
  // Le "?" signifie que cette propriété est facultative.
  lat?: number

  // Longitude de la province.
  // Le "?" signifie également que cette propriété est facultative.
  lon?: number
}

// Décrit la structure complète de la réponse envoyée par l'API.
interface OpenAdminProvinceResponse 
{
  // Informations concernant le pays.
  country: {

    // Code ISO du pays.
    // Pour la RDC, il s'agit généralement de "CD".
    code: string

    // Nom du pays en anglais.
    name_en: string
  }

  // Informations concernant le niveau administratif demandé.
  level: {

    // Identifiant du niveau administratif.
    // Exemple : province.
    key: string

    // Nom du niveau dans la langue locale.
    name_local: string

    // Nom du niveau en anglais.
    name_en: string
  }

  // Nombre total de provinces retournées par l'API.
  count: number

  // Tableau contenant toutes les provinces.
  // Chaque élément respecte l'interface OpenAdminProvince.
  entities: OpenAdminProvince[]
}

// Déclare la classe ProvinceService.
// Cette classe contient la logique permettant de communiquer
// avec l'API Open Admin Data pour récupérer les provinces.
export default class ProvinceService 
{
  // Déclare l'URL de l'API Open Admin Data.
  // "private" signifie que cette constante ne peut être utilisée
  // directement qu'à l'intérieur de cette classe.
  // "static" signifie qu'on peut y accéder sans créer
  // une instance de ProvinceService.
  // "readonly" signifie que sa valeur ne peut pas être modifiée
  // après sa déclaration.
  private static readonly API_URL = 'https://api.openadmindata.org/api/v1/cd/province.json'

  // Déclare une méthode permettant de récupérer les provinces.
  // "public" signifie que cette méthode peut être appelée
  // depuis d'autres fichiers.
  // "static" signifie qu'on peut appeler cette méthode directement
  // avec ProvinceService.getProvinces().
  // "async" signifie que la méthode effectue une opération
  // asynchrone, ici une requête HTTP.
  // "Promise<OpenAdminProvince[]>" signifie que la méthode
  // retournera, après son exécution, un tableau de provinces.
  public static async getProvinces(): Promise<OpenAdminProvince[]> {

    // Commence un bloc "try".
    // Le code à l'intérieur sera surveillé afin de détecter
    // les éventuelles erreurs.
    try {


      // Envoie une requête HTTP GET vers l'API Open Admin Data.
      // "await" attend que l'API réponde avant de continuer.
      // "<OpenAdminProvinceResponse>" indique à TypeScript
      // la structure attendue de la réponse.
      const response = await axios.get<OpenAdminProvinceResponse>(

        // Utilise l'URL définie précédemment.
        this.API_URL,

        // Configure la requête HTTP.
        {
          // Définit le temps maximum d'attente à 10 secondes.
          // Si l'API ne répond pas après 10 secondes,
          // Axios déclenche une erreur.
          timeout: 10000,
        }
      )

      // Affiche dans le terminal le nombre de provinces
      // indiqué par l'API.
      // response.data contient les données retournées par l'API.
      // response.data.count contient le nombre de provinces.
      console.log('Nombre de provinces Open Admin Data :', response.data.count)

      // Retourne uniquement le tableau des provinces.
      // response.data.entities contient les provinces.
      // Le reste des informations de la réponse
      // (country, level, count) n'est pas retourné.
      return response.data.entities

    }

    // Si une erreur se produit dans le bloc try,
    // l'exécution arrive ici.
    catch (error) 
    {
      // Affiche l'erreur complète dans le terminal.
      console.error('Erreur Open Admin Data :', error)

      // Génère une nouvelle erreur avec un message
      // plus simple et compréhensible pour l'application.
      throw new Error('Impossible de récupérer les provinces depuis Open Admin Data.')
    }
  }
}