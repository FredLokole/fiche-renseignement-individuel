import Permission from '#models/permission'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class PermissionSeeder extends BaseSeeder 
{
  async run() 
  {
    const permissions = [

      // =====================================================
      // 1. TABLEAU DE BORD
      // =====================================================
      { name: 'dashboard.view', label: 'Consulter le tableau de bord' },

      // =====================================================
      // 2. GESTION DES AGENTS
      // =====================================================
      { name: 'agents.view', label: 'Consulter les agents' },
      { name: 'agents.create', label: 'Créer un agent' },
      { name: 'agents.edit', label: 'Modifier un agent' },
      { name: 'agents.delete', label: 'Supprimer un agent' },
      { name: 'agents.export', label: 'Exporter les informations des agents' },
      { name: 'agents.print', label: 'Imprimer les fiches des agents' },

      // =====================================================
      // 3. PROVINCES
      // =====================================================
      { name: 'provinces.view', label: 'Consulter les provinces' },
      { name: 'provinces.create', label: 'Ajouter une province' },
      { name: 'provinces.edit', label: 'Modifier une province' },
      { name: 'provinces.delete', label: 'Supprimer une province' },

      // =====================================================
      // 4. TERRITOIRES
      // =====================================================
      { name: 'territories.view', label: 'Consulter les territoires' },
      { name: 'territories.create', label: 'Ajouter un territoire' },
      { name: 'territories.edit', label: 'Modifier un territoire' },
      { name: 'territories.delete', label: 'Supprimer un territoire' },

      // =====================================================
      // 5. SECTEURS
      // =====================================================
      { name: 'sectors.view', label: 'Consulter les secteurs' },
      { name: 'sectors.create', label: 'Ajouter un secteur' },
      { name: 'sectors.edit', label: 'Modifier un secteur' },
      { name: 'sectors.delete', label: 'Supprimer un secteur' },

      // =====================================================
      // 6. NATIONALITÉS
      // =====================================================
      { name: 'nationalities.view', label: 'Consulter les nationalités' },
      { name: 'nationalities.create', label: 'Ajouter une nationalité' },
      { name: 'nationalities.edit', label: 'Modifier une nationalité' },
      { name: 'nationalities.delete', label: 'Supprimer une nationalité' },

      // =====================================================
      // 7. FONCTIONS
      // =====================================================
      { name: 'functions.view', label: 'Consulter les fonctions' },
      { name: 'functions.create', label: 'Ajouter une fonction' },
      { name: 'functions.edit', label: 'Modifier une fonction' },
      { name: 'functions.delete', label: 'Supprimer une fonction' },

      // =====================================================
      // 8. GRADES
      // =====================================================
      { name: 'grades.view', label: 'Consulter les grades' },
      { name: 'grades.create', label: 'Ajouter un grade' },
      { name: 'grades.edit', label: 'Modifier un grade' },
      { name: 'grades.delete', label: 'Supprimer un grade' },

      // =====================================================
      // 9. STRUCTURES
      // =====================================================
      { name: 'structures.view', label: 'Consulter les structures' },
      { name: 'structures.create', label: 'Ajouter une structure' },
      { name: 'structures.edit', label: 'Modifier une structure' },
      { name: 'structures.delete', label: 'Supprimer une structure' },

      // =====================================================
      // 10. SITUATIONS ADMINISTRATIVES
      // =====================================================
      { name: 'situations.view', label: 'Consulter les situations administratives' },
      { name: 'situations.create', label: 'Ajouter une situation administrative' },
      { name: 'situations.edit', label: 'Modifier une situation administrative' },
      { name: 'situations.delete', label: 'Supprimer une situation administrative' },

      // =====================================================
      // 11. FORMATIONS CONTINUES
      // =====================================================
      { name: 'trainings.view', label: 'Consulter les formations' },
      { name: 'trainings.create', label: 'Ajouter une formation' },
      { name: 'trainings.edit', label: 'Modifier une formation' },
      { name: 'trainings.delete', label: 'Supprimer une formation' },
      { name: 'trainings.assign', label: 'Affecter une formation à un agent' },

      // =====================================================
      // 12. DOMAINES D'EXPERTISE
      // =====================================================
      { name: 'domains.view', label: 'Consulter les domaines d’expertise' },
      { name: 'domains.create', label: 'Ajouter un domaine d’expertise' },
      { name: 'domains.edit', label: 'Modifier un domaine d’expertise' },
      { name: 'domains.delete', label: 'Supprimer un domaine d’expertise' },

      // =====================================================
      // 13. DOSSIERS DISCIPLINAIRES
      // =====================================================
      { name: 'disciplinary.view', label: 'Consulter les dossiers disciplinaires' },
      { name: 'disciplinary.create', label: 'Créer un dossier disciplinaire' },
      { name: 'disciplinary.edit', label: 'Modifier un dossier disciplinaire' },
      { name: 'disciplinary.delete', label: 'Supprimer un dossier disciplinaire' },

      // =====================================================
      // 14. PÉRIODES
      // =====================================================
      { name: 'periods.view', label: 'Consulter les périodes' },
      { name: 'periods.create', label: 'Ajouter une période' },
      { name: 'periods.edit', label: 'Modifier une période' },
      { name: 'periods.delete', label: 'Supprimer une période' },

      // =====================================================
      // 15. LETTRES DE MISSION
      // =====================================================
      { name: 'letters.view', label: 'Consulter les lettres de missions' },
      { name: 'letters.create', label: 'Ajouter une lettre de mission' },
      { name: 'letters.edit', label: 'Modifier une lettre de mission' },
      { name: 'letters.delete', label: 'Supprimer une lettre de missions' },
      { name: 'letters.print', label: 'Imprimer les lettres de missions' },
      { name: 'letters.evaluate', label: 'Évaluer une lettre de mission' },

      // =====================================================
      // 16. ÉVALUATIONS
      // =====================================================
      { name: 'evaluations.view', label: 'Consulter les évaluations' },
      { name: 'evaluations.create', label: 'Créer une évaluation' },
      { name: 'evaluations.edit', label: 'Modifier une évaluation' },
      { name: 'evaluations.delete', label: 'Supprimer une évaluation' },
      { name: 'evaluations.validate', label: 'Valider une évaluation' },

      // =====================================================
      // 17. CRITÈRES D'ÉVALUATION
      // =====================================================
      { name: 'criteria.view', label: 'Consulter les critères d’évaluation' },
      { name: 'criteria.create', label: 'Ajouter un critère d’évaluation' },
      { name: 'criteria.edit', label: 'Modifier un critère d’évaluation' },
      { name: 'criteria.delete', label: 'Supprimer un critère d’évaluation' },

      // =====================================================
      // 18. NOTES D'EVALUATION
      // =====================================================
      { name: 'scores.view', label: 'Consulter les notes' },
      { name: 'scores.create', label: 'Ajouter des notes' },
      { name: 'scores.edit', label: 'Modifier les notes' },
      { name: 'scores.delete', label: 'Supprimer les notes' },

      // =====================================================
      // 19. CONTINENTS
      // =====================================================
      { name: 'continents.view', label: 'Consulter les continents' },
      { name: 'continents.create', label: 'Ajouter un continent' },
      { name: 'continents.edit', label: 'Modifier un continent' },
      { name: 'continents.delete', label: 'Supprimer un continent' },

      // =====================================================
      // 20. PAYS
      // =====================================================
      { name: 'countries.view', label: 'Consulter les pays' },
      { name: 'countries.create', label: 'Ajouter un pays' },
      { name: 'countries.edit', label: 'Modifier un pays' },
      { name: 'countries.delete', label: 'Supprimer un pays' },
      
      // =====================================================
      // 21. LANGUES
      // =====================================================
      { name: 'languages.view', label: 'Consulter les langues' },
      { name: 'languages.create', label: 'Ajouter une langue' },
      { name: 'languages.edit', label: 'Modifier une langue' },
      { name: 'languages.delete', label: 'Supprimer une langue' },

      // =====================================================
      // 22. COMPTES UTILISATEURS
      // =====================================================
      { name: 'users.view', label: 'Consulter les utilisateurs' },
      { name: 'users.create', label: 'Créer un utilisateur' },
      { name: 'users.edit', label: 'Modifier un utilisateur' },
      { name: 'users.delete', label: 'Supprimer un utilisateur' },
      { name: 'users.activate', label: 'Activer un compte' },
      { name: 'users.deactivate', label: 'Désactiver un compte' },

      // =====================================================
      // 23. RÔLES ET PERMISSIONS
      // =====================================================
      { name: 'roles.view', label: 'Consulter les rôles' },
      { name: 'roles.create', label: 'Créer un rôle' },
      { name: 'roles.edit', label: 'Modifier un rôle' },
      { name: 'roles.delete', label: 'Supprimer un rôle' },
      { name: 'roles.assign', label: 'Attribuer un rôle à un utilisateur' },
      { name: 'permissions.view', label: 'Consulter les permissions' },
      { name: 'permissions.assign', label: 'Attribuer des permissions à un rôle' },
      { name: 'users.manage', label: 'Activer et désactiver les comptes utilisateurs' },

      // =====================================================
      // 24. PARAMÈTRES DE L'APPLICATION
      // =====================================================
      { name: 'settings.view', label: 'Consulter les paramètres' },
      { name: 'settings.edit', label: 'Modifier les paramètres' },
      { name: 'settings.logo', label: "Modifier le logo de l'application" },

      // =====================================================
      // 24. ACTIVITÉS ET NOTIFICATIONS
      // =====================================================
      { name: 'activities.view', label: 'Consulter les activités' },
      { name: 'notifications.view', label: 'Consulter les notifications' },
      { name: 'notifications.mark_read', label: 'Marquer une notification comme lue' },
      { name: 'notifications.delete', label: 'Supprimer une notification' },
      { name: 'notifications.delete_all', label: 'Supprimer toutes les notifications' },
      
      { name: 'notifications.history.view', label: 'Consulter l’historique des envois de notifications'},


    ]
    
    // Enregistrement des permissions sans créer de doublons
    for (const permission of permissions) 
    {
      await Permission.updateOrCreate({ name: permission.name }, permission)
    }
  }
}