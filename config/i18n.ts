import app from '@adonisjs/core/services/app'
import { defineConfig, formatters, loaders } from '@adonisjs/i18n'

const i18nConfig = defineConfig({
  // Langue utilisée par défaut lorsque aucune préférence n'est définie
  defaultLocale: 'fr',
  formatter: formatters.icu(),

  loaders: [
    /**
     * Le chargeur fs lira les traductions depuis le
     * répertoire "resources/lang".
     *
     * Chaque sous-répertoire représente une langue. Par exemple :
     *   - "resources/lang/en" (anglais)
     *   - "resources/lang/fr" (français)
     *   - "resources/lang/it" (italien)
     */
    loaders.fs({
      location: app.languageFilesPath(),
    }),
  ],
})

export default i18nConfig
