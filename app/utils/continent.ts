/**
 * Traduction des noms de continents
 * de l'anglais vers le français.
 */
export const continentTranslations: Record<string, string> = {
  'Africa': 'Afrique',
  'Antarctica': 'Antarctique',
  'Asia': 'Asie',
  'Europe': 'Europe',
  'North America': 'Amérique du Nord',
  'Oceania': 'Océanie',
  'South America': 'Amérique du Sud',
}

/**
 * Traduit le nom d'un continent en français.
 *
 * Exemple :
 * translateContinent('Africa')
 * retourne : 'Afrique'
 */
export function translateContinent(name: string): string {
  return continentTranslations[name] ?? name
}
