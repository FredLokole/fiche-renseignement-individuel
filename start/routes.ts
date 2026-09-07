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

  })
  .use(middleware.auth())

