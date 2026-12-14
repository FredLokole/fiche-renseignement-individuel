import vine from '@vinejs/vine'

/*
|--------------------------------------------------------------------------
| Validateur : modification des informations générales d'un agent
|--------------------------------------------------------------------------
|
| Ce validateur concerne uniquement :
| 1. Informations personnelles
| 2. Parents
| 3. Conjoint
| 4. Enfants
| 5. Études
| 6. Expériences professionnelles
|
| Les autres modules conservent leurs propres traitements.
|
*/

// =====================================================
// OUTILS DE NORMALISATION
// =====================================================
const nameRegex = /^[A-Za-zÀ-ÿ]+(?:[\s'-][A-Za-zÀ-ÿ]+)*$/

const normalizeName = (value: string) => {
  return value.toLowerCase().replace(/(^|[\s'-])([a-zà-ÿ])/g, (_, separator, letter) => {
    return separator + letter.toUpperCase()
  })
}

const normalizePhase = (value: string) => {
  // Transforme tout en minuscules
  // Exemple : FIN DE STAGE devient fin de stage
  const texte = value.toLowerCase()
  // met uniquement la première lettre en majuscule
  // Exemple : Fin de stage
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}

const normalizeTitle = (value: string) => {
  const lowercaseWords = [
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
  ]
  return normalizeName(value)
    .split(' ')
    .map((word, index) => {
      if (index !== 0 && lowercaseWords.includes(word.toLowerCase())) {
        return word.toLowerCase()
      }
      return word
    })
    .join(' ')
}

// =====================================================
// SCHÉMA PRINCIPAL
// =====================================================
const detailsAgentsSchema = vine.object({
  // =====================================================
  // 1. INFORMATIONS PERSONNELLES
  // =====================================================
  lastName: vine.string().trim().minLength(3).maxLength(50).regex(nameRegex).toUpperCase(),
  middleName: vine.string().trim().maxLength(50).regex(nameRegex).toUpperCase().optional(),
  firstName: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(nameRegex)
    .transform(normalizeName),

  placeOfBirth: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(nameRegex)
    .transform(normalizeName),
  dateOfBirth: vine.date().before('today'),
  gender: vine.enum(['Masculin', 'Féminin']),

  maritalStatus: vine.enum(['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),

  phoneNumber: vine
    .string()
    .trim()
    .minLength(9)
    .maxLength(20)
    .regex(/^\+243[89]\d{8}$/),
  email: vine.string().trim().toLowerCase().email().maxLength(100).optional(),
  address: vine.string().trim().minLength(5).maxLength(150),

  supervisorId: vine
    .number()
    .positive()
    .exists({ table: 'hierarchical_supervisors', column: 'id' })
    .optional(),
  sectorId: vine.number().positive().exists({ table: 'sectors', column: 'id' }),
  nationalityId: vine.number().positive().exists({ table: 'nationalities', column: 'id' }),

  // =====================================================
  // 2. PARENTS
  // =====================================================
  parents: vine
    .array(
      vine.object({
        id: vine.number().positive().optional(),
        fullNameParent: vine
          .string()
          .trim()
          .minLength(3)
          .maxLength(100)
          .regex(nameRegex)
          .transform(normalizeName)
          .optional(),
        typeParent: vine.enum(['Père', 'Mère']).optional(),
        statusParent: vine.enum(['Vivant', 'Décédé']).optional(),
        _delete: vine.enum(['0', '1']).optional(),
      })
    )
    .optional(),

  // =====================================================
  // 3. CONJOINT
  // =====================================================
  spouse: vine
    .object({
      id: vine.number().positive().optional(),
      fullNameSpouse: vine
        .string()
        .trim()
        .minLength(3)
        .maxLength(100)
        .regex(nameRegex)
        .transform(normalizeName)
        .optional(),
      phoneNumber: vine
        .string()
        .trim()
        .minLength(9)
        .maxLength(20)
        .regex(/^\+243[89]\d{8}$/)
        .optional(),
      _delete: vine.enum(['0', '1']).optional(),
    })
    .optional(),

  // =====================================================
  // 4. ENFANTS
  // =====================================================
  children: vine
    .array(
      vine.object({
        id: vine.number().positive().optional(),
        fullNameChild: vine
          .string()
          .trim()
          .minLength(3)
          .maxLength(100)
          .regex(nameRegex)
          .transform(normalizeName)
          .optional(),
        dateBirthChild: vine.date().beforeOrEqual('today').optional(),
        statusChild: vine
          .enum(['Légitime', 'Naturel(le)', 'Adopté(e)', 'Reconnu(e)', 'Sous tutelle'])
          .optional(),
        observationChild: vine.string().trim().maxLength(255).optional(),
        _delete: vine.enum(['0', '1']).optional(),
      })
    )
    .optional(),

  // =====================================================
  // 5. ÉTUDES
  // =====================================================
  studies: vine
    .array(
      vine.object({
        id: vine.number().positive().optional(),
        level: vine
          .enum([
            'Primaire',
            'Secondaire',
            'Humanités',
            'Graduat',
            'Licence',
            'Master',
            'Doctorat',
            'Autres',
          ])
          .optional(),
        institutionName: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(150)
          .transform(normalizeTitle)
          .optional(),
        locationStudy: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(150)
          .transform(normalizeName)
          .optional(),
        fieldOfStudy: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(100)
          .transform(normalizeTitle)
          .optional(),
        titleObtained: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(50)
          .transform(normalizeTitle)
          .optional(),
        yearStudy: vine
          .number()
          .min(1950)
          .max(new Date().getFullYear() + 1)
          .optional(),
        _delete: vine.enum(['0', '1']).optional(),
      })
    )
    .optional(),

  // =====================================================
  // 6. EXPÉRIENCES PROFESSIONNELLES
  // =====================================================
  experiences: vine
    .array(
      vine.object({
        id: vine.number().positive().optional(),
        institutionPrevious: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(150)
          .transform(normalizeTitle)
          .optional(),
        positionHeld: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(150)
          .transform(normalizeTitle)
          .optional(),
        localizationPrevious: vine.string().trim().minLength(2).maxLength(150).optional(),
        startDate: vine.date().beforeOrEqual('today').optional(),
        endDate: vine.date().beforeOrEqual('today').optional(),
        reasonForLeaving: vine
          .string()
          .trim()
          .minLength(2)
          .maxLength(255)
          .transform(normalizePhase)
          .optional(),
        _delete: vine.enum(['0', '1']).optional(),
      })
    )
    .optional(),
})

// =====================================================
// EXPORTATION
// =====================================================
export const updateAgentDetailsValidator = vine.create(detailsAgentsSchema)
