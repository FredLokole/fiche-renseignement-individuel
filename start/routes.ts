/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

router.on('/').render('pages/welcome').as('welcome')

router
  .group(() => {
    // Route d'inscription (signup)
    router.get('signup', [controllers.NewAccount, 'create']).as('auth.signup')
    router.post('signup', [controllers.NewAccount, 'store']).as('auth.signup.store')

    // Route de confirmation (confirm)
    router.get('confirm', [controllers.VerifyOtp, 'confirmOtp']).as('auth.confirm')
    //router.post('confirm', [controllers.VerifyOtp, 'verifyOtp']).as('auth.confirm.verify')

    router.get('login', [controllers.Session, 'create']).as('auth.login')
    //router.post('login', [controllers.Session, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    //router.post('logout', [controllers.Session, 'destroy'])
  })
  .use(middleware.auth())
