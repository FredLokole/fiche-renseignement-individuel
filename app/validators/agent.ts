// On importe VineJS et le fournisseur de messages personnalisés
import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT AGENT
 * =====================================================
 */

// Schéma de validation des données d'un nouvel agent
const agentSchema = vine.object({
  // Règle pour le Nom
  last_name: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .toUpperCase(),

  // Règle pour le Post-Nom
  middle_name: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
    .toUpperCase(),

  // Règle pour le Prénom
  first_name: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      return value.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
        return separateur + lettre.toUpperCase()
      })
    }),

  // Règle pour le Lieu de naissance
  place_of_birth: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(50)
    .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
    .transform((value) => {
      return value.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
        return separateur + lettre.toUpperCase()
      })
    }),

  //Règle pour la date de naissance
  date_of_birth: vine.date().before('today'),

  // Règle pour le sexe
  gender: vine.enum(['Masculin', 'Féminin']),

  // Règle pour l'état civil
  marital_status: vine.enum(['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),

  // Règle pour le numéro de téléphone (facultative)
  phone_number: vine
    .string()
    .trim()
    .minLength(9)
    .maxLength(20)
    .regex(/^(\+243|0)?(8|9)\d{8}$/)
    .unique({ table: 'agents', column: 'phone_number', caseInsensitive: true })
    .optional(),

  // Règle pour l'adresse e-mail (facultative)
  email: vine
    .string()
    .trim()
    .toLowerCase()
    .email()
    .maxLength(100)
    .unique({
      table: 'agents',
      column: 'email',
      caseInsensitive: true,
    })
    .optional(),

  address: vine.string().trim().minLength(5).maxLength(150),

  photo: vine.file({ size: '2mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] }).optional(),

  supervisor_id: vine
    .number()
    .positive()
    .exists({
      table: 'hierarchical_supervisors',
      column: 'id',
    })
    .optional(),

  sector_id: vine.number().positive().exists({
    table: 'sectors',
    column: 'id',
  }),

  nationality_id: vine.number().positive().exists({
    table: 'nationalities',
    column: 'id',
  }),
})

// Création du validateur d'ajout
export const agentValidator = vine.create(agentSchema)

// Ajoute des messages d'erreur personnalisés
agentValidator.messagesProvider = new SimpleMessagesProvider({
  // NOM
  'last_name.required': 'Le nom est obligatoire.',
  'last_name.minLength': 'Le nom doit contenir au moins 3 caractères.',
  'last_name.maxLength': 'Le nom ne peut pas dépasser 50 caractères.',
  'last_name.regex': 'Le nom ne doit contenir que des lettres et des espaces.',

  // POST-NOM

  'middle_name.required': 'Le postnom est obligatoire.',
  'middle_name.minLength': 'Le postnom doit contenir au moins 3 caractères.',
  'middle_name.maxLength': 'Le postnom ne peut pas dépasser 50 caractères.',
  'middle_name.regex': 'Le postnom ne doit contenir que des lettres et des espaces.',

  // PRÉNOM
  'first_name.required': 'Le prénom est obligatoire.',
  'first_name.minLength': 'Le prénom doit contenir au moins 3 caractères.',
  'first_name.maxLength': 'Le prénom ne peut pas dépasser 50 caractères.',
  'first_name.regex': 'Le prénom ne doit contenir que des lettres, des espaces ou des tirets.',

  // LIEU DE NAISSANCE
  'place_of_birth.required': 'Le lieu de naissance est obligatoire.',
  'place_of_birth.minLength': 'Le lieu de naissance doit contenir au moins 3 caractères.',
  'place_of_birth.maxLength': 'Le lieu de naissance ne peut pas dépasser 50 caractères.',
  'place_of_birth.regex':
    'Le lieu de naissance ne doit contenir que des lettres, des espaces ou des tirets.',

  // DATE DE NAISSANCE
  'date_of_birth.required': 'La date de naissance est obligatoire.',
  'date_of_birth.date': 'La date de naissance est invalide.',
  'date_of_birth.date.before': 'La date de naissance doit être antérieure à aujourd’hui.',
  'date_of_birth.before': 'La date de naissance doit être antérieure à aujourd’hui.',
  'date.before': 'La date de naissance doit être antérieure à aujourd’hui.',

  // SEXE
  'gender.required': 'Le sexe est obligatoire.',
  'gender.enum': 'Le sexe sélectionné est invalide.',

  // ÉTAT CIVIL
  'marital_status.required': "L'état civil est obligatoire.",
  'marital_status.enum': "L'état civil sélectionné est invalide.",

  // TÉLÉPHONE
  'phone_number.minLength': 'Le numéro de téléphone doit contenir au moins 9 chiffres.',
  'phone_number.maxLength': 'Le numéro de téléphone ne peut pas dépasser 20 chiffres.',
  'phone_number.regex': 'Le numéro de téléphone est invalide.',
  'phone_number.unique': 'Ce numéro de téléphone est déjà utilisé.',
  'phone_number.database.unique': 'Ce numéro de téléphone est déjà utilisé.',

  // EMAIL
  'email.email': 'Veuillez saisir une adresse e-mail valide.',
  'email.maxLength': "L'adresse e-mail ne peut pas dépasser 100 caractères.",
  'email.unique': 'Cette adresse e-mail est déjà utilisée.',
  'email.database.unique': 'Cette adresse e-mail est déjà utilisée.',

  // ADRESSE
  'address.required': 'L’adresse complète est obligatoire.',
  'address.string': "L'adresse doit être une chaîne de caractères.",
  'address.minLength': "L'adresse doit contenir au moins 5 caractères.",
  'address.maxLength': "L'adresse ne peut pas dépasser 150 caractères.",

  // PHOTO
  'photo.file': 'La photo sélectionnée est invalide.',
  'file.size': 'La photo ne doit pas dépasser 2 Mo.',
  'file.extname': 'La photo doit être au format JPG, JPEG, PNG ou WEBP.',

  // SUPERVISEUR
  'supervisor_id.number': 'Le superviseur sélectionné est invalide.',
  'supervisor_id.positive': 'Le superviseur sélectionné est invalide.',
  'supervisor_id.database.exists': 'Le superviseur sélectionné est introuvable.',

  // SECTEUR
  'sector_id.required': 'Le secteur est obligatoire.',
  'sector_id.number': 'Le secteur sélectionné est invalide.',
  'sector_id.positive': 'Le secteur sélectionné est invalide.',
  'sector_id.database.exists': 'Le secteur sélectionné est introuvable.',

  // NATIONALITÉ
  'nationality_id.required': 'La nationalité est obligatoire.',
  'nationality_id.number': 'La nationalité sélectionnée est invalide.',
  'nationality_id.positive': 'La nationalité sélectionnée est invalide.',
  'nationality_id.database.exists': 'La nationalité sélectionnée est introuvable.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION AGENT
 * =====================================================
 */

// Schéma de validation utilisé lors de la modification d'un agent.
// L'identifiant de l'agent est transmis dans les métadonnées afin d'ignorer
// ses propres valeurs lors des contrôles d'unicité.
export const updateAgentValidator = vine.withMetaData<{ agentId: number }>().create(
  vine.object({
    last_name: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
      .toUpperCase(),
    middle_name: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:\s[A-Za-zÀ-ÿ]+)*$/)
      .toUpperCase(),
    first_name: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
      .transform((value) => {
        return value.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
      }),

    place_of_birth: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(50)
      .regex(/^[A-Za-zÀ-ÿ]+(?:[\s-][A-Za-zÀ-ÿ]+)*$/)
      .transform((value) => {
        return value.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
      }),

    date_of_birth: vine.date().before('today'),
    gender: vine.enum(['Masculin', 'Féminin']),
    marital_status: vine.enum(['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)']),

    phone_number: vine
      .string()
      .trim()
      .minLength(9)
      .maxLength(20)
      .regex(/^(\+243|0)?(8|9)\d{8}$/)
      .unique({
        table: 'agents',
        column: 'phone_number',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.agentId)
        },
      })
      .optional(),

    email: vine
      .string()
      .trim()
      .toLowerCase()
      .email()
      .maxLength(100)
      .unique({
        table: 'agents',
        column: 'email',
        caseInsensitive: true,
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.agentId)
        },
      })
      .optional(),

    address: vine
      .string()
      .trim()
      .minLength(5)
      .maxLength(150)
      .transform((value) => {
        return value.toLowerCase().replace(/(^|[\s-])([a-zà-ÿ])/g, (_, separateur, lettre) => {
          return separateur + lettre.toUpperCase()
        })
      }),

    photo: vine.file({ size: '2mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] }).optional(),

    supervisor_id: vine
      .number()
      .positive()
      .exists({
        table: 'hierarchical_supervisors',
        column: 'id',
      })
      .optional(),

    sector_id: vine.number().positive().exists({
      table: 'sectors',
      column: 'id',
    }),

    nationality_id: vine.number().positive().exists({
      table: 'nationalities',
      column: 'id',
    }),
  })
)

