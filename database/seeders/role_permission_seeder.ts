import Role from '#models/role'
import Permission from '#models/permission'
import { BaseSeeder } from '@adonisjs/lucid/seeders'

export default class RolePermissionSeeder extends BaseSeeder {
  async run() {
    // =====================================================
    // 1. RÉCUPÉRER LE RÔLE SUPER ADMINISTRATEUR
    // =====================================================
    const superAdminRole = await Role.findByOrFail('name', 'Super Administrateur')

    // =====================================================
    // A. RÉCUPÉRER TOUTES LES PERMISSIONS
    // =====================================================
    const permissions = await Permission.all()

    // =====================================================
    // B. ATTRIBUER TOUTES LES PERMISSIONS AU RÔLE
    // =====================================================
    await superAdminRole.related('permissions').sync(permissions.map((permission) => permission.id))

    // =====================================================
    // 2. RÉCUPÉRER LE RÔLE ADMINISTRATEUR
    // =====================================================
    const adminRole = await Role.findByOrFail('name', 'Administrateur')

    // =====================================================
    // A. RÉCUPÉRER LES PERMISSIONS AUTORISÉES
    // =====================================================
    const adminPermissions = await Permission.query().whereNot('name', 'permissions.assign')

    // =====================================================
    // B. ATTRIBUER LES PERMISSIONS À L'ADMINISTRATEUR
    // =====================================================
    await adminRole.related('permissions').sync(adminPermissions.map((permission) => permission.id))

    // =====================================================
    // 3. RÉCUPÉRER LE RÔLE GESTIONNAIRE
    // =====================================================
    const gestionnaireRole = await Role.findByOrFail('name', 'Gestionnaire RH')

    // =====================================================
    // A. DÉFINIR LES PERMISSIONS DU GESTIONNAIRE
    // =====================================================
    const gestionnairePermissionNames = [
      // TABLEAU DE BORD
      'dashboard.view',

      // AGENTS
      'agents.view',
      'agents.create',
      'agents.edit',
      'agents.export',
      'agents.print',

      // RÉFÉRENTIELS : PROVINCES
      'provinces.view',
      'provinces.create',
      'provinces.edit',
      'provinces.delete',

      // RÉFÉRENTIELS : TERRITOIRES
      'territories.view',
      'territories.create',
      'territories.edit',
      'territories.delete',

      // RÉFÉRENTIELS : SECTEURS
      'sectors.view',
      'sectors.create',
      'sectors.edit',
      'sectors.delete',

      // RÉFÉRENTIELS : NATIONALITÉS
      'nationalities.view',
      'nationalities.create',
      'nationalities.edit',
      'nationalities.delete',

      // RÉFÉRENTIELS : FONCTIONS
      'functions.view',
      'functions.create',
      'functions.edit',
      'functions.delete',

      // RÉFÉRENTIELS : GRADES
      'grades.view',
      'grades.create',
      'grades.edit',
      'grades.delete',

      // STRUCTURES
      'structures.view',
      'structures.create',
      'structures.edit',

      // SITUATION
      'situations.view',
      'situations.create',
      'situations.edit',

      // FORMATIONS
      'trainings.view',
      'trainings.create',
      'trainings.edit',
      'trainings.assign',

      // RÉFÉRENTIELS : DOMAINES
      'domains.view',
      'domains.create',
      'domains.edit',
      'domains.delete',

      // DOSSIERS DISCIPLINAIRES
      'disciplinary.view',
      'disciplinary.create',
      'disciplinary.edit',

      // PÉRIODES
      'periods.view',

      // LETTRES
      'letters.view',
      'letters.create',
      'letters.edit',
      'letters.print',
      'letters.evaluate',

      // ÉVALUATIONS
      'evaluations.view',
      'evaluations.create',
      'evaluations.edit',

      // RÉFÉRENTIELS : CRITÈRES D'ÉVALUATION
      'criteria.view',
      'criteria.create',
      'criteria.edit',
      'criteria.delete',

      // NOTES
      'scores.view',
      'scores.create',
      'scores.edit',

      // RÉFÉRENTIELS : CONTINENTS
      'continents.view',
      'continents.create',
      'continents.edit',
      'continents.delete',

      // RÉFÉRENTIELS : PAYS
      'countries.view',
      'countries.create',
      'countries.edit',
      'countries.delete',

      // RÉFÉRENTIELS : LANGUES
      'languages.view',
      'languages.create',
      'languages.edit',
      'languages.delete',

      // ACTIVITÉS
      'activities.view',

      // NOTIFICATIONS
      'notifications.view',
      'notifications.mark_read',
    ]

    // =====================================================
    // B. RÉCUPÉRER LES PERMISSIONS DE LA BASE DE DONNÉES
    // =====================================================
    const gestionnairePermissions = await Permission.query().whereIn(
      'name',
      gestionnairePermissionNames
    )

    // =====================================================
    // C. ATTRIBUER LES PERMISSIONS AU GESTIONNAIRE
    // =====================================================
    await gestionnaireRole
      .related('permissions')
      .sync(gestionnairePermissions.map((permission) => permission.id))

    // =====================================================
    // 4. RÉCUPÉRER LE RÔLE AGENT
    // =====================================================
    const agentRole = await Role.findByOrFail('name', 'Agent')

    // =====================================================
    // A. DÉFINIR LES PERMISSIONS DE L'AGENT
    // =====================================================
    const agentPermissionNames = [
      // TABLEAU DE BORD
      'dashboard.view',

      // AGENTS
      'agents.view',

      // STRUCTURES
      'structures.view',

      // SITUATIONS ADMINISTRATIVES
      'situations.view',

      // FORMATIONS
      'trainings.view',

      // DOSSIERS DISCIPLINAIRES
      'disciplinary.view',

      // LETTRES
      'letters.view',

      // ÉVALUATIONS
      'evaluations.view',

      // NOTES
      'scores.view',

      // NOTIFICATIONS
      'notifications.view',
      'notifications.mark_read',
    ]

    // =====================================================
    // B. RÉCUPÉRER LES PERMISSIONS DE LA BASE DE DONNÉES
    // =====================================================
    const agentPermissions = await Permission.query().whereIn('name', agentPermissionNames)

    // =====================================================
    // C. ATTRIBUER LES PERMISSIONS À L'AGENT
    // =====================================================
    await agentRole.related('permissions').sync(agentPermissions.map((permission) => permission.id))

    // =====================================================
    // 5. RÉCUPÉRER LE RÔLE UTILISATEUR
    // =====================================================
    const utilisateurRole = await Role.findByOrFail('name', 'Utilisateur')

    // =====================================================
    // A. DÉFINIR LES PERMISSIONS DE L'UTILISATEUR
    // =====================================================
    const utilisateurPermissionNames = [
      // TABLEAU DE BORD
      'dashboard.view',

      // AGENTS
      'agents.view',

      // NOTIFICATIONS
      'notifications.view',
      'notifications.mark_read',
    ]

    // =====================================================
    // B. RÉCUPÉRER LES PERMISSIONS DE LA BASE DE DONNÉES
    // =====================================================
    const utilisateurPermissions = await Permission.query().whereIn(
      'name',
      utilisateurPermissionNames
    )

    // =====================================================
    // C. ATTRIBUER LES PERMISSIONS À L'UTILISATEUR
    // =====================================================
    await utilisateurRole
      .related('permissions')
      .sync(utilisateurPermissions.map((permission) => permission.id))
  }
}
