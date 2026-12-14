import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * Fonction de formatage pour les noms et types de structures.
 */
const formatStructure = (value: string) => {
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
  const valeur = value.trim()

  // Si c'est un sigle / acronyme court en majuscules (ex: DGI, DGRAD, SG, DRH, DAF, DSI)
  if (/^[A-Za-z0-9]+$/.test(valeur) && valeur.length <= 6 && valeur === valeur.toUpperCase()) {
    return valeur.toUpperCase()
  }

  return valeur
    .toLowerCase()
    .replace(/(^|[\s'’(/-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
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
 * VALIDATEUR AJOUT STRUCTURE
 * =====================================================
 */
const structureSchema = vine.object({
  name_structure: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatStructure),

  type_structure: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(60)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatStructure),

  parent_structure_id: vine
    .number()
    .positive()
    .exists({
      table: 'structures',
      column: 'id',
    })
    .optional()
    .nullable(),
})

export const structureValidator = vine.create(structureSchema)

structureValidator.messagesProvider = new SimpleMessagesProvider({
  'name_structure.required': 'Le nom de la structure est obligatoire.',
  'name_structure.minLength': 'Le nom de la structure doit contenir au moins 2 caractères.',
  'name_structure.maxLength': 'Le nom de la structure ne peut pas dépasser 150 caractères.',
  'name_structure.regex': 'Le nom de la structure contient des caractères non autorisés.',

  'type_structure.required': 'Le type de structure est obligatoire.',
  'type_structure.minLength': 'Le type de structure doit contenir au moins 2 caractères.',
  'type_structure.maxLength': 'Le type de structure ne peut pas dépasser 60 caractères.',
  'type_structure.regex': 'Le type de structure contient des caractères non autorisés.',

  'parent_structure_id.number': 'La structure parente sélectionnée est invalide.',
  'parent_structure_id.positive': 'La structure parente sélectionnée est invalide.',
  'parent_structure_id.database.exists': 'La structure parente sélectionnée est introuvable.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION STRUCTURE
 * =====================================================
 */
const updateStructureSchema = vine.object({
  name_structure: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(150)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatStructure),

  type_structure: vine
    .string()
    .trim()
    .minLength(2)
    .maxLength(60)
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .transform(formatStructure),

  parent_structure_id: vine
    .number()
    .positive()
    .exists({
      table: 'structures',
      column: 'id',
    })
    .optional()
    .nullable(),
})

export const updateStructureValidator = vine.create(updateStructureSchema)

updateStructureValidator.messagesProvider = new SimpleMessagesProvider({
  'name_structure.required': 'Le nom de la structure est obligatoire.',
  'name_structure.minLength': 'Le nom de la structure doit contenir au moins 2 caractères.',
  'name_structure.maxLength': 'Le nom de la structure ne peut pas dépasser 150 caractères.',
  'name_structure.regex': 'Le nom de la structure contient des caractères non autorisés.',

  'type_structure.required': 'Le type de structure est obligatoire.',
  'type_structure.minLength': 'Le type de structure doit contenir au moins 2 caractères.',
  'type_structure.maxLength': 'Le type de structure ne peut pas dépasser 60 caractères.',
  'type_structure.regex': 'Le type de structure contient des caractères non autorisés.',

  'parent_structure_id.number': 'La structure parente sélectionnée est invalide.',
  'parent_structure_id.positive': 'La structure parente sélectionnée est invalide.',
  'parent_structure_id.database.exists': 'La structure parente sélectionnée est introuvable.',
})
