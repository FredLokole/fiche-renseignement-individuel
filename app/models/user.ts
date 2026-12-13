// Importe le schéma UserSchema qui contient les colonnes de la table users
import { UserSchema } from '#database/schema'
// Importe le service de hachage (hash) utilisé pour les mots de passe
import hash from '@adonisjs/core/services/hash'
// Importe la fonction compose qui permet de fusionner plusieurs classes en une seule
import { compose } from '@adonisjs/core/helpers'
// Importe le mixin qui ajoute les fonctionnalités d'authentification au modèle User
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { belongsTo, hasMany, hasOne } from '@adonisjs/lucid/orm'
import Agent from '#models/agent'
import Profil from '#models/profil'
import type { BelongsTo, HasMany, HasOne } from '@adonisjs/lucid/types/relations'
import Parent from '#models/parent'
import Child from '#models/child'
import Spouse from '#models/spouse'
import ProfessionalExperience from '#models/professional_experience'
import Study from '#models/study'
import DisciplinaryFile from '#models/disciplinary_file'
import Structure from '#models/structure'
import SituationAdministrative from '#models/situation_administrative'
import TrainingContinuou from '#models/training_continuou'
import LetterMission from '#models/letter_mission'
import Evaluation from '#models/evaluation'
import EvaluationScore from '#models/evaluation_score'
import ActivityLog from '#models/activity_log'
import Notification from '#models/notification'
import AppSetting from '#models/app_setting'
import Role from '#models/role'
import NotificationPreference from '#models/notification_preference'
import NotificationDeliveryLog from '#models/notification_delivery_log'
import UserPreference from '#models/user_preference'

/**
* Classe représentant un utilisateur.
*
* Elle hérite :
* - de UserSchema (les colonnes de la base de données)
* - des fonctionnalités d'authentification grâce à withAuthFinder(hash)
*/
export default class User extends compose(UserSchema, withAuthFinder(hash)) {

  /**
   * Vérifie si un OTP est valide (HASH sécurisé)
   */
  async verifyOtp(otp: string): Promise<boolean>
  {
    if (!this.otpCode) 
    {
      return false
    }

    return await hash.verify(this.otpCode, otp)
  }

  /**
   * Vérifie si l'OTP est expiré
   */
  isOtpExpired(): boolean
  {
    if (!this.otpExpiresAt) 
    {
      return true
    }

    // Compare en millisecondes pour éviter la comparaison DateTime vs Date
    return this.otpExpiresAt.toMillis() < Date.now()
  }

   /**
   * Vérifie si l'utilisateur peut encore tenter un OTP
   */
  canAttemptOtp() 
  {
    return this.otpAttempts < 4
  }

  /**
   * Réinitialise les données OTP après succès
  */
  clearOtp() 
  {
    this.otpCode = null
    this.otpExpiresAt = null
    this.otpAttempts = 0
    this.otpLastSentAt = null
  }


  /**
   * Vérifie le compte.
   * Marque le compte comme vérifié
   * puis supprime les informations OTP.
  */
  verify()
  {
    this.isVerified = true
    this.clearOtp()
  }

  /**
   * Vérifie si un nouvel OTP peut être renvoyé.
   * Il faut attendre 60 secondes entre deux envois.
  */
  canResendOtp(): boolean
  {
    // Aucun envoi précédent
    if (!this.otpLastSentAt)
    {
        return true
    }

    // Temps écoulé depuis le dernier envoi (en secondes)
    const seconds = Date.now() - this.otpLastSentAt.toMillis()

    // Autorise le renvoi après 60 secondes
    return seconds >= 60 * 1000
  }


  /**
  * Getter qui retourne les initiales de l'utilisateur.
  *
  * Exemples :
  * Username : "Alain Mukolo" → AM
  * Username : "Alain" → AL
  * Email : "boniface@gmail.com" → BN
  */
  get initials() 
  { 
    // Vérifie si username existe
    if (this.username) 
    {
      // Coupe le username au niveau des espaces
      // Exemple : "Alain Mukolo" devient ["Alain", "Mukolo"]
      const [first, last] = this.username.split(' ')
      // Vérifie que le prénom et le nom existent
      if (first && last) 
      {
        // Prend la première lettre du prénom
        // +
        // la première lettre du nom
        // puis transforme le résultat en majuscule
        return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
      }
      // Si l'utilisateur possède seulement un prénom
      // Exemple : Alain
      // retourne les deux premières lettres
      return `${first.slice(0, 2)}`.toUpperCase()
    }

    // Si username est vide mais que l'email existe
    if (this.email) 
    {
      // Coupe l'email au niveau du caractère "@"
      // Exemple :
      // boniface@gmail.com
      // devient
      // ["boniface", "gmail.com"]
      const [first] = this.email.split('@')
      // Retourne les deux premières lettres
      // Exemple :
      // boniface -> BN
      return `${first.slice(0, 2)}`.toUpperCase()
    }
    
    // Si username et email sont tous les deux vides,
    // retourne une chaîne vide
    return ''
  }

