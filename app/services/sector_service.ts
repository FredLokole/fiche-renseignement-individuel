import axios from 'axios'

export interface OpenAdminSector {
  id: string
  name_local: string
  name_en: string
  slug: string

  lat?: number
  lon?: number

  parent_id?: string
  parent_name_local?: string
  parent_name_en?: string
}

interface OpenAdminSectorResponse {
  country: {
    code: string
    name_en: string
  }

  level: {
    key: string
    name_local: string
    name_en: string
  }

  count: number

  entities: OpenAdminSector[]
}

export default class SectorService {
  private static readonly API_URL =
    'https://api.openadmindata.org/api/v1/cd/sector.json'

  public static async getSectors(): Promise<OpenAdminSector[]> {
    try {
      const response =
        await axios.get<OpenAdminSectorResponse>(
          this.API_URL,
          {
            timeout: 10000,
          }
        )

      console.log(
        'Nombre de secteurs Open Admin Data :',
        response.data.count
      )

      return response.data.entities
    } catch (error) {
      console.error(
        'Erreur Open Admin Data secteurs :',
        error
      )

      throw new Error('Impossible de récupérer les secteurs depuis Open Admin Data.')
    }
  }
}