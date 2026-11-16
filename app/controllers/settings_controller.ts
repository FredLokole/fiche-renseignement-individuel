import AppSetting from '#models/app_setting'
import type { HttpContext } from '@adonisjs/core/http'

export default class SettingsController 
{
    // =====================================================
    // AFFICHER LES INFORMATIONS GÉNÉRALES
    // =====================================================
    async general({ view, auth }: HttpContext) 
    {
        // Récupère l'utilisateur connecté.
        const user = auth.user!
        // Charge la relation profil de l'utilisateur.
        await user.load('profil')

        // 1. Rechercher la configuration existante
        let settings = await AppSetting.first()

        // 2. Vérifier si une configuration existe déjà
        if (!settings) {

            // 3. Créer la configuration initiale
            settings = await AppSetting.create({
                appName: 'SIGRI v2.0',
                fullName: 'Système Intrégé de Gestion des Renseignements Individuels',
                acronym: 'SIGRI',
            })
        }

        // 4. Afficher la page des informations générales
        return view.render('pages/dashboard/settings/general', {
            settings,
        })
    }

}