  // RELATION AVEC PROFIL
  @hasOne(() => Profil)
  declare profil: HasOne<typeof Profil>

  // Agents créés par cet utilisateur
  @hasMany(() => Agent, {
    foreignKey: 'createdBy',
  })
  declare createdAgents: HasMany<typeof Agent>

  // Agents modifiés par cet utilisateur
  @hasMany(() => Agent, {
    foreignKey: 'updatedBy',
  })
  declare updatedAgents: HasMany<typeof Agent>

  // Parents créés par cet utilisateur
  @hasMany(() => Parent, {
    foreignKey: 'createdBy',
  })
  declare createdParents: HasMany<typeof Parent>

  // Parents modifiés par cet utilisateur
  @hasMany(() => Parent, {
    foreignKey: 'updatedBy',
  })
  declare updatedParents: HasMany<typeof Parent>

  // Enfants créés par cet utilisateur
  @hasMany(() => Child, {
    foreignKey: 'createdBy',
  })
  declare createdChildren: HasMany<typeof Child>

  // Enfants modifiés par cet utilisateur
  @hasMany(() => Child, {
    foreignKey: 'updatedBy',
  })
  declare updatedChildren: HasMany<typeof Child>

  // Conjoints créés par cet utilisateur
  @hasMany(() => Spouse, {
    foreignKey: 'createdBy',
  })
  declare createdSpouses: HasMany<typeof Spouse>

  // Conjoints modifiés par cet utilisateur
  @hasMany(() => Spouse, {
    foreignKey: 'updatedBy',
  })
  declare updatedSpouses: HasMany<typeof Spouse>

  // Experience pro créés par cet utilisateur
  @hasMany(() => ProfessionalExperience, {
    foreignKey: 'createdBy',
  })
  declare createdExperiences: HasMany<typeof ProfessionalExperience>

  // Experience pro modifiés par cet utilisateur
  @hasMany(() => ProfessionalExperience, {
    foreignKey: 'updatedBy',
  })
  declare updatedExperiences: HasMany<typeof ProfessionalExperience>

  // Etudes créés par cet utilisateur
  @hasMany(() => Study, {
    foreignKey: 'createdBy',
  })
  declare createdStudies: HasMany<typeof Study>

  // Etudes modifiés par cet utilisateur
  @hasMany(() => Study, {
    foreignKey: 'updatedBy',
  })
  declare updatedStudies: HasMany<typeof Study>

  // Dossiers créés par cet utilisateur
  @hasMany(() => DisciplinaryFile, {
    foreignKey: 'createdBy',
  })
  declare createdDisciplinary: HasMany<typeof DisciplinaryFile>

  // Dossiers modifiés par cet utilisateur
  @hasMany(() => DisciplinaryFile, {
    foreignKey: 'updatedBy',
  })
  declare updatedDisciplinary: HasMany<typeof DisciplinaryFile>

  // Structure créés par cet utilisateur
  @hasMany(() => Structure, {
    foreignKey: 'createdBy',
  })
  declare createdStructures: HasMany<typeof Structure>

  // Structure modifiés par cet utilisateur
  @hasMany(() => Structure, {
    foreignKey: 'updatedBy',
  })
  declare updatedStructures: HasMany<typeof Structure>

  // Situations administratives créées par cet utilisateur
  @hasMany(() => SituationAdministrative, {
    foreignKey: 'createdBy',
  })
  declare createdSituationsAdministratives: HasMany<typeof SituationAdministrative>

  // Situations administratives modifiées par cet utilisateur
  @hasMany(() => SituationAdministrative, {
    foreignKey: 'updatedBy',
  })
  declare updatedSituationsAdministratives: HasMany<typeof SituationAdministrative>

  // Formation continue créées par cet utilisateur
  @hasMany(() => TrainingContinuou, {
    foreignKey: 'createdBy',
  })
  declare createdTrainingContinuous: HasMany<typeof TrainingContinuou>

