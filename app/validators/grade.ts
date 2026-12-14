import vine, { SimpleMessagesProvider } from '@vinejs/vine'

/**
 * =====================================================
 * VALIDATEUR AJOUT GRADE
 * =====================================================
 */

const gradeSchema = vine.object({
  name_grade: vine
    .string()
    .trim()
    .minLength(3)
    .maxLength(100)
    // Autorise les lettres, chiffres et certains séparateurs
    .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
    .unique({
      table: 'grades',
      column: 'name_grade',
      caseInsensitive: true,
    })
    .transform((value) => {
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
      ]
      // Nettoyage des espaces
      const valeur = value.trim()
      /*
       * Si la valeur correspond à un code du type :
       * ATA1, ATA2, ATB1, ATC3, etc.
       *
       * Exemple :
       * ata1  → ATA1
       * Ata2  → ATA2
       * atb1  → ATB1
       */
      if (/^[a-zA-Z]+[0-9]+$/.test(valeur)) {
        return valeur.toUpperCase()
      }

      /*
       * Pour les noms classiques :
       * chef de bureau → Chef de bureau
       * inspecteur général → Inspecteur général
       * sous-directeur → Sous-Directeur
       */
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
    }),
})

export const gradeValidator = vine.create(gradeSchema)

gradeValidator.messagesProvider = new SimpleMessagesProvider({
  'name_grade.required': 'Le nom du grade est obligatoire.',
  'name_grade.minLength': 'Le nom du grade doit contenir au moins 3 caractères.',
  'name_grade.maxLength': 'Le nom du grade ne peut pas dépasser 100 caractères.',
  'name_grade.regex': 'Le nom du grade contient des caractères non autorisés.',
  'name_grade.database.unique': 'Ce grade existe déjà dans la base de données.',
})

/**
 * =====================================================
 * VALIDATEUR MODIFICATION GRADE
 * =====================================================
 */

export const updateGradeValidator = vine.withMetaData<{ gradeId: number }>().create(
  vine.object({
    name_grade: vine
      .string()
      .trim()
      .minLength(3)
      .maxLength(100)
      // Lettres, chiffres et caractères autorisés
      .regex(/^[A-Za-zÀ-ÿ0-9]+(?:[\s'’.,()/-][A-Za-zÀ-ÿ0-9]+)*$/)
      .unique({
        table: 'grades',
        column: 'name_grade',
        caseInsensitive: true,

        // Ignore le grade actuellement modifié
        filter: (db, _value, field) => {
          db.whereNot('id', field.meta.gradeId)
        },
      })

      .transform((value) => {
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
        ]
        const valeur = value.trim()

        /*
         * Les codes de grade comme :
         * ATA1
         * ATA2
         * ATB1
         * ATB2
         * ATC1
         *
         * restent entièrement en majuscules.
         */
        if (/^[a-zA-Z]+[0-9]+$/.test(valeur)) {
          return valeur.toUpperCase()
        }

        /*
         * Pour les grades classiques :
         *
         * chef de bureau → Chef de bureau
         * directeur général → Directeur général
         * sous-directeur → Sous-Directeur
         */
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
      }),
  })
)

updateGradeValidator.messagesProvider = new SimpleMessagesProvider({
  'name_grade.required': 'Le nom du grade est obligatoire.',
  'name_grade.minLength': 'Le nom du grade doit contenir au moins 3 caractères.',
  'name_grade.maxLength': 'Le nom du grade ne peut pas dépasser 100 caractères.',
  'name_grade.regex': 'Le nom du grade contient des caractères non autorisés.',
  'name_grade.database.unique': 'Ce grade existe déjà dans la base de données.',
})
