// Importe le modèle User pour accéder à la table users de la base de données.
import User from '#models/user'
// Importe le validateur de connexion (loginValidator).
// Il sert à vérifier que les données du formulaire sont valides.
import { loginValidator } from '#validators/login'
// Importe le type HttpContext.
// Il donne accès à request, response, auth, session, view, etc.
import type { HttpContext } from '@adonisjs/core/http'
// Importe le service hash.
// Il permet de comparer un mot de passe saisi avec celui chiffré dans la base de données.
import hash from '@adonisjs/core/services/hash'
import UserPreference from '#models/user_preference'


// Déclare le contrôleur chargé de gérer la connexion et la déconnexion.
export default class SessionController 
{
  /**
   * Affiche le formulaire de connexion.
  */
  async create({ view }: HttpContext) 
  {
    // Affiche la page login.edge.
    return view.render('pages/auth/login')
  }

  // Traite la connexion de l'utilisateur.
  async store({ request, auth, response, session }: HttpContext) 
  {
    // Valide les données envoyées par le formulaire.
    const payload = await request.validateUsing(loginValidator)
    
    // Recherche un utilisateur dont l'email OU le numéro de téléphone
    // correspond à la valeur saisie dans le champ "login".
    const user = await User.query().where('email', payload.login).orWhere('phoneNumber', payload.login).first()

    // Si aucun utilisateur n'est trouvé...
    if (!user) 
    {
      // Enregistre un message d'erreur dans la session.
      session.flash('error', "L'adresse e-mail ou le numéro de téléphone est incorrect.")

      // Retourne à la page précédente.
      return response.redirect().back()
    }

    // Vérifie si le compte a été supprimé logiquement.
    if (user.deletedAt) 
    {
      session.flash('error', 'Ce compte utilisateur a été supprimé. Veuillez contacter un administrateur.')
      return response.redirect().back()
    }

    // Vérifie si le compte de l'utilisateur est actif.
    if (!user.isActive) 
    {
      // Affiche un message si le compte est désactivé.
      session.flash('error', 'Votre compte est désactivé. Veuillez contacter un administrateur.')

      // Retourne à la page de connexion.
      return response.redirect().back()
    }

    // Vérifie si le compte est déjà vérifié (OTP confirmé).
    if (!user.isVerified) 
    {
      // Message d'erreur.
      session.flash('error', 'Veuillez vérifier votre compte avant de vous connecter.')
      // Retour à la page de connexion.
      return response.redirect().back()
    }

    // Compare le mot de passe saisi avec celui enregistré dans la base.
    const passwordIsValid = await hash.verify(
      // Mot de passe chiffré enregistré dans la base.
      user.password,
      // Mot de passe saisi par l'utilisateur.
      payload.password
    )

    // Si les mots de passe ne correspondent pas...
    if (!passwordIsValid) 
    {
      // Enregistre un message d'erreur.
      session.flash('error', "Votre mot de passe incorrect.")
      // Retour à la page précédente.
      return response.redirect().back()
    }

    // Connecte l'utilisateur avec le guard "web".
    // Son identité est enregistrée dans la session.
    await auth.use('web').login(user)

    // Message de succès.
    session.flash('success', 'Vous êtes connecté !!')

    // Récupérer les préférences de l'utilisateur connecté.
    const preferences = await UserPreference.query().where('userId', user.id).first()

    // Déterminer la page préférée.
    const dashboardPage = preferences?.dashboardPage || 'dashboard'

    // Vérifier la permission correspondant à la page préférée.
    if (dashboardPage === 'agents' && await user.hasPermission('agents.view'))
    {
      return response.redirect().toRoute('show.agent')
    }

    if (dashboardPage === 'notifications' && await user.hasPermission('notifications.view'))
    {
      return response.redirect().toRoute('notification.index')
    }

    if (dashboardPage === 'dashboard' && await user.hasPermission('dashboard.view'))
    {
      return response.redirect().toRoute('dashboard')
    }

    // Si la page préférée n'est pas accessible,
    // rechercher une autre destination autorisée.

    // Priorité 1 : Tableau de bord.
    if (await user.hasPermission('dashboard.view'))
    {
      return response.redirect().toRoute('dashboard')
    }

    // Priorité 2 : Liste des agents.
    if (await user.hasPermission('agents.view'))
    {
      return response.redirect().toRoute('show.agent')
    }

    // Priorité 3 : Notifications.
    if (await user.hasPermission('notifications.view'))
    {
      return response.redirect().toRoute('notification.index')
    }

    // Dernier recours : Profil utilisateur.
    return response.redirect().toRoute('show.profil')

  }

  // Déconnexion
  async destroy({ auth, response, session }: HttpContext) 
  {
    // Supprime la session de l'utilisateur connecté.
    await auth.use('web').logout()
    // Message de confirmation.
    session.flash("success", "Vous êtes déconnecté !!")
    // Redirige vers la page de connexion.
    return response.redirect().toRoute('auth.login')
  }

}
