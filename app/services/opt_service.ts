// Import du service de hash d’AdonisJS (sert à sécuriser l’OTP)
import hash from "@adonisjs/core/services/hash"
// Import de Luxon pour gérer les dates et heures facilement
import { DateTime } from "luxon"
// Import du générateur cryptographique sécurisé de Node.js
import { randomInt } from 'node:crypto'


/**
 * Service centralisé pour gérer l’OTP (code de vérification)
 * Un "service" = une classe qui regroupe des fonctions réutilisables
*/
export default class OtpService
{
    /**
     * Génère un OTP à 6 chiffres
     * Exemple : 483921
    */
    static generateOtp() : string
    {
        // La borne supérieure de randomInt est exclusive : 1000000 permet d'inclure 999999.
        return randomInt(100000, 1000000).toString()
    }

    /**
     * Hash l’OTP avant stockage en base de données
     * (sécurité : on ne stocke jamais le code en clair)
    */
    static async hashOtp(otp: string): Promise<string>
    {
        // hash.make() transforme l’OTP en version cryptée
        return await hash.make(otp)
    }

    /**
     * Définit la durée de validité de l’OTP
     * Ici : 3 minutes à partir de maintenant
    */
    static getExpiry(): DateTime
    {
        // DateTime.now() = heure actuelle
        // plus({minutes: 3}) = ajoute 3 minutes
        return DateTime.now().plus({ minutes: 3 })
    }
    
    /**
     * Crée un OTP complet :
     * - génération
     * - hash
     * - expiration
    */
    static async createOtp()
    {
        // Génère un code OTP
        const otp = this.generateOtp()
        // Hash le code pour stockage sécurisé
        const hashedOtp = await this.hashOtp(otp)
        // Calcule la date d’expiration
        const expiresAt = this.getExpiry()

        // Retourne les 3 valeurs utiles
        return {
            otp,            // code à envoyer à l’utilisateur (email/SMS)
            hashedOtp,      // version sécurisée à stocker en base de données
            expiresAt      // date limite de validité
        }
    }

    /**
     * Vérifie si OTP est expiré
    */
    static isExpired(expiresAt: DateTime | null ): boolean
    {
        // Si aucune date fournie → considéré comme expiré
        if (!expiresAt) return true
        // Compare la date d’expiration avec maintenant
        // Si expiresAt est dans le passé → OTP expiré
        return expiresAt.toMillis() < DateTime.now().toMillis()
    }
}