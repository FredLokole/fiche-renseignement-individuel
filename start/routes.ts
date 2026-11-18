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
    router.post('verify_reset_otp', [controllers.VerifyResetOtp, 'store']).as('auth.verify.reset.store')
    router.post('verify_reset_otp/resend-otp', [controllers.ResendResetOtp, 'store']).as('auth.resend.reset')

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
    router.get('dashboard', [controllers.Dashboard, 'create']).as('dashboard')

    // Déconnexion (Logout)
    router.delete('login', [controllers.Session, 'destroy']).as('auth.logout')

    // Gestion du Profil
    router.get('profil', [controllers.Profil, 'create']).as('show.profil')
    router.patch('profil/update', [controllers.Profil, 'update']).as('update.profil')

    // Gestion des Nationalités
    router.get('nationality', [controllers.Nationalitie, 'show']).as('show.nationality')
    router.post('add/nationalty', [controllers.Nationalitie, 'store']).as('ajout.nationality')
    router.patch('update/nationality/:id', [controllers.Nationalitie, 'update']).as('update.nationality')
    router.delete('delete/nationality/:id', [controllers.Nationalitie, 'destroy']).as('delete.nationality')

    // Gestion des Supérieur Hierarchique
    router.get('supervisor', [controllers.HierarchicalSupervisor, 'show']).as('show.supervisor')
    router.post('add/supervisor', [controllers.HierarchicalSupervisor, 'store']).as('add.supervisor')
    router.patch('update/supervisor/:id', [controllers.HierarchicalSupervisor, 'update']).as('update.supervisor')
    router.delete('delete/supervisor/:id', [controllers.HierarchicalSupervisor, 'destroy']).as('delete.supervisor')

    // Gestion des Provinces
    router.get('province', [controllers.Province, 'show']).as('show.province')
    router.post('add/province', [controllers.Province, 'store']).as('add.province')
    router.patch('update/province/:id', [controllers.Province, 'update']).as('update.province')
    router.delete('delete/province/:id', [controllers.Province, 'destroy']).as('delete.province')

    // Gestion des Territoires
    router.get('territory', [controllers.Territorie, 'show']).as('show.territory')
    router.post('add/territory', [controllers.Territorie, 'store']).as('add.territory')
    router.patch('update/territory/:id', [controllers.Territorie, 'update']).as('update.territory')
    router.delete('delete/territory/:id', [controllers.Territorie, 'destroy']).as('delete.territory')

    // Gestion des Secteurrs
    router.get('sector', [controllers.Sector, 'show']).as('show.sector')
    router.post('add/sector', [controllers.Sector, 'store']).as('add.sector')
    router.patch('update/sector/:id', [controllers.Sector, 'update']).as('update.sector')
    router.delete('delete/sector/:id', [controllers.Sector, 'destroy']).as('delete.sector')

    // Gestion des Agents
    router.get('agent', [controllers.Agents, 'show']).as('show.agent')
    router.get('agent/details/:id', [controllers.Agents, 'details']).as('details.agent')
    router.post('add/agent', [controllers.Agents, 'store']).as('add.agent')
    router.patch('update/agent/:id', [controllers.Agents, 'update']).as('update.agent')
    router.delete('delete/agent/:id', [controllers.Agents, 'destroy']).as('delete.agent')

    // Gestion des Parents
    router.get('parent', [controllers.Parent, 'show']).as('show.parent')
    router.post('add/parent', [controllers.Parent, 'store']).as('add.parent')
    router.patch('update/parent/:id', [controllers.Parent, 'update']).as('update.parent')
    router.delete('delete/parent/:id', [controllers.Parent, 'destroy']).as('delete.parent')

    // Gestion des Enfants
    router.get('child', [controllers.Child, 'show']).as('show.child')
    router.post('add/child', [controllers.Child, 'store']).as('add.child')
    router.patch('update/child/:id', [controllers.Child, 'update']).as('update.child')
    router.delete('delete/child/:id', [controllers.Child, 'destroy']).as('delete.child')

    // Gestion des Conjoint(e)s
    router.get('spouse', [controllers.Spouse, 'show']).as('show.spouse')
    router.post('add/spouse', [controllers.Spouse, 'store']).as('add.spouse')
    router.patch('update/spouse/:id', [controllers.Spouse, 'update']).as('update.spouse')
    router.delete('delete/spouse/:id', [controllers.Spouse, 'destroy']).as('delete.spouse')

    // Gestion des Experiences pro
    router.get('experience', [controllers.Experience, 'show']).as('show.experience')
    router.post('add/experience', [controllers.Experience, 'store']).as('add.experience')
    router.patch('update/experience/:id', [controllers.Experience, 'update']).as('update.experience')
    router.delete('delete/experience/:id', [controllers.Experience, 'destroy']).as('delete.experience')

    // Gestion des Etudes Faites
    router.get('study', [controllers.Study, 'show']).as('show.study')
    router.post('add/study', [controllers.Study, 'store']).as('add.study')
    router.patch('update/study/:id', [controllers.Study, 'update']).as('update.study')
    router.delete('delete/study/:id', [controllers.Study, 'destroy']).as('delete.study')

    // Gestion des Dossiers Disciplinaire
    router.get('disciplinary', [controllers.Disciplinary, 'show']).as('show.disciplinary')
    router.post('add/disciplinary', [controllers.Disciplinary, 'store']).as('add.disciplinary')
    router.patch('update/disciplinary/:id', [controllers.Disciplinary, 'update']).as('update.disciplinary')
    router.delete('delete/disciplinary/:id', [controllers.Disciplinary, 'destroy']).as('delete.disciplinary')

    // Gestion des Fonctions
    router.get('function', [controllers.Function, 'show']).as('show.function')
    router.post('add/function', [controllers.Function, 'store']).as('add.function')
    router.patch('update/function/:id', [controllers.Function, 'update']).as('update.function')
    router.delete('delete/function/:id', [controllers.Function, 'destroy']).as('delete.function')

    // Gestion des Grades
    router.get('grade', [controllers.Grade, 'show']).as('show.grade')
    router.post('add/grade', [controllers.Grade, 'store']).as('add.grade')
    router.patch('update/grade/:id', [controllers.Grade, 'update']).as('update.grade')
    router.delete('delete/grade/:id', [controllers.Grade, 'destroy']).as('delete.grade')

    // Gestion des Structures
    router.get('structure', [controllers.Structure, 'show']).as('show.structure')
    router.post('add/structure', [controllers.Structure, 'store']).as('add.structure')
    router.patch('update/structure/:id', [controllers.Structure, 'update']).as('update.structure')
    router.delete('delete/structure/:id', [controllers.Structure, 'destroy']).as('delete.structure')

    // Gestion des Situations Administratives
    router.get('situation', [controllers.Situation, 'show']).as('show.situation')
    router.post('add/situation', [controllers.Situation, 'store']).as('add.situation')
    router.patch('update/situation/:id', [controllers.Situation, 'update']).as('update.situation')
    router.delete('delete/situation/:id', [controllers.Situation, 'destroy']).as('delete.situation')

    // Gestion des Formations continues
    router.get('training', [controllers.Training, 'show']).as('show.training')
    router.post('add/training', [controllers.Training, 'store']).as('add.training')
    router.patch('update/training/:id', [controllers.Training, 'update']).as('update.training')
    router.delete('delete/training/:id', [controllers.Training, 'destroy']).as('delete.training')

    // Gestion des Agents Formations
    router.get('agent_training', [controllers.AgentTraining, 'show']).as('show.agent.training')
    router.post('add/agent_training', [controllers.AgentTraining, 'store']).as('add.agent.training')
    router.patch('update/agent_training/:id', [controllers.AgentTraining, 'update']).as('update.agent.training')
    router.delete('delete/agent_training/:id', [controllers.AgentTraining, 'destroy']).as('delete.agent.training')

    // Gestion des Langues
    router.get('language', [controllers.Language, 'show']).as('show.language')
    router.post('add/language', [controllers.Language, 'store']).as('add.language')
    router.patch('update/language/:id', [controllers.Language, 'update']).as('update.language')
    router.delete('delete/language/:id', [controllers.Language, 'destroy']).as('delete.language')

    // Gestion des Agents Langues 
    router.get('agent_language', [controllers.AgentLanguage, 'show']).as('show.agent.language')
    router.post('add/agent_language', [controllers.AgentLanguage, 'store']).as('add.agent.language')
    router.patch('update/agent_language/:id', [controllers.AgentLanguage, 'update']).as('update.agent.language')
    router.delete('delete/agent_language/:id', [controllers.AgentLanguage, 'destroy']).as('delete.agent.language')

    // Gestion des Domaines d'expertise
    router.get('domain', [controllers.Domain, 'show']).as('show.domain')
    router.post('add/domain', [controllers.Domain, 'store']).as('add.domain')
    router.patch('update/domain/:id', [controllers.Domain, 'update']).as('update.domain')
    router.delete('delete/domain/:id', [controllers.Domain, 'destroy']).as('delete.domain')

    // Gestion des Agents Domaines d'expertise
    router.get('agent_expertise', [controllers.AgentExpertise, 'show']).as('show.agent.expertise')
    router.post('add/agent_expertise', [controllers.AgentExpertise, 'store']).as('add.agent.expertise')
    router.patch('update/agent_expertise/:id', [controllers.AgentExpertise, 'update']).as('update.agent.expertise')
    router.delete('delete/agent_expertise/:id', [controllers.AgentExpertise, 'destroy']).as('delete.agent.expertise')

    // Gestion des Continents
    router.get('continent', [controllers.Continent, 'show']).as('show.continent')
    router.post('add/continent', [controllers.Continent, 'store']).as('add.continent')
    router.patch('update/continent/:id', [controllers.Continent, 'update']).as('update.continent')
    router.delete('delete/continent/:id', [controllers.Continent, 'destroy']).as('delete.continent')

    // Gestion des Pays
    router.get('country', [controllers.Country, 'show']).as('show.country')
    router.post('add/country', [controllers.Country, 'store']).as('add.country')
    router.patch('update/country/:id', [controllers.Country, 'update']).as('update.country')
    router.delete('delete/country/:id', [controllers.Country, 'destroy']).as('delete.country')

    // Gestion des Agents Pays Visite
    router.get('agent_country', [controllers.AgentCountry, 'show']).as('show.agent.country')
    router.post('add/agent_country', [controllers.AgentCountry, 'store']).as('add.agent.country')
    router.patch('update/agent_country/:id', [controllers.AgentCountry, 'update']).as('update.agent.country')
    router.delete('delete/agent_country/:id', [controllers.AgentCountry, 'destroy']).as('delete.agent.country')

    // Gestion des Periodes
    router.get('period', [controllers.Period, 'show']).as('show.period')
    router.post('add/period', [controllers.Period, 'store']).as('add.period')
    router.patch('update/period/:id', [controllers.Period, 'update']).as('update.period')
    router.delete('delete/period/:id', [controllers.Period, 'destroy']).as('delete.period')

    // Gestion des Lettre de Missions
    router.get('letter', [controllers.Letter, 'show']).as('show.letter')
    router.post('add/letter', [controllers.Letter, 'store']).as('add.letter')
    router.patch('update/letter/:id', [controllers.Letter, 'update']).as('update.letter')
    router.delete('delete/letter/:id', [controllers.Letter, 'destroy']).as('delete.letter')

    // Gestion des Evaluations
    router.get('evaluation', [controllers.Evaluation, 'show']).as('show.evaluation')
    router.post('add/evaluation', [controllers.Evaluation, 'store']).as('add.evaluation')
    router.patch('update/evaluation/:id', [controllers.Evaluation, 'update']).as('update.evaluation')
    router.delete('delete/evaluation/:id', [controllers.Evaluation, 'destroy']).as('delete.evaluation')

    // Gestion des Critères Evaluations
    router.get('criterion', [controllers.Criterion, 'show']).as('show.criterion')
    router.post('add/criterion', [controllers.Criterion, 'store']).as('add.criterion')
    router.patch('update/criterion/:id', [controllers.Criterion, 'update']).as('update.criterion')
    router.delete('delete/criterion/:id', [controllers.Criterion, 'destroy']).as('delete.criterion')

    // Gestion des Notes Evaluations
    router.get('score', [controllers.Score, 'show']).as('show.score')
    router.post('add/score', [controllers.Score, 'store']).as('add.score')
    router.patch('update/score/:id', [controllers.Score, 'update']).as('update.score')
    router.delete('delete/score/:id', [controllers.Score, 'destroy']).as('delete.score')

    // Gestion des Activités recentes
    router.get('activities', [controllers.ActivityLog, 'create']).as('create.activities')

    // Gestion des notifications
    router.get('/notifications', [controllers.Notifications, 'index']).as('notification.index')
    router.post('/notifications/:id/read', [controllers.Notifications, 'markAsRead']).as('notification.read')

    // Gestion des détails des agents
    // Afficher la fiche complète d'un agent
    router.get('fiche/details_agents/:id', [controllers.Dashboard, 'details']).as('fiche_detail.agent')
    // Afficher le formulaire de modification complète
    router.get('edit/details_agents/:id', [controllers.Dashboard, 'editDetails']).as('edit_detail.agent')
    // Enregistrer toutes les modifications de la fiche
    router.patch('edit/details_agents/:id', [controllers.Dashboard, 'updateDetails']).as('update_detail.agent')
    // Suppression complète d'un agent et de ses informations associées
    router.delete('delete/details_agents/:id', [controllers.Dashboard, 'destroyDetails']).as('delete_detail.agent')

    // =====================================================
    // PARAMÈTRES
    // =====================================================
    router.get('/dashboard/parametres', [controllers.Dashboard, 'settings']).as('dashboard.settings')

    // =====================================================
    // INFORMATIONS GÉNÉRALES DES PARAMÈTRES
    // =====================================================
    router.get('/dashboard/parametres/general', [controllers.Settings, 'general']).as('settings.general')

    // =====================================================
    // MODIFIER LES INFORMATIONS GÉNÉRALES
    // =====================================================
    router.post('/dashboard/parametres/general', [controllers.Settings, 'update']).as('settings.general.update')
   
  })
  .use(middleware.auth())