  // Formation continue modifiées par cet utilisateur
  @hasMany(() => TrainingContinuou, {
    foreignKey: 'updatedBy',
  })
  declare updatedTrainingContinuous: HasMany<typeof TrainingContinuou>

  // Lettres créées par cet utilisateur
  @hasMany(() => LetterMission, {
    foreignKey: 'createdBy',
  })
  declare createdLettersMissions: HasMany<typeof LetterMission>

  // Lettres modifiées par cet utilisateur
  @hasMany(() => LetterMission, {
    foreignKey: 'updatedBy',
  })
  declare updatedLettersMissions: HasMany<typeof LetterMission>

  // Évaluations créées par cet utilisateur
  // Un utilisateur peut créer plusieurs évaluations
  @hasMany(() => Evaluation, {
    foreignKey: 'createdBy',
  })
  declare createdEvaluations: HasMany<typeof Evaluation>

  // Évaluations modifiées par cet utilisateur
  // Un utilisateur peut modifier plusieurs évaluations
  @hasMany(() => Evaluation, {
    foreignKey: 'updatedBy',
  })
  declare updatedEvaluations: HasMany<typeof Evaluation>

  // Notes créées par cet utilisateur
  @hasMany(() => EvaluationScore, {
    foreignKey: 'createdBy',
  })
  declare createdEvaluationScores: HasMany<typeof EvaluationScore>

  // Notes modifiées par cet utilisateur
  @hasMany(() => EvaluationScore, {
    foreignKey: 'updatedBy',
  })
  declare updatedEvaluationScores: HasMany<typeof EvaluationScore>

  // Relation avec Activités
  @hasMany(() => ActivityLog, {
    foreignKey: 'userId',
  })
  declare activities: HasMany<typeof ActivityLog>

  // Relation avec Notification
  @hasMany(() => Notification, {
    foreignKey: 'userId',
  })
  declare notifications: HasMany<typeof Notification>

  // Utilisateur ayant effectué la dernière modification
  @hasMany(() => AppSetting, {
    foreignKey: 'updatedBy',
  })
  declare updatedAppSettings: HasMany<typeof AppSetting>
  
  // =====================================================
  // RELATION AVEC ROLE
  // =====================================================

  /**
  * Un utilisateur appartient à un seul rôle.
  * Exemple : L'utilisateur Alain possède le rôle Administrateur.
  */
  @belongsTo(() => Role, {
    foreignKey: 'roleId',
  })
  declare role: BelongsTo<typeof Role>

  // =====================================================
  // VÉRIFICATION DES PERMISSIONS
  // =====================================================

  /**
  * Vérifie si l'utilisateur possède une permission.
  *
  * Exemple :
  * await user.hasPermission('agents.view')
  */
  async hasPermission(permissionName: string): Promise<boolean> 
  {
    // Récupérer le rôle associé à l'utilisateur
    const role = await Role.query().where('id', this.roleId)
    .preload('permissions', (query) => {
      query.where('name', permissionName)
    })
    .first()

    // Retourner true si la permission existe, sinon false
    return Boolean(role && role.permissions.length > 0)
  }

  // Relation avec Notification de Preférences
  @hasMany(() => NotificationPreference, {
    foreignKey: 'userId',
  })
  declare notificationPreferences: HasMany<typeof NotificationPreference>

  // Relation avec Notification delivery log
  @hasMany(() => NotificationDeliveryLog, {
    foreignKey: 'userId',
  })
  declare notificationDeliveryLogs: HasMany<typeof NotificationDeliveryLog>

  // =====================================================
  // RELATION AVEC LES PRÉFÉRENCES GÉNÉRALES
  // =====================================================

  /**
  * Un utilisateur possède une seule configuration
  * de préférences générales.
  */
  @hasOne(() => UserPreference, {
    foreignKey: 'userId',
  })
  declare preferences: HasOne<typeof UserPreference>

  /**
  * Récupère le nombre d'éléments à afficher par page
  * selon les préférences de l'utilisateur connecté.
  */
  async getItemsPerPage(): Promise<number>
  {
    // Récupérer les préférences de l'utilisateur.
    const preferences = await UserPreference.query().where('userId', this.id).first()

    // Récupérer le nombre d'éléments choisi.
    const itemsPerPage = Number(preferences?.itemsPerPage ?? 10)

    // Vérifier que la valeur est autorisée.
    const allowedValues = [10, 15, 25, 50]

    return allowedValues.includes(itemsPerPage) ? itemsPerPage : 10
  }

}
