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

  })
  .use(middleware.auth())

