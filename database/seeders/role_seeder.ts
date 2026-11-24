import Role from '#models/role'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class RoleSeeder extends BaseSeeder 
{
  async run() 
  {
    // =========================================
    // RÔLES INITIAUX DE L'APPLICATION
    // =========================================
    const roles = 
    [
      {
        name: 'Super Administrateur',
        description: 'Possède tous les droits sur l’application.',
      },

      {
        name: 'Administrateur',
        description: 'Administre les utilisateurs et les paramètres de l’application.',
      },

      {
        name: 'Gestionnaire RH',
        description: 'Gère les informations et les opérations autorisées.',
      },

      {
        name: 'Agent',
        description: 'Accède aux fonctionnalités autorisées pour les agents.',
      },

      {
        name: 'Utilisateur',
        description: 'Possède un accès limité aux fonctionnalités de l’application.',
      },

    ]
    
    // =========================================
    // INSERTION DES RÔLES
    // =========================================
    for (const role of roles) 
    {
      await Role.updateOrCreate({ name: role.name }, role)
    }
  }
}