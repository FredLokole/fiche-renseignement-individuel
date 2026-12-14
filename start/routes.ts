import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

// =====================================================
// ROUTE PUBLIQUE (Accueil / Bienvenue)
// =====================================================
router.on('/').render('pages/welcome').as('welcome')

// =====================================================
// ROUTES INVITÉS (Accessibles uniquement aux non-connectés)
// =====================================================
router
  .group(() => {
    // Inscription (signup)
    router.get('signup', [controllers.NewAccount, 'create']).as('auth.signup')
    router.post('signup', [controllers.NewAccount, 'store']).as('auth.signup.store')

    // Vérification OTP inscription (verify_otp)
    router.get('verify_otp', [controllers.VerifyOtp, 'create']).as('auth.verify')
    router.post('verify_otp', [controllers.VerifyOtp, 'store']).as('auth.verify.store')
    router.post('verify_otp/resend', [controllers.ResendOtp, 'store']).as('auth.resend.otp')

    // Connexion (Login)
    router.get('login', [controllers.Session, 'create']).as('auth.login')
    router.post('login', [controllers.Session, 'store']).as('auth.login.store')

    // Mot de passe oublié (forgot_password)
    router.get('forgot_password', [controllers.ForgotPassword, 'create']).as('auth.forgot')
    router.post('forgot_password', [controllers.ForgotPassword, 'store']).as('auth.forgot.store')

    // Vérification OTP Réinitialisation mot de passe (verify_reset_otp)
    router.get('verify_reset_otp', [controllers.VerifyResetOtp, 'create']).as('auth.verify.reset')
    router
      .post('verify_reset_otp', [controllers.VerifyResetOtp, 'store'])
      .as('auth.verify.reset.store')
    router
      .post('verify_reset_otp/resend-otp', [controllers.ResendResetOtp, 'store'])
      .as('auth.resend.reset')

    // Réinitialisation du mot de passe (reset_password)
    router.get('reset_password', [controllers.ResetPassword, 'create']).as('auth.reset')
    router.post('reset_password', [controllers.ResetPassword, 'store']).as('auth.reset.store')
  })
  .use(middleware.guest())

