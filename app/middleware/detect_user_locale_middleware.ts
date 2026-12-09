import { I18n } from '@adonisjs/i18n'
import i18nManager from '@adonisjs/i18n/services/main'
import UserPreference from '#models/user_preference'
import type { NextFn } from '@adonisjs/core/types/http'
import { type HttpContext, RequestValidator } from '@adonisjs/core/http'

/**
 * Middleware de détection de la langue de l'utilisateur.
 *
 * Priorité :
 * 1. Langue enregistrée dans les préférences de l'utilisateur connecté.
 * 2. Langue choisie dans la session.
 * 3. Langue préférée du navigateur.
 * 4. Langue par défaut définie dans config/i18n.ts.
 */
export default class DetectUserLocaleMiddleware 
{

  /**
   * Utiliser les traductions I18n pour les messages de validation.
   */
  static 
  {
    RequestValidator.messagesProvider = (ctx) => 
    {
      return ctx.i18n.createMessagesProvider()
    }
  }

  /**
   * Détecter la langue préférée du navigateur.
   */
  protected getRequestLocale(ctx: HttpContext) 
  {
    const userLanguages = ctx.request.languages()

    return i18nManager.getSupportedLocaleFor(userLanguages)
  }

  async handle(ctx: HttpContext, next: NextFn) 
  {

    const requestedLocale: unknown = ctx.request.qs().lang
    if (typeof requestedLocale === 'string' && (requestedLocale === 'fr' || requestedLocale === 'en')) 
    {
      ctx.session.put('locale', requestedLocale)
    }

    // Langue à utiliser pour la requête
    let language = null

    // =====================================================
    // 1. PRIORITÉ À LA LANGUE DE L'UTILISATEUR CONNECTÉ
    // =====================================================

    if (ctx.auth.user) 
    {

      // Rechercher les préférences de l'utilisateur
      const preferences = await UserPreference.query()
        .where('userId', ctx.auth.user.id)
        .first()

      // Vérifier si une langue est enregistrée
      if (preferences?.language) 
      {

        // Vérifier que la langue est prise en charge
        language = i18nManager.getSupportedLocaleFor([
          preferences.language,
        ])

      }

    }

    // =====================================================
    // 2. LANGUE CHOISIE DANS LA SESSION
    // =====================================================

    if (!language) 
    {
      const sessionLocale = ctx.session.get('locale')
      if (typeof sessionLocale === 'string') 
      {
        language = i18nManager.getSupportedLocaleFor([sessionLocale])
      }
    }

    // =====================================================
    // 3. LANGUE DU NAVIGATEUR SI AUCUNE PRÉFÉRENCE
    // =====================================================

    if (!language) 
    {
      language = this.getRequestLocale(ctx)
    }

    // =====================================================
    // 4. LANGUE FINALE
    // =====================================================

    ctx.i18n = i18nManager.locale(language || i18nManager.defaultLocale)

    // Rendre I18n accessible dans les contrôleurs
    ctx.containerResolver.bindValue(I18n, ctx.i18n)

    // Partager I18n avec les vues Edge
    if ('view' in ctx) 
    {
      ctx.view.share({ i18n: ctx.i18n })
    }

    return next()
  }
}

/**
 * Déclaration de la propriété i18n dans HttpContext.
 */
declare module '@adonisjs/core/http' 
{
  export interface HttpContext { i18n: I18n }
}