// Messages personnalisés du validateur de modification.
updateAgentValidator.messagesProvider = new SimpleMessagesProvider({
  'last_name.required': 'Le nom est obligatoire.',
  'last_name.minLength': 'Le nom doit contenir au moins 3 caractères.',
  'last_name.maxLength': 'Le nom ne peut pas dépasser 50 caractères.',
  'last_name.regex': 'Le nom ne doit contenir que des lettres et des espaces.',

  'middle_name.required': 'Le postnom est obligatoire.',
  'middle_name.minLength': 'Le postnom doit contenir au moins 3 caractères.',
  'middle_name.maxLength': 'Le postnom ne peut pas dépasser 50 caractères.',
  'middle_name.regex': 'Le postnom ne doit contenir que des lettres et des espaces.',

  'first_name.required': 'Le prénom est obligatoire.',
  'first_name.minLength': 'Le prénom doit contenir au moins 3 caractères.',
  'first_name.maxLength': 'Le prénom ne peut pas dépasser 50 caractères.',
  'first_name.regex': 'Le prénom ne doit contenir que des lettres, des espaces ou des tirets.',

  'place_of_birth.required': 'Le lieu de naissance est obligatoire.',
  'place_of_birth.minLength': 'Le lieu de naissance doit contenir au moins 3 caractères.',
  'place_of_birth.maxLength': 'Le lieu de naissance ne peut pas dépasser 50 caractères.',
  'place_of_birth.regex':
    'Le lieu de naissance ne doit contenir que des lettres, des espaces ou des tirets.',

  'date_of_birth.required': 'La date de naissance est obligatoire.',
  'date_of_birth.date': 'La date de naissance est invalide.',
  'date_of_birth.before': 'La date de naissance doit être antérieure à aujourd’hui.',

  'gender.required': 'Le sexe est obligatoire.',
  'gender.enum': 'Le sexe sélectionné est invalide.',

  'marital_status.required': "L'état civil est obligatoire.",
  'marital_status.enum': "L'état civil sélectionné est invalide.",

  'phone_number.minLength': 'Le numéro de téléphone doit contenir au moins 9 chiffres.',
  'phone_number.maxLength': 'Le numéro de téléphone ne peut pas dépasser 20 chiffres.',
  'phone_number.regex': 'Le numéro de téléphone est invalide.',
  'phone_number.database.unique': 'Ce numéro de téléphone est déjà utilisé.',

  'email.email': 'Veuillez saisir une adresse e-mail valide.',
  'email.maxLength': "L'adresse e-mail ne peut pas dépasser 100 caractères.",
  'email.database.unique': 'Cette adresse e-mail est déjà utilisée.',

  'address.required': 'L’adresse complète est obligatoire.',
  'address.string': "L'adresse doit être une chaîne de caractères.",
  'address.minLength': "L'adresse doit contenir au moins 5 caractères.",
  'address.maxLength': "L'adresse ne peut pas dépasser 150 caractères.",

  'photo.file': 'La photo sélectionnée est invalide.',
  'file.size': 'La photo ne doit pas dépasser 2 Mo.',
  'file.extname': 'La photo doit être au format JPG, JPEG, PNG ou WEBP.',

  'supervisor_id.number': 'Le superviseur sélectionné est invalide.',
  'supervisor_id.positive': 'Le superviseur sélectionné est invalide.',
  'supervisor_id.database.exists': 'Le superviseur sélectionné est introuvable.',

  'sector_id.required': 'Le secteur est obligatoire.',
  'sector_id.number': 'Le secteur sélectionné est invalide.',
  'sector_id.positive': 'Le secteur sélectionné est invalide.',
  'sector_id.database.exists': 'Le secteur sélectionné est introuvable.',

  'nationality_id.required': 'La nationalité est obligatoire.',
  'nationality_id.number': 'La nationalité sélectionnée est invalide.',
  'nationality_id.positive': 'La nationalité sélectionnée est invalide.',
  'nationality_id.database.exists': 'La nationalité sélectionnée est introuvable.',
})