// =====================================================
// ROUTES PROTÉGÉES (Nécessitent une authentification)
// =====================================================
router
  .group(() => {
    // Tableau de bord (Dashboard)
    router
      .get('dashboard', [controllers.Dashboard, 'create'])
      .use(middleware.checkPermission({ permission: 'dashboard.view' }))
      .as('dashboard')

    // Déconnexion (Logout)
    router.delete('login', [controllers.Session, 'destroy']).as('auth.logout')

    // Gestion du Profil
    router.get('profil', [controllers.Profil, 'create']).as('show.profil')
    router.patch('profil/update', [controllers.Profil, 'update']).as('update.profil')

    // =====================================================
    // GESTION DES NATIONALITÉS
    // =====================================================

    // Afficher les nationalités
    router
      .get('nationality', [controllers.Nationalitie, 'show'])
      .use(middleware.checkPermission({ permission: 'nationalities.view' }))
      .as('show.nationality')

    // Ajouter une nationalité
    router
      .post('add/nationalty', [controllers.Nationalitie, 'store'])
      .use(middleware.checkPermission({ permission: 'nationalities.create' }))
      .as('ajout.nationality')

    // Modifier une nationalité
    router
      .patch('update/nationality/:id', [controllers.Nationalitie, 'update'])
      .use(middleware.checkPermission({ permission: 'nationalities.edit' }))
      .as('update.nationality')

    // Supprimer une nationalité
    router
      .delete('delete/nationality/:id', [controllers.Nationalitie, 'destroy'])
      .use(middleware.checkPermission({ permission: 'nationalities.delete' }))
      .as('delete.nationality')

    // =====================================================
    // GESTION DES SUPÉRIEURS HIÉRARCHIQUES
    // =====================================================

    // Afficher les supérieurs hiérarchiques
    router
      .get('supervisor', [controllers.HierarchicalSupervisor, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.supervisor')

    // Ajouter un supérieur hiérarchique
    router
      .post('add/supervisor', [controllers.HierarchicalSupervisor, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.create' }))
      .as('add.supervisor')

    // Modifier un supérieur hiérarchique
    router
      .patch('update/supervisor/:id', [controllers.HierarchicalSupervisor, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.supervisor')

    // Supprimer un supérieur hiérarchique
    router
      .delete('delete/supervisor/:id', [controllers.HierarchicalSupervisor, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.delete' }))
      .as('delete.supervisor')

    // =====================================================
    // GESTION DES PROVINCES
    // =====================================================

    // Afficher les provinces
    router
      .get('province', [controllers.Province, 'show'])
      .use(middleware.checkPermission({ permission: 'provinces.view' }))
      .as('show.province')

    // Ajouter une province
    router
      .post('add/province', [controllers.Province, 'store'])
      .use(middleware.checkPermission({ permission: 'provinces.create' }))
      .as('add.province')

    // Modifier une province
    router
      .patch('update/province/:id', [controllers.Province, 'update'])
      .use(middleware.checkPermission({ permission: 'provinces.edit' }))
      .as('update.province')

    // Supprimer une province
    router
      .delete('delete/province/:id', [controllers.Province, 'destroy'])
      .use(middleware.checkPermission({ permission: 'provinces.delete' }))
      .as('delete.province')

    // =====================================================
    // GESTION DES TERRITOIRES
    // =====================================================

    // Afficher les territoires
    router
      .get('territory', [controllers.Territorie, 'show'])
      .use(middleware.checkPermission({ permission: 'territories.view' }))
      .as('show.territory')

    // Ajouter un territoire
    router
      .post('add/territory', [controllers.Territorie, 'store'])
      .use(middleware.checkPermission({ permission: 'territories.create' }))
      .as('add.territory')

    // Modifier un territoire
    router
      .patch('update/territory/:id', [controllers.Territorie, 'update'])
      .use(middleware.checkPermission({ permission: 'territories.edit' }))
      .as('update.territory')

    // Supprimer un territoire
    router
      .delete('delete/territory/:id', [controllers.Territorie, 'destroy'])
      .use(middleware.checkPermission({ permission: 'territories.delete' }))
      .as('delete.territory')

    // =====================================================
    // GESTION DES SECTEURS
    // =====================================================

    // Afficher les secteurs
    router
      .get('sector', [controllers.Sector, 'show'])
      .use(middleware.checkPermission({ permission: 'sectors.view' }))
      .as('show.sector')

    // Ajouter un secteur
    router
      .post('add/sector', [controllers.Sector, 'store'])
      .use(middleware.checkPermission({ permission: 'sectors.create' }))
      .as('add.sector')

    // Modifier un secteur
    router
      .patch('update/sector/:id', [controllers.Sector, 'update'])
      .use(middleware.checkPermission({ permission: 'sectors.edit' }))
      .as('update.sector')

    // Supprimer un secteur
    router
      .delete('delete/sector/:id', [controllers.Sector, 'destroy'])
      .use(middleware.checkPermission({ permission: 'sectors.delete' }))
      .as('delete.sector')

    // =====================================================
    // GESTION DES AGENTS
    // =====================================================

    // Afficher la liste des agents
    router
      .get('agent', [controllers.Agents, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.agent')

    // Afficher les détails d'un agent
    router
      .get('agent/details/:id', [controllers.Agents, 'details'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('details.agent')

    // Ajouter un agent
    router
      .post('add/agent', [controllers.Agents, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.create' }))
      .as('add.agent')

    // Modifier un agent
    router
      .patch('update/agent/:id', [controllers.Agents, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.agent')

    // Supprimer un agent
    router
      .delete('delete/agent/:id', [controllers.Agents, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.delete' }))
      .as('delete.agent')

    // =====================================================
    // GESTION DES PARENTS
    // =====================================================

    // Afficher les parents
    router
      .get('parent', [controllers.Parent, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.parent')

    // Ajouter un parent
    router
      .post('add/parent', [controllers.Parent, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.parent')

    // Modifier un parent
    router
      .patch('update/parent/:id', [controllers.Parent, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.parent')

    // Supprimer un parent
    router
      .delete('delete/parent/:id', [controllers.Parent, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.parent')

    // =====================================================
    // GESTION DES ENFANTS
    // =====================================================

    // Afficher les enfants
    router
      .get('child', [controllers.Child, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.child')

    // Ajouter un enfant
    router
      .post('add/child', [controllers.Child, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.child')

    // Modifier un enfant
    router
      .patch('update/child/:id', [controllers.Child, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.child')

    // Supprimer un enfant
    router
      .delete('delete/child/:id', [controllers.Child, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.child')

    // =====================================================
    // GESTION DES CONJOINT(E)S
    // =====================================================

    // Afficher les conjoint(e)s
    router
      .get('spouse', [controllers.Spouse, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.spouse')

    // Ajouter un(e) conjoint(e)
    router
      .post('add/spouse', [controllers.Spouse, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.spouse')

    // Modifier un(e) conjoint(e)
    router
      .patch('update/spouse/:id', [controllers.Spouse, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.spouse')

    // Supprimer un(e) conjoint(e)
    router
      .delete('delete/spouse/:id', [controllers.Spouse, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.spouse')

    // =====================================================
    // GESTION DES EXPÉRIENCES PROFESSIONNELLES
    // =====================================================

    // Afficher les expériences professionnelles
    router
      .get('experience', [controllers.Experience, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.experience')

    // Ajouter une expérience professionnelle
    router
      .post('add/experience', [controllers.Experience, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.experience')

    // Modifier une expérience professionnelle
    router
      .patch('update/experience/:id', [controllers.Experience, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.experience')

    // Supprimer une expérience professionnelle
    router
      .delete('delete/experience/:id', [controllers.Experience, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.experience')

    // =====================================================
    // GESTION DES ÉTUDES
    // =====================================================

    // Afficher les études
    router
      .get('study', [controllers.Study, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.study')

    // Ajouter une étude
    router
      .post('add/study', [controllers.Study, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.study')

    // Modifier une étude
    router
      .patch('update/study/:id', [controllers.Study, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.study')

    // Supprimer une étude
    router
      .delete('delete/study/:id', [controllers.Study, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.study')

    // =====================================================
    // GESTION DES DOSSIERS DISCIPLINAIRES
    // =====================================================

    // Afficher les dossiers disciplinaires
    router
      .get('disciplinary', [controllers.Disciplinary, 'show'])
      .use(middleware.checkPermission({ permission: 'disciplinary.view' }))
      .as('show.disciplinary')

    // Ajouter un dossier disciplinaire
    router
      .post('add/disciplinary', [controllers.Disciplinary, 'store'])
      .use(middleware.checkPermission({ permission: 'disciplinary.create' }))
      .as('add.disciplinary')

    // Modifier un dossier disciplinaire
    router
      .patch('update/disciplinary/:id', [controllers.Disciplinary, 'update'])
      .use(middleware.checkPermission({ permission: 'disciplinary.edit' }))
      .as('update.disciplinary')

    // Supprimer un dossier disciplinaire
    router
      .delete('delete/disciplinary/:id', [controllers.Disciplinary, 'destroy'])
      .use(middleware.checkPermission({ permission: 'disciplinary.delete' }))
      .as('delete.disciplinary')

    // =====================================================
    // GESTION DES FONCTIONS
    // =====================================================

    // Afficher les fonctions
    router
      .get('function', [controllers.Function, 'show'])
      .use(middleware.checkPermission({ permission: 'functions.view' }))
      .as('show.function')

    // Ajouter une fonction
    router
      .post('add/function', [controllers.Function, 'store'])
      .use(middleware.checkPermission({ permission: 'functions.create' }))
      .as('add.function')

    // Modifier une fonction
    router
      .patch('update/function/:id', [controllers.Function, 'update'])
      .use(middleware.checkPermission({ permission: 'functions.edit' }))
      .as('update.function')

    // Supprimer une fonction
    router
      .delete('delete/function/:id', [controllers.Function, 'destroy'])
      .use(middleware.checkPermission({ permission: 'functions.delete' }))
      .as('delete.function')

    // =====================================================
    // GESTION DES GRADES
    // =====================================================

    // Afficher les grades
    router
      .get('grade', [controllers.Grade, 'show'])
      .use(middleware.checkPermission({ permission: 'grades.view' }))
      .as('show.grade')

    // Ajouter un grade
    router
      .post('add/grade', [controllers.Grade, 'store'])
      .use(middleware.checkPermission({ permission: 'grades.create' }))
      .as('add.grade')

    // Modifier un grade
    router
      .patch('update/grade/:id', [controllers.Grade, 'update'])
      .use(middleware.checkPermission({ permission: 'grades.edit' }))
      .as('update.grade')

    // Supprimer un grade
    router
      .delete('delete/grade/:id', [controllers.Grade, 'destroy'])
      .use(middleware.checkPermission({ permission: 'grades.delete' }))
      .as('delete.grade')

    // =====================================================
    // GESTION DES STRUCTURES
    // =====================================================

    // Afficher les structures
    router
      .get('structure', [controllers.Structure, 'show'])
      .use(middleware.checkPermission({ permission: 'structures.view' }))
      .as('show.structure')

    // Ajouter une structure
    router
      .post('add/structure', [controllers.Structure, 'store'])
      .use(middleware.checkPermission({ permission: 'structures.create' }))
      .as('add.structure')

    // Modifier une structure
    router
      .patch('update/structure/:id', [controllers.Structure, 'update'])
      .use(middleware.checkPermission({ permission: 'structures.edit' }))
      .as('update.structure')

    // Supprimer une structure
    router
      .delete('delete/structure/:id', [controllers.Structure, 'destroy'])
      .use(middleware.checkPermission({ permission: 'structures.delete' }))
      .as('delete.structure')

    // =====================================================
    // GESTION DES SITUATIONS ADMINISTRATIVES
    // =====================================================

    // Afficher les situations administratives
    router
      .get('situation', [controllers.Situation, 'show'])
      .use(middleware.checkPermission({ permission: 'situations.view' }))
      .as('show.situation')

    // Ajouter une situation administrative
    router
      .post('add/situation', [controllers.Situation, 'store'])
      .use(middleware.checkPermission({ permission: 'situations.create' }))
      .as('add.situation')

    // Modifier une situation administrative
    router
      .patch('update/situation/:id', [controllers.Situation, 'update'])
      .use(middleware.checkPermission({ permission: 'situations.edit' }))
      .as('update.situation')

    // Supprimer une situation administrative
    router
      .delete('delete/situation/:id', [controllers.Situation, 'destroy'])
      .use(middleware.checkPermission({ permission: 'situations.edit' }))
      .as('delete.situation')

    // =====================================================
    // GESTION DES FORMATIONS CONTINUES
    // =====================================================

    // Afficher les formations
    router
      .get('training', [controllers.Training, 'show'])
      .use(middleware.checkPermission({ permission: 'trainings.view' }))
      .as('show.training')

    // Ajouter une formation
    router
      .post('add/training', [controllers.Training, 'store'])
      .use(middleware.checkPermission({ permission: 'trainings.create' }))
      .as('add.training')

    // Modifier une formation
    router
      .patch('update/training/:id', [controllers.Training, 'update'])
      .use(middleware.checkPermission({ permission: 'trainings.edit' }))
      .as('update.training')

    // Supprimer une formation
    router
      .delete('delete/training/:id', [controllers.Training, 'destroy'])
      .use(middleware.checkPermission({ permission: 'trainings.delete' }))
      .as('delete.training')

    // =====================================================
    // ASSOCIATION DES AGENTS AUX FORMATIONS
    // =====================================================

    // Afficher les formations d'un agent
    router
      .get('agent-training', [controllers.AgentTraining, 'show'])
      .use(middleware.checkPermission({ permission: 'trainings.view' }))
      .as('show.agent.training')

    // Associer une formation à un agent
    router
      .post('add/agent-training', [controllers.AgentTraining, 'store'])
      .use(middleware.checkPermission({ permission: 'trainings.assign' }))
      .as('add.agent.training')

    // Modifier une association agent-formation
    router
      .patch('update/agent-training/:id', [controllers.AgentTraining, 'update'])
      .use(middleware.checkPermission({ permission: 'trainings.assign' }))
      .as('update.agent.training')

    // Retirer une formation d'un agent
    router
      .delete('delete/agent-training/:id', [controllers.AgentTraining, 'destroy'])
      .use(middleware.checkPermission({ permission: 'trainings.assign' }))
      .as('delete.agent.training')

    // =====================================================
    // GESTION DES LANGUES
    // =====================================================

    // Afficher les langues
    router
      .get('language', [controllers.Language, 'show'])
      .use(middleware.checkPermission({ permission: 'languages.view' }))
      .as('show.language')

    // Ajouter une langue
    router
      .post('add/language', [controllers.Language, 'store'])
      .use(middleware.checkPermission({ permission: 'languages.create' }))
      .as('add.language')

    // Modifier une langue
    router
      .patch('update/language/:id', [controllers.Language, 'update'])
      .use(middleware.checkPermission({ permission: 'languages.edit' }))
      .as('update.language')

    // Supprimer une langue
    router
      .delete('delete/language/:id', [controllers.Language, 'destroy'])
      .use(middleware.checkPermission({ permission: 'languages.delete' }))
      .as('delete.language')

    // =====================================================
    // ASSOCIATION DES LANGUES AUX AGENTS
    // =====================================================

    // Afficher les langues d'un agent
    router
      .get('agent-language', [controllers.AgentLanguage, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.agent.language')

    // Ajouter une langue à un agent
    router
      .post('add/agent-language', [controllers.AgentLanguage, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.agent.language')

    // Modifier une association agent-langue
    router
      .patch('update/agent-language/:id', [controllers.AgentLanguage, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.agent.language')

    // Supprimer une association agent-langue
    router
      .delete('delete/agent-language/:id', [controllers.AgentLanguage, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.agent.language')

    // =====================================================
    // GESTION DES DOMAINES D'EXPERTISE
    // =====================================================

    // Afficher les domaines
    router
      .get('domain', [controllers.Domain, 'show'])
      .use(middleware.checkPermission({ permission: 'domains.view' }))
      .as('show.domain')

    // Ajouter un domaine
    router
      .post('add/domain', [controllers.Domain, 'store'])
      .use(middleware.checkPermission({ permission: 'domains.create' }))
      .as('add.domain')

    // Modifier un domaine
    router
      .patch('update/domain/:id', [controllers.Domain, 'update'])
      .use(middleware.checkPermission({ permission: 'domains.edit' }))
      .as('update.domain')

    // Supprimer un domaine
    router
      .delete('delete/domain/:id', [controllers.Domain, 'destroy'])
      .use(middleware.checkPermission({ permission: 'domains.delete' }))
      .as('delete.domain')

    // =====================================================
    // ASSOCIATION DES DOMAINES D'EXPERTISE AUX AGENTS
    // =====================================================

    // Afficher les domaines d'expertise d'un agent
    router
      .get('agent-expertise', [controllers.AgentExpertise, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.agent.expertise')

    // Ajouter un domaine d'expertise à un agent
    router
      .post('add/agent-expertise', [controllers.AgentExpertise, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.agent.expertise')

    // Modifier une association agent-domaine
    router
      .patch('update/agent-expertise/:id', [controllers.AgentExpertise, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.agent.expertise')

    // Supprimer une association agent-domaine
    router
      .delete('delete/agent-expertise/:id', [controllers.AgentExpertise, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.agent.expertise')

    // =====================================================
    // GESTION DES CONTINENTS
    // =====================================================

    // Afficher les continents
    router
      .get('continent', [controllers.Continent, 'show'])
      .use(middleware.checkPermission({ permission: 'continents.view' }))
      .as('show.continent')

    // Ajouter un continent
    router
      .post('add/continent', [controllers.Continent, 'store'])
      .use(middleware.checkPermission({ permission: 'continents.create' }))
      .as('add.continent')

    // Modifier un continent
    router
      .patch('update/continent/:id', [controllers.Continent, 'update'])
      .use(middleware.checkPermission({ permission: 'continents.edit' }))
      .as('update.continent')

    // Supprimer un continent
    router
      .delete('delete/continent/:id', [controllers.Continent, 'destroy'])
      .use(middleware.checkPermission({ permission: 'continents.delete' }))
      .as('delete.continent')

    // =====================================================
    // GESTION DES PAYS
    // =====================================================

    // Afficher les pays
    router
      .get('country', [controllers.Country, 'show'])
      .use(middleware.checkPermission({ permission: 'countries.view' }))
      .as('show.country')

    // Ajouter un pays
    router
      .post('add/country', [controllers.Country, 'store'])
      .use(middleware.checkPermission({ permission: 'countries.create' }))
      .as('add.country')

    // Modifier un pays
    router
      .patch('update/country/:id', [controllers.Country, 'update'])
      .use(middleware.checkPermission({ permission: 'countries.edit' }))
      .as('update.country')

    // Supprimer un pays
    router
      .delete('delete/country/:id', [controllers.Country, 'destroy'])
      .use(middleware.checkPermission({ permission: 'countries.delete' }))
      .as('delete.country')

    // =====================================================
    // ASSOCIATION DES PAYS AUX AGENTS
    // =====================================================

    // Afficher les pays visités par un agent
    router
      .get('agent-country', [controllers.AgentCountry, 'show'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('show.agent.country')

    // Ajouter un pays visité
    router
      .post('add/agent-country', [controllers.AgentCountry, 'store'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('add.agent.country')

    // Modifier une association agent-pays
    router
      .patch('update/agent-country/:id', [controllers.AgentCountry, 'update'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update.agent.country')

    // Supprimer une association agent-pays
    router
      .delete('delete/agent-country/:id', [controllers.AgentCountry, 'destroy'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('delete.agent.country')

    // =====================================================
    // GESTION DES PÉRIODES
    // =====================================================

    // Afficher les périodes
    router
      .get('period', [controllers.Period, 'show'])
      .use(middleware.checkPermission({ permission: 'periods.view' }))
      .as('show.period')

    // Ajouter une période
    router
      .post('add/period', [controllers.Period, 'store'])
      .use(middleware.checkPermission({ permission: 'periods.create' }))
      .as('add.period')

    // Modifier une période
    router
      .patch('update/period/:id', [controllers.Period, 'update'])
      .use(middleware.checkPermission({ permission: 'periods.edit' }))
      .as('update.period')

    // Supprimer une période
    router
      .delete('delete/period/:id', [controllers.Period, 'destroy'])
      .use(middleware.checkPermission({ permission: 'periods.delete' }))
      .as('delete.period')

    // =====================================================
    // GESTION DES LETTRES DE MISSION
    // =====================================================

    // Afficher les lettres
    router
      .get('letter', [controllers.Letter, 'show'])
      .use(middleware.checkPermission({ permission: 'letters.view' }))
      .as('show.letter')

    // Ajouter une lettre
    router
      .post('add/letter', [controllers.Letter, 'store'])
      .use(middleware.checkPermission({ permission: 'letters.create' }))
      .as('add.letter')

    // Modifier une lettre
    router
      .patch('update/letter/:id', [controllers.Letter, 'update'])
      .use(middleware.checkPermission({ permission: 'letters.edit' }))
      .as('update.letter')

    // Supprimer une lettre
    router
      .delete('delete/letter/:id', [controllers.Letter, 'destroy'])
      .use(middleware.checkPermission({ permission: 'letters.delete' }))
      .as('delete.letter')

    // =====================================================
    // GESTION DES ÉVALUATIONS
    // =====================================================

    // Afficher les évaluations
    router
      .get('evaluation', [controllers.Evaluation, 'show'])
      .use(middleware.checkPermission({ permission: 'evaluations.view' }))
      .as('show.evaluation')

    // Ajouter une évaluation
    router
      .post('add/evaluation', [controllers.Evaluation, 'store'])
      .use(middleware.checkPermission({ permission: 'evaluations.create' }))
      .as('add.evaluation')

    // Modifier une évaluation
    router
      .patch('update/evaluation/:id', [controllers.Evaluation, 'update'])
      .use(middleware.checkPermission({ permission: 'evaluations.edit' }))
      .as('update.evaluation')

    // Supprimer une évaluation
    router
      .delete('delete/evaluation/:id', [controllers.Evaluation, 'destroy'])
      .use(middleware.checkPermission({ permission: 'evaluations.delete' }))
      .as('delete.evaluation')

    // =====================================================
    // GESTION DES CRITÈRES D'ÉVALUATION
    // =====================================================

    // Afficher les critères
    router
      .get('criterion', [controllers.Criterion, 'show'])
      .use(middleware.checkPermission({ permission: 'criteria.view' }))
      .as('show.criterion')

    // Ajouter un critère
    router
      .post('add/criterion', [controllers.Criterion, 'store'])
      .use(middleware.checkPermission({ permission: 'criteria.create' }))
      .as('add.criterion')

    // Modifier un critère
    router
      .patch('update/criterion/:id', [controllers.Criterion, 'update'])
      .use(middleware.checkPermission({ permission: 'criteria.edit' }))
      .as('update.criterion')

    // Supprimer un critère
    router
      .delete('delete/criterion/:id', [controllers.Criterion, 'destroy'])
      .use(middleware.checkPermission({ permission: 'criteria.delete' }))
      .as('delete.criterion')

    // =====================================================
    // GESTION DES SCORES
    // =====================================================

    // Afficher les scores
    router
      .get('score', [controllers.Score, 'show'])
      .use(middleware.checkPermission({ permission: 'scores.view' }))
      .as('show.score')

    // Ajouter un score
    router
      .post('add/score', [controllers.Score, 'store'])
      .use(middleware.checkPermission({ permission: 'scores.create' }))
      .as('add.score')

    // Modifier un score
    router
      .patch('update/score/:id', [controllers.Score, 'update'])
      .use(middleware.checkPermission({ permission: 'scores.edit' }))
      .as('update.score')

    // Supprimer un score
    router
      .delete('delete/score/:id', [controllers.Score, 'destroy'])
      .use(middleware.checkPermission({ permission: 'scores.delete' }))
      .as('delete.score')

    // =====================================================
    // JOURNAL DES ACTIVITÉS
    // =====================================================

    // Consulter les activités
    router
      .get('activities', [controllers.ActivityLog, 'create'])
      .use(middleware.checkPermission({ permission: 'activities.view' }))
      .as('create.activities')

    // =====================================================
    // GESTION DES NOTIFICATIONS
    // =====================================================

    // Afficher les notifications
    router
      .get('/notifications', [controllers.Notifications, 'index'])
      .use(middleware.checkPermission({ permission: 'notifications.view' }))
      .as('notification.index')

    // Marquer une notification comme lue
    router
      .post('/notifications/:id/read', [controllers.Notifications, 'markAsRead'])
      .use(middleware.checkPermission({ permission: 'notifications.mark_read' }))
      .as('notification.read')

    // Marquer toutes les notifications comme lues
    router
      .post('/notifications/read-all', [controllers.Notifications, 'markAllAsRead'])
      .use(middleware.checkPermission({ permission: 'notifications.mark_read' }))
      .as('notification.readAll')

    // Supprimer une notification
    router
      .post('/notifications/:id/delete', [controllers.Notifications, 'destroy'])
      .use(middleware.checkPermission({ permission: 'notifications.delete' }))
      .as('notification.destroy')

    // Supprimer toutes les notifications de l'utilisateur connecté
    router
      .post('/notifications/delete-all', [controllers.Notifications, 'destroyAll'])
      .use(middleware.checkPermission({ permission: 'notifications.delete_all' }))
      .as('notification.destroyAll')

    // =====================================================
    // GESTION DES DETAILS DES AGENTS
    // =====================================================

    // Afficher la fiche complète d'un agent
    router
      .get('fiche/details_agents/:id', [controllers.Dashboard, 'details'])
      .use(middleware.checkPermission({ permission: 'agents.view' }))
      .as('fiche_detail.agent')

    // Afficher le formulaire de modification complète
    router
      .get('edit/details_agents/:id', [controllers.Dashboard, 'editDetails'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('edit_detail.agent')

    // Enregistrer toutes les modifications de la fiche
    router
      .patch('edit/details_agents/:id', [controllers.Dashboard, 'updateDetails'])
      .use(middleware.checkPermission({ permission: 'agents.edit' }))
      .as('update_detail.agent')

    // Suppression complète d'un agent et de ses informations associées
    router
      .delete('delete/details_agents/:id', [controllers.Dashboard, 'destroyDetails'])
      .use(middleware.checkPermission({ permission: 'agents.delete' }))
      .as('delete_detail.agent')

    // =====================================================
    // PARAMÈTRES
    // =====================================================
    router
      .get('/dashboard/parametres', [controllers.Settings, 'settings'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('dashboard.settings')

    // =====================================================
    // INFORMATIONS GÉNÉRALES DES PARAMÈTRES
    // =====================================================
    router
      .get('/dashboard/parametres/general', [controllers.Settings, 'general'])
      .use(middleware.checkPermission({ permission: 'settings.edit' }))
      .as('settings.general')

    // =====================================================
    // MODIFIER LES INFORMATIONS GÉNÉRALES
    // =====================================================
    router
      .post('/dashboard/parametres/general', [controllers.Settings, 'update'])
      .use(middleware.checkPermission({ permission: 'settings.edit' }))
      .as('settings.general.update')

    // =====================================================
    // GESTION DES RÔLES ET PERMISSIONS
    // =====================================================
    router
      .get('/dashboard/parametres/roles', [controllers.Settings, 'roles'])
      .use(middleware.checkPermission({ permission: 'roles.view' }))
      .as('settings.roles')

    // =====================================================
    // MODIFIER LES PERMISSIONS D'UN RÔLE
    // =====================================================
    router
      .post('/dashboard/parametres/roles', [controllers.Settings, 'updateRolePermissions'])
      .use(middleware.checkPermission({ permission: 'permissions.assign' }))
      .as('settings.roles.update')

    // =====================================================
    // CRÉER UN NOUVEAU RÔLE
    // =====================================================
    router
      .post('/dashboard/parametres/roles/creer', [controllers.Settings, 'storeRole'])
      .use(middleware.checkPermission({ permission: 'roles.create' }))
      .as('settings.roles.store')

    // =====================================================
    // MODIFIER UN RÔLE EXISTANT
    // =====================================================
    router
      .post('/dashboard/parametres/roles/:id/modifier', [controllers.Settings, 'updateRole'])
      .use(middleware.checkPermission({ permission: 'roles.edit' }))
      .as('settings.roles.updateRole')

    // =====================================================
    // SUPPRIMER UN RÔLE
    // =====================================================
    router
      .post('/dashboard/parametres/roles/:id/supprimer', [controllers.Settings, 'deleteRole'])
      .use(middleware.checkPermission({ permission: 'roles.delete' }))
      .as('settings.roles.delete')

    // =====================================================
    // GESTION DES UTILISATEURS
    // =====================================================
    router
      .get('/dashboard/parametres/utilisateurs', [controllers.Settings, 'users'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('settings.users')

    // =====================================================
    // ATTRIBUER OU MODIFIER LE RÔLE D'UN UTILISATEUR
    // =====================================================
    router
      .post('/dashboard/parametres/utilisateurs/:id/role', [controllers.Settings, 'updateUserRole'])
      .use(middleware.checkPermission({ permission: 'roles.assign' }))
      .as('settings.users.updateRole')

    // =====================================================
    // ACTIVER OU DÉSACTIVER UN COMPTE UTILISATEUR
    // =====================================================
    router
      .post('/dashboard/parametres/utilisateurs/:id/statut', [
        controllers.Settings,
        'toggleUserStatus',
      ])
      .use(middleware.checkPermission({ permission: 'users.manage' }))
      .as('settings.users.toggleStatus')

    // Supprimer logiquement un utilisateur.
    router
      .post('/dashboard/parametres/utilisateurs/:id/supprimer', [
        controllers.Settings,
        'deleteUser',
      ])
      .use(middleware.checkPermission({ permission: 'users.manage' }))
      .as('settings.users.delete')

    // Restaurer un utilisateur supprimé.
    router
      .post('/dashboard/parametres/utilisateurs/:id/restaurer', [
        controllers.Settings,
        'restoreUser',
      ])
      .use(middleware.checkPermission({ permission: 'users.manage' }))
      .as('settings.users.restore')

    // Afficher les utilisateurs supprimés.
    router
      .get('/dashboard/parametres/utilisateurs/supprimes', [controllers.Settings, 'deletedUsers'])
      .use(middleware.checkPermission({ permission: 'users.manage' }))
      .as('settings.users.deleted')

    // =====================================================
    // SUPPRESSION DÉFINITIVE D'UN UTILISATEUR
    // =====================================================
    router
      .post('/dashboard/parametres/utilisateurs/:id/supprimer-definitivement', [
        controllers.Settings,
        'permanentlyDeleteUser',
      ])
      .use(middleware.checkPermission({ permission: 'users.manage' }))
      .as('settings.users.permanentlyDelete')

    // =====================================================
    // SÉCURITÉ DU SUPER ADMINISTRATEUR
    // =====================================================

    // Afficher la page de sécurité
    router
      .get('/dashboard/parametres/securite', [controllers.AccountSecurity, 'index'])
      .as('settings.security')

    // Modifier le mot de passe du Super Administrateur
    router
      .post('/dashboard/parametres/securite/password', [
        controllers.AccountSecurity,
        'updatePassword',
      ])
      .as('settings.security.password')

    // =====================================================
    // CONFIGURATION DES NOTIFICATIONS
    // =====================================================
    router
      .get('/dashboard/parametres/notifications', [controllers.Settings, 'notifications'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('settings.notifications')

    // =====================================================
    // MODIFIER LA CONFIGURATION GLOBALE DES NOTIFICATIONS
    // =====================================================
    router
      .post('/dashboard/parametres/notifications/global', [
        controllers.Settings,
        'updateNotificationSettings',
      ])
      .use(middleware.checkPermission({ permission: 'settings.edit' }))
      .as('settings.notifications.global.update')

    // =====================================================
    // MODIFIER SES PRÉFÉRENCES PERSONNELLES
    // =====================================================
    router
      .post('/dashboard/parametres/notifications/preferences', [
        controllers.Settings,
        'updateNotificationPreferences',
      ])
      .as('settings.notifications.preferences.update')

    // =====================================================
    // MODIFIER LES NOTIFICATIONS PAR MODULE
    // =====================================================
    router
      .post('/dashboard/parametres/notifications/modules', [
        controllers.Settings,
        'updateModuleNotificationSettings',
      ])
      .use(middleware.checkPermission({ permission: 'settings.edit' }))
      .as('settings.notifications.modules.update')

    // =====================================================
    // HISTORIQUE DES ENVOIS DE NOTIFICATIONS
    // =====================================================
    router
      .get('/dashboard/parametres/notifications/historique', [
        controllers.Settings,
        'notificationHistory',
      ])
      .use(middleware.checkPermission({ permission: 'notifications.history.view' }))
      .as('settings.notifications.history')

    // =====================================================
    // EXPORTER L'HISTORIQUE DES NOTIFICATIONS EN EXCEL
    // =====================================================
    router
      .get('/dashboard/parametres/notifications/historique/export/excel', [
        controllers.Settings,
        'notificationHistoryExcel',
      ])
      .use(middleware.checkPermission({ permission: 'notifications.history.view' }))
      .as('settings.notifications.history.excel')

    // =====================================================
    // EXPORTER L'HISTORIQUE DES NOTIFICATIONS EN PDF
    // =====================================================
    router
      .get('/dashboard/parametres/notifications/historique/export/pdf', [
        controllers.Settings,
        'notificationHistoryPdf',
      ])
      .use(middleware.checkPermission({ permission: 'notifications.history.view' }))
      .as('settings.notifications.history.pdf')

    // =====================================================
    // CONSULTER LES DÉTAILS D'UN ENVOI DE NOTIFICATION
    // =====================================================
    router
      .get('/dashboard/parametres/notifications/historique/:id/details', [
        controllers.Settings,
        'notificationHistoryShow',
      ])
      .use(middleware.checkPermission({ permission: 'notifications.history.view' }))
      .as('settings.notifications.history.show')

    // =====================================================
    // GESTION DES PRÉFÉRENCES DE L'APPLICATION
    // =====================================================
    router
      .get('/dashboard/parametres/preferences', [controllers.Settings, 'preferences'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('settings.preferences')

    // =====================================================
    // ENREGISTRER LES PRÉFÉRENCES DE L'UTILISATEUR
    // =====================================================
    router
      .post('/dashboard/parametres/preferences', [controllers.Settings, 'updatePreferences'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('settings.preferences.update')

    // =====================================================
    // MODIFIER LE THÈME DE L'UTILISATEUR
    // =====================================================
    router
      .post('/dashboard/parametres/preferences/theme', [controllers.Settings, 'updateTheme'])
      .use(middleware.checkPermission({ permission: 'settings.view' }))
      .as('settings.preferences.theme.update')
  })
  .use(middleware.auth())
