import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

// Route Bienvenu (welcome)
router.on('/').render('pages/welcome').as('welcome')

// Route du tableau de bord (dashboard)
router.get('dashboard', [controllers.Dashboard, 'create']).as('dashboard').use(middleware.auth())

router
  .group(() => {

    // Route d'inscription (signup)
    router.get('signup', [controllers.NewAccount, 'create']).as('auth.signup')
    router.post('signup', [controllers.NewAccount, 'store']).as('auth.signup.store')

    // Route de vérification otp (verify_otp)
    router.get('verify_otp', [controllers.VerifyOtp, 'create']).as('auth.verify')
    router.post('verify_otp', [controllers.VerifyOtp, 'store']).as('auth.verify.store')

    // Renvoyer un OTP
    router.post('verify_otp/resend', [controllers.ResendOtp, 'store']).as('auth.resend.otp')

    // Route de Connexion (Login)
    router.get('login', [controllers.Session, 'create']).as('auth.login')
    router.post('login', [controllers.Session, 'store']).as('auth.login.store')

    // Route de Mot de passe oublié (forgot_password)
    router.get('forgot_password', [controllers.ForgotPassword, 'create']).as('auth.forgot')
    router.post('forgot_password', [controllers.ForgotPassword, 'store']).as('auth.forgot.store')


    // Route de vérification de Réintialiser de mot de passe (verify_reset_otp) 
    router.get('verify_reset_otp', [controllers.VerifyResetOtp, 'create']).as('auth.verify.reset')
    router.post('verify_reset_otp', [controllers.VerifyResetOtp, 'store']).as('auth.verify.reset.store')

    // Renvoyer un OTP
    router.post('verify_reset_otp/resend-otp', [controllers.ResendResetOtp, 'store']).as('auth.resend.reset')

    // Route de Reintialisation de mot de passe (reset_password) 
    router.get('reset_password', [controllers.ResetPassword, 'create']).as('auth.reset')
    router.post('reset_password', [controllers.ResetPassword, 'store']).as('auth.reset.store')

  })

router
  .group(() => {
    // Logout (Déconnexion)
    router.delete('login', [controllers.Session, 'destroy']).as('auth.logout')
  })
  .use(middleware.auth())
