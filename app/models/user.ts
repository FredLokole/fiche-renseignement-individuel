// Importe le schéma UserSchema qui contient les colonnes de la table users
import { UserSchema } from '#database/schema'
// Importe le service de hachage (hash) utilisé pour les mots de passe
import hash from '@adonisjs/core/services/hash'
// Importe la fonction compose qui permet de fusionner plusieurs classes en une seule
import { compose } from '@adonisjs/core/helpers'
// Importe le mixin qui ajoute les fonctionnalités d'authentification au modèle User
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { hasMany, hasOne } from '@adonisjs/lucid/orm'
import Agent from '#models/agent'
import Profil from '#models/profil'
import type { HasMany, HasOne } from '@adonisjs/lucid/types/relations'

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
}
