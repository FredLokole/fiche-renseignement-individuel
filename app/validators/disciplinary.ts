import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR DOSSIER DISCIPLINAIRE (AJOUT & MODIFICATION)
 * =====================================================
 */

const disciplinarySchema = vine.object({
    // Date d'ouverture du dossier disciplinaire
    opening_date: vine.date(),

    // Grief / accusation portée contre l'agent
    charge_against: vine.string().trim().minLength(3).maxLength(255)
    // Autorise les lettres, espaces et caractères spéciaux
    // Les chiffres sont interdits
    .regex(/^[\p{L}\s\p{P}\p{S}]+$/u)
    .transform((value) => {
        // Transforme tout en minuscules
        // Exemple : ABSENCE INJUSTIFIEER devient absence injustifiée
        let texte = value.toLowerCase()
        // met uniquement la première lettre en majuscule
        // Exemple : Absence injustifiée
        texte = texte.charAt(0).toUpperCase() + texte.slice(1)
        // Première lettre après ., ! ou ? en majuscule
        texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu,(_, ponctuation, lettre) => 
        {
            return ponctuation + lettre.toUpperCase()
        })
        return texte
    }),

    // Date de clôture (facultative)
    closing_date: vine.date().optional(),

    // Grief retenu après examen (facultatif)
    upheld_charges: vine.string().trim().minLength(2).maxLength(255)
    // Autorise les lettres, espaces et caractères spéciaux
    // Les chiffres sont interdits
    .regex(/^[\p{L}\s\p{P}\p{S}]+$/u).optional()
    .transform((value) => {
        // Met tout le texte en minuscules
        // Exemple : ABSENCE INJUSTIFIEE. → absence injustifiee.
        let texte = value.toLowerCase()
        // met uniquement la première lettre en majuscule
        // Exemple : Absence injustifiée
        texte = texte.charAt(0).toUpperCase() + texte.slice(1)
        // Première lettre après ., ! ou ? en majuscule
        texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu,(_, ponctuation, lettre) => 
        {
            return ponctuation + lettre.toUpperCase()
        })
        return texte
        
    }),

    // Peine infligée / Sanction (facultative)
    penalty_imposed: vine.string().trim().minLength(2).maxLength(255).regex(/^[\p{L}\p{N}\s\p{P}\p{S}]+$/u).optional()
    .transform((value) => {
        // Met tout le texte en minuscules
        // Exemple : ABSENCE INJUSTIFIEE. → absence injustifiee.
        let texte = value.toLowerCase()
        // met uniquement la première lettre en majuscule
        // Exemple : Absence injustifiée
        texte = texte.charAt(0).toUpperCase() + texte.slice(1)
        // Première lettre après ., ! ou ? en majuscule
        texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu,(_, ponctuation, lettre) => 
        {
            return ponctuation + lettre.toUpperCase()
        })
        return texte
        
    }),

    // Décision (facultative)
    decision: vine.string().trim().minLength(2).maxLength(255).regex(/^[\p{L}\s\p{P}\p{S}]+$/u).optional()
    .transform((value) => {
        // Met tout le texte en minuscules
        // Exemple : ABSENCE INJUSTIFIEE. → absence injustifiee.
        let texte = value.toLowerCase()
        // met uniquement la première lettre en majuscule
        // Exemple : Absence injustifiée
        texte = texte.charAt(0).toUpperCase() + texte.slice(1)
        // Première lettre après ., ! ou ? en majuscule
        texte = texte.replace(/([.!?]+[\s]+)([a-zà-ÿ])/gu,(_, ponctuation, lettre) => 
        {
            return ponctuation + lettre.toUpperCase()
        })
        return texte
        
    }),

    // Agent associé
    agent_id: vine.number().positive().exists({
        table: 'agents',
        column: 'id',
    }),
})

export const disciplinaryValidator = vine.create(disciplinarySchema)
export const updateDisciplinaryValidator = vine.create(disciplinarySchema)

const disciplinaryMessages = {
    'opening_date.required': "La date d'ouverture est obligatoire.",
    'opening_date.date': "La date d'ouverture est invalide.",

    'charge_against.required': "Le grief ou motif d'accusation est obligatoire.",
    'charge_against.string': "Le grief doit être une chaîne de caractères.",
    'charge_against.minLength': "Le grief doit contenir au moins 3 caractères.",
    'charge_against.maxLength': "Le grief ne peut pas dépasser 255 caractères.",
    'charge_against.regex': 'Le grief ne doit pas contenir de chiffres. Les lettres, espaces et signes de ponctuation sont autorisé.',

    'closing_date.date': "La date de clôture est invalide.",

    'upheld_charges.string': "Les griefs retenus doivent être une chaîne de caractères.",
    'upheld_charges.minLength': "Les griefs retenus doivent contenir au moins 2 caractères.",
    'upheld_charges.maxLength': "Les griefs retenus ne peuvent pas dépasser 255 caractères.",
    'upheld_charges.regex': 'Les griefs retenus ne doivent pas contenir de chiffres. Les lettres, espaces et signes de ponctuation sont autorisé.',

    'penalty_imposed.string': "La peine infligée doit être une chaîne de caractères.",
    'penalty_imposed.minLength': "La peine infligée doit contenir au moins 2 caractères.",
    'penalty_imposed.maxLength': "La peine infligée ne peut pas dépasser 255 caractères.",
    'penalty_imposed.regex': 'La peine ne doit contenir que des chiffres, lettres, espaces ou signes de ponctuation.',

    'decision.string': "La décision doit être une chaîne de caractères.",
    'decision.minLength': "La décision doit contenir au moins 2 caractères.",
    'decision.maxLength': "La décision ne peut pas dépasser 255 caractères.",
    'decision.regex': 'La décision ne doit pas contenir de chiffres. Les lettres, espaces et signes de ponctuation sont autorisé.',

    'agent_id.required': "L'agent associé est obligatoire.",
    'agent_id.number': "L'identifiant de l'agent est invalide.",
    'agent_id.positive': "L'identifiant de l'agent est invalide.",
    'agent_id.database.exists': "L'agent sélectionné est introuvable.",
}

disciplinaryValidator.messagesProvider = new SimpleMessagesProvider(disciplinaryMessages)
updateDisciplinaryValidator.messagesProvider = new SimpleMessagesProvider(disciplinaryMessages)