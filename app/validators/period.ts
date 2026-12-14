import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Fonction de formatage pour les textes de périodes.
 */
const formatPeriod = (value: string) => {
  const motsMinuscules = [
    'de',
    'des',
    'du',
    'd',
    'd’',
    'et',
    'la',
    'le',
    'les',
    'en',
    'au',
    'aux',
    'pour',
    'à',
  ]
  return value
    .trim()
    .toLowerCase()
    .replace(/(^|[\s'’(/-])([a-zà-ÿ0-9])/g, (_, separateur, lettre) => {
      return separateur + lettre.toUpperCase()
    })
    .split(' ')
    .map((mot, index) => {
      const motMinuscule = mot.toLowerCase()
      if (index !== 0 && motsMinuscules.includes(motMinuscule)) {
        return motMinuscule
      }
      return mot
    })
    .join(' ')
}

/**
 * =====================================================
 * VALIDATEUR AJOUT ET MODIFICATION PERIODE
 * =====================================================
 */
const periodSchema = vine.object({
  name_period: vine.string().trim().minLength(2).maxLength(50).transform(formatPeriod),

  type_period: vine.enum(['Annuelle', 'Semestrielle', 'Trimestrielle', 'Mensuelle']),

  start_date: vine.date(),

  end_date: vine.date().afterOrSameAs('start_date').optional().nullable(),
})

export const periodValidator = vine.create(periodSchema)
export const updatePeriodValidator = vine.create(periodSchema)

const periodMessages = {
  'name_period.required': 'Le nom de la période est obligatoire.',
  'name_period.string': 'Le nom de la période doit être une chaîne de caractères.',
  'name_period.minLength': 'Le nom de la période doit contenir au moins 2 caractères.',
  'name_period.maxLength': 'Le nom de la période ne peut pas dépasser 50 caractères.',

  'type_period.required': 'Le type de période est obligatoire.',
  'type_period.enum': 'Le type de période doit être annuel, semestriel, trimestriel ou mensuel.',

  'start_date.required': 'La date de début est obligatoire.',
  'start_date.date': 'La date de début est invalide.',

  'end_date.date': 'La date de fin est invalide.',
  'end_date.afterOrSameAs': 'La date de fin doit être postérieure ou égale à la date de début.',
  'end_date.date.afterOrSameAs':
    'La date de fin doit être postérieure ou égale à la date de début.',
  'date.afterOrSameAs': 'La date de fin doit être postérieure ou égale à la date de début.',
}

periodValidator.messagesProvider = new SimpleMessagesProvider(periodMessages)
updatePeriodValidator.messagesProvider = new SimpleMessagesProvider(periodMessages)
