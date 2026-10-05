import Agent from '#models/agent'
import DisciplinaryFile from '#models/disciplinary_file'
import Nationalitie from '#models/nationalitie'
import Parent from '#models/parent'
import Province from '#models/province'
import Sector from '#models/sector'
import Spouse from '#models/spouse'
import Structure from '#models/structure'
import Territorie from '#models/territorie'
import TrainingContinuou from '#models/training_continuou'
import User from '#models/user'
import DomainExpertise from '#models/domain_expertise'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import AgentLanguage from '#models/agent_language'
import AgentCountrie from '#models/agent_countrie'


export default class DashboardController 
{
  /**
   * Affiche le formulaire le tableau de bord.
  */
  async create({ view, auth }: HttpContext) 
  {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!
    // Charge la relation "profil" de l'utilisateur.
    await user.load('profil')

    // ==========================================
    // TOTAL DES AGENTS
    // ==========================================

    // Compte tous les agents présents dans la base de données.
    const totalAgentsCount = await Agent.query().count('* as total')
    
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalAgents = Number(totalAgentsCount[0].$extras.total)

    // ==========================================
    // DÉBUT DU MOIS ACTUEL
    // ==========================================
    const startOfCurrentMonth = DateTime.now().startOf('month')

    // ==========================================
    // DÉBUT DU MOIS PRÉCÉDENT
    // ==========================================
    const startOfPreviousMonth = startOfCurrentMonth.minus({ months: 1 })

    // ==========================================
    // NOMBRE D'AGENTS CRÉÉS CE MOIS
    // ==========================================
    const currentMonthResult = await Agent.query().where('created_at', '>=', startOfCurrentMonth.toSQL()!).count('* as total')
    const agentsThisMonth = Number(currentMonthResult[0].$extras.total)

    // ==========================================
    // NOMBRE D'AGENTS CRÉÉS LE MOIS PRÉCÉDENT
    // ==========================================
    const previousMonthResult = await Agent.query().where('created_at', '>=', startOfPreviousMonth.toSQL()!)
    .where('created_at', '<', startOfCurrentMonth.toSQL()!).count('* as total')
    const agentsLastMonth = Number(previousMonthResult[0].$extras.total)

    // ==========================================
    // CALCUL DU POURCENTAGE
    // ==========================================

    let agentsPercentage = 0

    if (agentsLastMonth > 0) 
    {
      agentsPercentage = Math.round(((agentsThisMonth - agentsLastMonth) / agentsLastMonth) * 100)
    }

    // ==========================================
    // TOTAL DES PARENTS
    // ==========================================

    // Compte tous les parents présents dans la base de données.
    const totalParentsCount = await Parent.query().count('* as total')
    
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalParents = Number(totalParentsCount[0].$extras.total)

    // Nombre de parents vivants
    const livingParentsCount = await Parent.query().where('status_parent', 'Vivant').count('* as total')
    const livingParents = Number(livingParentsCount[0].$extras.total)

    // Nombre de parents décédés
    const deceasedParentsCount = await Parent.query().where('status_parent', 'Décédé').count('* as total')
    const deceasedParents = Number( deceasedParentsCount[0].$extras.total)

    // ==========================================
    // TOTAL DES CONJOINTS
    // ==========================================

    // Compte tous les conjoints présents dans la base de données.
    const totalSpousesCount = await Spouse.query().count('* as total')

    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalSpouses = Number(totalSpousesCount[0].$extras.total)

    // ==========================================
    // TOTAL DES NATIONALITÉS
    // ==========================================
    const totalNationalitiesCount = await Nationalitie.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalNationalities = Number(totalNationalitiesCount[0].$extras.total)

    // ==========================================
    // TOTAL DES PROVINCES
    // ==========================================
    const totalProvincesCount = await Province.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalProvinces = Number(totalProvincesCount[0].$extras.total)

    const totalProvincesRDC = 26
    const provincesPercentage = Math.min(Math.round((totalProvinces / totalProvincesRDC) * 100), 100)

    // Total des territoires
    const territoriesCount = await Territorie.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalTerritories = Number(territoriesCount[0].$extras.total)

    // Total des secteurs
    const sectorsCount = await Sector.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalSectors = Number(sectorsCount[0].$extras.total)

    // ==========================================
    // TOTAL DES DOSSIERS DISCIPLINAIRE
    // ==========================================
    const disciplinaryFilesCount = await DisciplinaryFile.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalDisciplinaryFiles = Number(disciplinaryFilesCount[0].$extras.total)

    // Total Dossiers en cours
    const ongoingDisciplinaryFilesCount = await DisciplinaryFile.query().whereNull('closing_date').count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const ongoingDisciplinaryFiles = Number(ongoingDisciplinaryFilesCount[0].$extras.total)

    // Total Dossiers résolus
    const resolvedDisciplinaryFilesCount = await DisciplinaryFile.query().whereNotNull('closing_date').count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const resolvedDisciplinaryFiles = Number(resolvedDisciplinaryFilesCount[0].$extras.total)

    // Total des structures
    const structuresCount = await Structure.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalStructures = Number(structuresCount[0].$extras.total)

    // Le nombre de Directions
    const directionsCount = await Structure.query().where('type_structure', 'Direction').count('* as total')
    const totalDirections = Number(directionsCount[0].$extras.total)

    // Le nombre de Services
    const servicesCount = await Structure.query().where('type_structure', 'Service').count('* as total')
    const totalServices = Number(servicesCount[0].$extras.total)

    // Total des utilisateurs
    const usersCount = await User.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalUsers = Number(usersCount [0].$extras.total)

    // Utilisateurs vérifiés
    const verifiedUsersCount  = await User.query().where('is_verified', true).count('* as total')
    const verifiedUsers = Number(verifiedUsersCount [0].$extras.total)

    // Nombre d'administrateurs
    const adminsCount  = await User.query().where('role', 'Administrateur').count('* as total')
    const totalAdmins = Number(adminsCount [0].$extras.total)

    // Total des formations continues
    const trainingsCount = await TrainingContinuou.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalTrainings = Number(trainingsCount[0].$extras.total)

    // Formations créées cette année
    const startOfYear = DateTime.now().startOf('year')
    const trainingsThisYearCount = await TrainingContinuou.query()
    .where('created_at', '>=', startOfYear.toSQL()!).count('* as total')
    const trainingsThisYear = Number(trainingsThisYearCount[0].$extras.total)

    // Total des langues parlées par les agents
    const totalLanguagesCount = await AgentLanguage.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalLanguages = Number(totalLanguagesCount[0].$extras.total)

    // Langues locales parlées
    const localLanguagesCount = await AgentLanguage.query().whereHas('language', (languageQuery) => 
      {languageQuery.where('type_language', 'Locale')}).count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const localLanguages = Number(localLanguagesCount[0].$extras.total)

    // Langues nationales parlées
    const nationalLanguagesCount = await AgentLanguage.query().whereHas('language', (languageQuery) => 
      {languageQuery.where('type_language', 'Nationale')}).count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const nationalLanguages = Number(nationalLanguagesCount[0].$extras.total)

    // Langues internationales parlées
    const foreignLanguagesCount = await AgentLanguage.query().whereHas('language', (languageQuery) => {
    languageQuery.where('type_language', 'Internationale')}).count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const foreignLanguages = Number(foreignLanguagesCount[0].$extras.total)

    // Total des domaines d'expertise
    const domainsExpertiseCount = await DomainExpertise.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalDomainsExpertise = Number(domainsExpertiseCount[0].$extras.total)

    // Total des pays visités par les agents
    const visitedCountriesCount = await AgentCountrie.query().countDistinct('country_id as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalVisitedCountries = Number(visitedCountriesCount[0].$extras.total)

    // ==========================================
    // ENVOYER LES DONNÉES À EDGE
    // ==========================================
    return view.render('pages/dashboard', {

      // Nombre total d'agents
      totalAgents,
      // Agents créés ce mois
      agentsThisMonth,
      // Agents créés le mois dernier
      agentsLastMonth,
      // Pourcentage d'évolution
      agentsPercentage,

      // Nombre total des parents
      totalParents,
      // Nombre total des parents vivants
      livingParents,
      // Nombre total des parents décédés
      deceasedParents,

      // Nombre total des conjoints
      totalSpouses,

      // Nombre total des nationalités
      totalNationalities,

      // Nombre total des provinces
      totalProvinces,
      // Pourcentage province
      provincesPercentage,

      // Afficher le total des dossiers disciplinaires
      totalDisciplinaryFiles,
      // Afficher les dossiers en cours
      ongoingDisciplinaryFiles,
      // Afficher les dossiers resolus
      resolvedDisciplinaryFiles, 

      // Afficher le total des structures
      totalStructures,
      // Afficher le total des directions
      totalDirections,
      // Afficher le total des services
      totalServices,

      // Afficher le total des territoires
      totalTerritories,

      // Afficher le total des secteurs
      totalSectors,

      // Afficher total utilisateurs
      totalUsers,
      // Afficher utilisateurs actives
      verifiedUsers,
      // Afficher utilisateurs adminstrateur
      totalAdmins,

      // Afficher total formations continues
      totalTrainings,
      // Afficher formations continues créées cette année
      trainingsThisYear,

      // Afficher total langues
      totalLanguages,
      // Affiche total langues locales
      localLanguages,
      // Affiche total langues nationales
      nationalLanguages,
      // Affiche total langues internationales
      foreignLanguages,

      // Afficher total domaines d'expertise
      totalDomainsExpertise,

      // Afficher totale pays visité
      totalVisitedCountries,

    })
  }
}