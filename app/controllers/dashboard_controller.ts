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
import LetterMission from '#models/letter_mission'
import Evaluation from '#models/evaluation'
import CriteriaEvaluation from '#models/criteria_evaluation'
import EvaluationScore from '#models/evaluation_score'
import db from '@adonisjs/lucid/services/db'
import ActivityLog from '#models/activity_log'
import Period from '#models/period'
import HierarchicalSupervisor from '#models/hierarchical_supervisor'
import Child from '#models/child'
import Study from '#models/study'
import ProfessionalExperience from '#models/professional_experience'
import Language from '#models/language'
import Countrie from '#models/countrie'
import Function from '#models/function'
import Grade from '#models/grade'
import { updateAgentDetailsValidator } from '#validators/update_agent_details'
import { normalizeAgentDetails } from '../helpers/normalize_agent_details.ts'
import SituationAdministrative from '#models/situation_administrative'

// =====================================================
// FONCTION UTILITAIRE : VÉRIFIER SI UNE VALEUR EST RENSEIGNÉE
// =====================================================
function hasValue(value: unknown): boolean {
  return value !== undefined && value !== null && String(value).trim() !== ''
}

/**
 * Normalise un numéro de téléphone congolais au format international.
 *
 * Exemples :
 * 0812345678   => +243812345678
 * 243812345678 => +243812345678
 * +243812345678 => +243812345678
 * 812345678    => +243812345678
 */
function normalizeRdcPhoneNumber(value: unknown): string | undefined {
  if (value === undefined || value === null) {
    return undefined
  }

  let phone = String(value).trim()

  if (!phone) {
    return undefined
  }

  // Supprimer les espaces, tirets, parenthèses et points.
  phone = phone.replace(/[\s().-]/g, '')

  // Supprimer le préfixe 00 international.
  if (phone.startsWith('00')) {
    phone = '+' + phone.slice(2)
  }

  // Ajouter le préfixe RDC si nécessaire.
  if (phone.startsWith('0')) {
    phone = '+243' + phone.slice(1)
  } else if (phone.startsWith('243')) {
    phone = '+' + phone
  } else if (/^\d{9}$/.test(phone)) {
    phone = '+243' + phone
  }

  return phone
}

export default class DashboardController {
  /**
   * Affiche le formulaire le tableau de bord.
   */
  async create({ view, auth, request }: HttpContext) {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!
    // Charge la relation "profil" de l'utilisateur.
    await user.load('profil')

    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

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
    const currentMonthResult = await Agent.query()
      .where('created_at', '>=', startOfCurrentMonth.toSQL()!)
      .count('* as total')
    const agentsThisMonth = Number(currentMonthResult[0].$extras.total)

    // ==========================================
    // NOMBRE D'AGENTS CRÉÉS LE MOIS PRÉCÉDENT
    // ==========================================
    const previousMonthResult = await Agent.query()
      .where('created_at', '>=', startOfPreviousMonth.toSQL()!)
      .where('created_at', '<', startOfCurrentMonth.toSQL()!)
      .count('* as total')
    const agentsLastMonth = Number(previousMonthResult[0].$extras.total)

    // ==========================================
    // CALCUL DU POURCENTAGE
    // ==========================================

    let agentsPercentage = 0

    if (agentsLastMonth > 0) {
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
    const livingParentsCount = await Parent.query()
      .where('status_parent', 'Vivant')
      .count('* as total')
    const livingParents = Number(livingParentsCount[0].$extras.total)

    // Nombre de parents décédés
    const deceasedParentsCount = await Parent.query()
      .where('status_parent', 'Décédé')
      .count('* as total')
    const deceasedParents = Number(deceasedParentsCount[0].$extras.total)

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
    const provincesPercentage = Math.min(
      Math.round((totalProvinces / totalProvincesRDC) * 100),
      100
    )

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
    const ongoingDisciplinaryFilesCount = await DisciplinaryFile.query()
      .whereNull('closing_date')
      .count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const ongoingDisciplinaryFiles = Number(ongoingDisciplinaryFilesCount[0].$extras.total)

    // Total Dossiers résolus
    const resolvedDisciplinaryFilesCount = await DisciplinaryFile.query()
      .whereNotNull('closing_date')
      .count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const resolvedDisciplinaryFiles = Number(resolvedDisciplinaryFilesCount[0].$extras.total)

    // Total des structures
    const structuresCount = await Structure.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalStructures = Number(structuresCount[0].$extras.total)

    // Le nombre de Directions
    const directionsCount = await Structure.query()
      .where('type_structure', 'Direction')
      .count('* as total')
    const totalDirections = Number(directionsCount[0].$extras.total)

    // Le nombre de Services
    const servicesCount = await Structure.query()
      .where('type_structure', 'Service')
      .count('* as total')
    const totalServices = Number(servicesCount[0].$extras.total)

    // Total des utilisateurs
    const usersCount = await User.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalUsers = Number(usersCount[0].$extras.total)

    // Utilisateurs vérifiés
    const verifiedUsersCount = await User.query().where('is_verified', true).count('* as total')
    const verifiedUsers = Number(verifiedUsersCount[0].$extras.total)

    // Nombre d'administrateurs
    const adminsCount = await User.query()
      .whereHas('role', (query) => query.where('name', 'Administrateur'))
      .count('* as total')
    const totalAdmins = Number(adminsCount[0].$extras.total)

    // Total des formations continues
    const trainingsCount = await TrainingContinuou.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalTrainings = Number(trainingsCount[0].$extras.total)

    // Formations créées cette année
    const startOfYear = DateTime.now().startOf('year')
    const trainingsThisYearCount = await TrainingContinuou.query()
      .where('created_at', '>=', startOfYear.toSQL()!)
      .count('* as total')
    const trainingsThisYear = Number(trainingsThisYearCount[0].$extras.total)

    // Total des langues parlées par les agents
    const totalLanguagesCount = await AgentLanguage.query().count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const totalLanguages = Number(totalLanguagesCount[0].$extras.total)

    // Langues locales parlées
    const localLanguagesCount = await AgentLanguage.query()
      .whereHas('language', (languageQuery) => {
        languageQuery.where('type_language', 'Locale')
      })
      .count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const localLanguages = Number(localLanguagesCount[0].$extras.total)

    // Langues nationales parlées
    const nationalLanguagesCount = await AgentLanguage.query()
      .whereHas('language', (languageQuery) => {
        languageQuery.where('type_language', 'Nationale')
      })
      .count('* as total')
    // Récupérer uniquement la valeur numérique
    // Transforme le résultat PostgreSQL en nombre JavaScript
    const nationalLanguages = Number(nationalLanguagesCount[0].$extras.total)

    // Langues internationales parlées
    const foreignLanguagesCount = await AgentLanguage.query()
      .whereHas('language', (languageQuery) => {
        languageQuery.where('type_language', 'Internationale')
      })
      .count('* as total')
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
    // TOTAL DES LETTRES DE MISSION
    // ==========================================

    // Compte toutes les lettres de mission enregistrées.
    const lettersMissionCount = await LetterMission.query().count('* as total')
    // Convertit le résultat en nombre.
    const totalLetters = Number(lettersMissionCount[0].$extras.total)

    // ==========================================
    // STATISTIQUES DES ÉVALUATIONS
    // ==========================================

    // Compte toutes les évaluations enregistrées.
    // Nombre total d'évaluations
    const evaluationsCount = await Evaluation.query().count('* as total')
    // Convertit le résultat en nombre JavaScript.
    const totalEvaluations = Number(evaluationsCount[0].$extras.total)

    // Nombre total de critères attendus
    const criteriaCount = await CriteriaEvaluation.query().count('* as total')
    const totalCriteria = Number(criteriaCount[0].$extras.total)

    // Récupérer les notes regroupées par évaluation
    const scoresByEvaluation = await EvaluationScore.query()
      .select('evaluation_id')
      .count('* as total')
      .groupBy('evaluation_id')

    // Calculer le nombre d'évaluations complétées
    // Une évaluation est complétée si elle possède
    // une note pour chaque critère attendu.

    let completedEvaluations = 0

    if (totalCriteria > 0) {
      completedEvaluations = scoresByEvaluation.filter((item) => {
        return Number(item.$extras.total) >= totalCriteria
      }).length
    }

    // Calculer le nombre d'évaluations en cours
    const ongoingEvaluations = Math.max(totalEvaluations - completedEvaluations, 0)

    // Calculer le pourcentage de complétion
    const evaluationsPercentage =
      totalEvaluations > 0 ? Math.round((completedEvaluations / totalEvaluations) * 100) : 0

    // ==========================================
    // STATISTIQUES HOMMES / FEMMES
    // ==========================================

    // Nombre total d'hommes
    const menCountResult = await Agent.query().where('gender', 'Masculin').count('* as total')
    const totalMen = Number(menCountResult[0].$extras.total)

    // Nombre total de femmes
    const womenCountResult = await Agent.query().where('gender', 'Féminin').count('* as total')
    const totalWomen = Number(womenCountResult[0].$extras.total)

    // Nombre d'agents dont le genre n'est pas renseigné
    const unknownGenderCountResult = await Agent.query()
      .whereNotIn('gender', ['Masculin', 'Féminin'])
      .count('* as total')
    const totalUnknownGender = Number(unknownGenderCountResult[0].$extras.total)

    // Nombre total d'agents comptabilisés dans le graphique
    const totalGenderAgents = totalMen + totalWomen + totalUnknownGender

    // ==========================================
    // AGENTS PAR STRCTURE
    // ==========================================

    // Récupérer les 5 structures qui comptent le plus d'agents distincts
    const structures = await db
      .from('structures')
      .leftJoin(
        'situation_administratives',
        'structures.id',
        'situation_administratives.structure_id'
      )
      .select('structures.id', 'structures.name_structure')
      .countDistinct('situation_administratives.agent_id as total_agents')
      .groupBy('structures.id', 'structures.name_structure')
      .orderBy('total_agents', 'desc')
      .limit(5)

    // Préparer les données pour le graphique
    const structuresChart = structures.map((structure) => ({
      name: structure.name_structure,
      total: Number(structure.total_agents),
    }))

    // ==========================================
    // REPARTITION GEOGRAPHIQUE / EFFECTIFS PAR PROVINCE RDC
    // ==========================================

    // Récupérer le nombre d'agents par province
    const provinces = await db
      .from('provinces')
      .leftJoin('territories', 'provinces.id', 'territories.province_id')
      .leftJoin('sectors', 'territories.id', 'sectors.territory_id')
      .leftJoin('agents', 'sectors.id', 'agents.sector_id')
      .select('provinces.id', 'provinces.name_province')
      .countDistinct('agents.id as total_agents')
      .groupBy('provinces.id', 'provinces.name_province')
      .orderBy('total_agents', 'desc')
      .limit(10)

    // Préparer les données pour ApexCharts
    const provincesChart = provinces.map((province) => ({
      name: province.name_province,
      total: Number(province.total_agents),
    }))

    // ==========================================
    // PROGRESSIONS DES EVALUATIONS
    // ==========================================

    // Année actuelle
    const currentYear = new Date().getFullYear()

    // Récupérer le nombre d'évaluations par mois pour l'année actuelle
    const monthlyEvaluations = await db
      .from('evaluations')
      .select(db.raw('EXTRACT(MONTH FROM evaluation_date)::integer AS month'))
      .count('* as total')
      .whereRaw('EXTRACT(YEAR FROM evaluation_date) = ?', [currentYear])
      .groupByRaw('EXTRACT(MONTH FROM evaluation_date)')
      .orderBy('month', 'asc')

    // Préparer les 12 mois, y compris ceux sans évaluation
    const evaluationMonths = [
      'Janvier',
      'Février',
      'Mars',
      'Avril',
      'Mai',
      'Juin',
      'Juillet',
      'Août',
      'Septembre',
      'Octobre',
      'Novembre',
      'Décembre',
    ]

    // Transformer les résultats SQL en données pour ApexCharts
    const evaluationData = Array.from({ length: 12 }, (_, index) => {
      const monthNumber = index + 1

      const result = monthlyEvaluations.find((item) => Number(item.month) === monthNumber)

      return {
        month: evaluationMonths[index],
        total: result ? Number(result.total) : 0,
      }
    })

    // Nombre total d'évaluations de l'année actuelle
    const totalYearEvaluations = evaluationData.reduce((sum, item) => sum + item.total, 0)

    // ==========================================
    // REPARTITION DES AGENTS PAR GRADE
    // ==========================================

    // Récupérer le nombre d'agents par grade
    const grades = await db
      .from('grades')
      .leftJoin('situation_administratives', 'grades.id', 'situation_administratives.grade_id')
      .select('grades.id', 'grades.name_grade')
      .countDistinct('situation_administratives.agent_id as total_agents')
      .groupBy('grades.id', 'grades.name_grade')
      .orderBy('total_agents', 'desc')

    const gradesChart = grades.map((grade) => ({
      name: grade.name_grade,
      total: Number(grade.total_agents),
    }))

    // Nombre total de grades enregistrés
    const totalGrades = grades.length

    // Nombre total d'agents ayant un grade
    const totalAgentsByGrade = gradesChart.reduce((sum, grade) => sum + grade.total, 0)

    // ==========================================
    // REPARTITION DES AGENTS PAR DOMAINE D'EXPERTISE
    // ==========================================

    // Récupérer le nombre d'agents par domaine d'expertise
    const domains = await db
      .from('domain_expertises')
      .leftJoin('agent_expertises', 'domain_expertises.id', 'agent_expertises.domain_id')
      .select('domain_expertises.id', 'domain_expertises.name_domain')
      .countDistinct('agent_expertises.agent_id as total_agents')
      .groupBy('domain_expertises.id', 'domain_expertises.name_domain')
      .orderBy('total_agents', 'desc')

    const expertiseChart = domains.map((domain) => ({
      name: domain.name_domain,
      total: Number(domain.total_agents),
    }))

    // Nombre total de domaines enregistrés
    const totalDomains = domains.length

    // ==========================================
    // REPARTITION DES AGENTS PAR LANGUE
    // ==========================================

    // Récupérer le nombre d'agents par langue parlée
    const languages = await db
      .from('languages')
      .leftJoin('agent_languages', 'languages.id', 'agent_languages.language_id')
      .select('languages.id', 'languages.name_language', 'languages.type_language')
      .countDistinct('agent_languages.agent_id as total_agents')
      .groupBy('languages.id', 'languages.name_language', 'languages.type_language')
      .orderBy('total_agents', 'desc')

    const languagesChart = languages.map((language) => ({
      name: language.name_language,
      type: language.type_language,
      total: Number(language.total_agents),
    }))

    // Nombre total de langues enregistrées
    const totalAvailableLanguages = languages.length

    // Nombre total d'agents comptabilisés dans les langues
    const totalAgentsByLanguage = languagesChart.reduce((sum, language) => sum + language.total, 0)

    // ==========================================
    // REPARTITION DES MISSIONS ET VOYAGES PAR PAYS
    // ==========================================

    // Récupérer le nombre d'agents par pays de visite
    const countries = await db
      .from('countries')
      .leftJoin('agent_countries', 'countries.id', 'agent_countries.country_id')
      .select('countries.id', 'countries.name_country')
      .count('agent_countries.id as total_visits')
      .groupBy('countries.id', 'countries.name_country')
      .orderBy('total_visits', 'desc')

    // Préparer les données pour ApexCharts
    const travelChart = countries.map((country) => ({
      name: country.name_country,
      total: Number(country.total_visits),
    }))

    // Nombre total de pays enregistrés
    const totalCountries = countries.length

    // Nombre total de voyages enregistrés
    const totalVisits = travelChart.reduce((sum, country) => sum + country.total, 0)

    // ==========================================
    // EVOLUTION DES PARTICIPATIONS AUX FORMATIONS PAR ANNEEE
    // ==========================================

    // Récupérer le nombre d'agents par formation suivie par année
    const trainingYears = await db
      .from('agent_trainings')
      .select('year_training')
      .count('* as total')
      .groupBy('year_training')
      .orderBy('year_training', 'asc')

    const trainingChart = trainingYears.map((training) => ({
      year: Number(training.year_training),
      total: Number(training.total),
    }))

    // Nombre total de participations
    const totalTrainingParticipations = trainingChart.reduce(
      (sum, training) => sum + training.total,
      0
    )

    // Récupérer les 6 dernières activités
    const activities = await ActivityLog.query().orderBy('createdAt', 'desc').limit(6)

    // ==========================================
    // LES ARLETES
    // ==========================================

    // ==========================================
    // ALERTE 1 : AGENTS SANS PHOTO
    // ==========================================

    // Rechercher dans la table agents tous les agents dont la colonne photo est vide (NULL)
    const agentsWithoutPhoto = await Agent.query()
      // Sélectionner uniquement les agents qui n'ont aucune photo enregistrée
      .whereNull('photo')
      // Compter le nombre d'agents trouvés et donner au résultat le nom total
      .count('* as total')

    // Récupérer le résultat du comptage et le convertir en nombre
    const totalAgentsWithoutPhoto = Number(agentsWithoutPhoto[0].$extras.total)

    // =====================================================
    // RECHERCHE DE LA PÉRIODE ACTUELLE
    // =====================================================

    // Récupère la date actuelle au format AAAA-MM-JJ.
    const today = DateTime.now().toSQLDate()!

    // Recherche les périodes qui ont déjà commencé
    // et dont la date de fin n'est pas encore dépassée.
    const currentPeriods = await Period.query()
      // La date de début doit être aujourd'hui ou antérieure.
      .where('start_date', '<=', today)

      // La date de fin doit être aujourd'hui ou ultérieure,
      // ou ne pas encore être définie.
      .where((query) => {
        query.where('end_date', '>=', today).orWhereNull('end_date')
      })

      // Classe les périodes de la plus récente à la plus ancienne.
      .orderBy('start_date', 'desc')

      // Exécute la requête.
      .exec()

    // Sélectionne la période ayant commencé le plus récemment.
    // Si aucune période n'est trouvée, retourne null.
    const currentPeriod = currentPeriods[0] ?? null

    // =====================================================
    // ALERTE 2 : AGENTS SANS ÉVALUATION
    // =====================================================

    // Initialise le nombre d'agents sans évaluation à zéro.
    let totalAgentsWithoutEvaluation = 0

    // Vérifie si une période actuelle existe.
    if (currentPeriod) {
      // Recherche les agents qui n'ont aucune lettre de mission
      // évaluée pendant la période actuelle.
      const agentsWithoutEvaluation = await Agent.query()

        // Exclut les agents ayant au moins une lettre de mission
        // avec une évaluation pendant la période actuelle.
        .whereDoesntHave('lettersMissions', (letterQuery) => {
          // Limite la recherche aux lettres de la période actuelle.
          letterQuery
            .where('period_id', currentPeriod.id)
            // Vérifie que la lettre possède au moins une évaluation.
            .whereHas('evaluations', () => {})
        })

        // Compte le nombre d'agents correspondants.
        .count('* as total')

      // Convertit le résultat en nombre.
      totalAgentsWithoutEvaluation = Number(agentsWithoutEvaluation[0].$extras.total)
    }

    // ==========================================
    // ALERTE 3 : PÉRIODES PROCHES DE LEUR ÉCHÉANCE
    // ==========================================

    // Récupérer la date actuelle et régler l'heure à minuit (00h00)
    const todayDate = DateTime.now().startOf('day')

    // Calculer la date qui correspond à aujourd'hui + 30 jours
    const nextThirtyDays = todayDate.plus({
      // Ajouter 30 jours à la date actuelle
      days: 30,
    })

    // Rechercher dans la table periods les périodes qui possèdent une date de fin
    const periodsEndingSoon = await Period.query()
      // Exclure les périodes dont la date de fin est NULL
      .whereNotNull('end_date')
      // Sélectionner les périodes dont la date de fin se trouve entre aujourd'hui et les 30 prochains jours
      .whereBetween('end_date', [
        // Définir la date actuelle comme limite inférieure de la recherche
        todayDate.toSQLDate()!,
        // Définir la date dans 30 jours comme limite supérieure de la recherche
        nextThirtyDays.toSQLDate()!,
      ])

    // Compter le nombre de périodes trouvées en récupérant la longueur du tableau
    const totalPeriodsEndingSoon = periodsEndingSoon.length

    // ==========================================
    // ALERTE 4 : LETTRES DE MISSION SANS ÉVALUATION
    // ==========================================

    // Rechercher les lettres de mission dans la base de données
    const lettersWithoutEvaluation = await LetterMission.query()
      // Sélectionner uniquement les lettres de mission qui ne possèdent aucune évaluation
      .whereDoesntHave('evaluations', () => {})
      // Compter le nombre de lettres de mission trouvées et nommer le résultat total
      .count('* as total')

    // Récupérer le résultat du comptage et le convertir en nombre
    const totalLettersWithoutEvaluation = Number(
      // Accéder au premier résultat, récupérer le comptage et le convertir en nombre
      lettersWithoutEvaluation[0].$extras.total
    )

    // ==========================================
    // ALERTE 5 : DOSSIERS DISCIPLINAIRES OUVERTS
    // ==========================================

    // Rechercher les dossiers disciplinaires dans la base de données
    const openDisciplinaryFiles = await DisciplinaryFile.query()
      // Sélectionner uniquement les dossiers dont la date de clôture est NULL
      .whereNull('closing_date')
      // Compter le nombre de dossiers trouvés et donner au résultat le nom total
      .count('* as total')

    // Récupérer le résultat du comptage et le convertir en nombre
    const totalOpenDisciplinaryFiles = Number(openDisciplinaryFiles[0].$extras.total)

    // ==========================================
    // ALERTE 6 : AGENTS SANS SUPÉRIEUR
    // ==========================================

    // Rechercher les agents dans la base de données
    const agentsWithoutSupervisor = await Agent.query()
      // Sélectionner uniquement les agents dont le supérieur hiérarchique n'est pas renseigné (NULL)
      .whereNull('supervisor_id')
      // Compter le nombre d'agents trouvés et donner au résultat le nom total
      .count('* as total')

    // Récupérer le résultat du comptage et le convertir en nombre
    const totalAgentsWithoutSupervisor = Number(agentsWithoutSupervisor[0].$extras.total)

    // ==========================================
    // ALERTE 7 : AGENTS SANS NUMÉRO DE TÉLÉPHONE
    // ==========================================

    // Rechercher les agents dans la base de données
    const agentsWithoutPhone = await Agent.query()
      // Sélectionner uniquement les agents dont le numéro de téléphone est une chaîne vide
      .where('phone_number', '')
      // Compter le nombre d'agents trouvés et donner au résultat le nom total
      .count('* as total')

    // Récupérer le résultat du comptage et le convertir en nombre
    const totalAgentsWithoutPhone = Number(agentsWithoutPhone[0].$extras.total)

    // ==========================================
    // TOTAL DES CATÉGORIES D'ALERTES ACTIVES
    // ==========================================

    // On crée une constante qui va contenir le nombre total de catégories d'alertes actives.
    const totalAlerts =
      // On compte le nombre de catégories restantes après le filtrage.
      [
        totalAgentsWithoutPhoto, // Nombre d'agents qui n'ont pas de photo.
        totalAgentsWithoutEvaluation, // Nombre d'agents qui n'ont pas encore été évalués.
        totalPeriodsEndingSoon, // Nombre de périodes qui arrivent bientôt à leur date de fin.
        totalLettersWithoutEvaluation, // Nombre de lettres de mission sans évaluation.
        totalOpenDisciplinaryFiles, // Nombre de dossiers disciplinaires encore ouverts.
        totalAgentsWithoutSupervisor, // Nombre d'agents qui n'ont pas de supérieur hiérarchique.
        totalAgentsWithoutPhone, // Nombre d'agents qui n'ont pas de numéro de téléphone.
      ]
        // On filtre le tableau pour conserver uniquement les catégories dont le nombre est supérieur à 0.
        .filter((total) => total > 0).length

    // =====================================================
    // DERNIERS AGENTS ENREGISTRÉS
    // =====================================================

    // Récupère le texte saisi dans le champ de recherche.
    const search = request.input('search', '').trim()

    // Récupère l'identifiant de la structure sélectionnée.
    const structureId = request.input('structureId', 'all')

    // Récupère le numéro de la page demandée.
    const page = Math.max(1, Number(request.input('page', 1)) || 1)
    // Définit le nombre d'agents à afficher par page selon les préférences.
    const limit = await user.getItemsPerPage()

    // Récupère toutes les structures pour alimenter le filtre.
    const topStructuresByAgents = await Structure.query().orderBy('name_structure', 'asc')

    // Prépare la requête des agents.
    const agentsQuery = Agent.query()
      // Charge le supérieur hiérarchique de chaque agent.
      .preload('supervisor')
      // Charge la nationalité de chaque agent.
      .preload('nationality')
      // Charge la situation administrative de chaque agent.
      .preload('situationsAdministratives', (situationQuery) => {
        situationQuery
          // Charge la structure administrative.
          .preload('structure')
          // Charge la fonction administrative.
          .preload('function')
          // Charge le grade administratif.
          .preload('grade')
          // Place en premier la situation ayant l'identifiant le plus élevé.
          .orderBy('id', 'desc')
      })

    // Applique la recherche si un texte a été saisi.
    if (search) {
      agentsQuery.where((query) => {
        query
          .whereILike('first_name', `%${search}%`)
          .orWhereILike('last_name', `%${search}%`)
          .orWhereILike('middle_name', `%${search}%`)
          .orWhereILike('phone_number', `%${search}%`)
      })
    }

    // Applique le filtre de structure si une structure est sélectionnée.
    if (structureId !== 'all') {
      agentsQuery.whereHas('situationsAdministratives', (situationQuery) => {
        situationQuery.where('structure_id', Number(structureId))
      })
    }

    // Trie les agents du plus récemment créé au plus ancien.
    agentsQuery.orderBy('createdAt', 'desc')

    // Récupère les agents avec une pagination de 5 lignes.
    const agents = await agentsQuery.paginate(page, limit)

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

      // Afficher le total des lettres de mission
      totalLetters,

      // Statistiques des évaluations

      // Afficher Nombre total d'évaluations
      totalEvaluations,
      // Afficher Nombre d'évaluations possédant toutes les notes attendues
      completedEvaluations,
      // Afficher Nombre d'évaluations qui ne sont pas encore complétées
      ongoingEvaluations,
      // Afficher Pourcentage d'évaluations complétées
      evaluationsPercentage,

      // Statistiques du genre

      // Afficher nombre d'agents dont le genre est Homme.
      totalMen,
      // Afficher nombre d'agents dont le genre est Femme.
      totalWomen,
      // Afficher nombre d'agents dont la valeur de gender est différente de Homme et de Femme.
      totalUnknownGender,
      // Afficher total des agents comptabilisés dans le graphique.
      totalGenderAgents,

      // Afficher Agents par Structure
      structuresChart,

      // Afficher agents par province
      provincesChart,

      evaluationData,
      totalYearEvaluations,
      currentYear,

      gradesChart,
      totalGrades,
      totalAgentsByGrade,

      expertiseChart,
      totalDomains,

      languagesChart,
      totalAvailableLanguages,
      totalAgentsByLanguage,

      travelChart,
      totalCountries,
      totalVisits,

      trainingChart,
      totalTrainingParticipations,

      // Afficher la liste des activités
      activities,

      // ==========================================
      // ALERTES ET RAPPELS
      // ==========================================

      totalAlerts,
      // Agents sans photo
      totalAgentsWithoutPhoto,
      // Agents sans évaluation
      totalAgentsWithoutEvaluation,
      // Périodes proches de l'échéance
      totalPeriodsEndingSoon,
      // Lettres de mission sans évaluation
      totalLettersWithoutEvaluation,
      // Dossiers disciplinaires ouverts
      totalOpenDisciplinaryFiles,
      // Agents sans supérieur hiérarchique
      totalAgentsWithoutSupervisor,
      // Agents sans numéro de téléphone
      totalAgentsWithoutPhone,
      // Liste des périodes proches de l'échéance
      periodsEndingSoon,

      // Liste paginée des agents.
      agents,
      // Liste des structures pour le filtre.
      topStructuresByAgents,

      search,
      structureId,
    })
  }

  /**
   * Affiche la fiche détaillée d'un agent.
   * Toutes les informations et les relations de l'agent sont chargées.
   */
  async details({ view, auth, params }: HttpContext) {
    // Récupère l'utilisateur connecté.
    const user = auth.user!
    // Charge le profil de l'utilisateur connecté.
    await user.load('profil')

    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    // Recherche l'agent correspondant à l'identifiant reçu dans l'URL.
    const agent = await Agent.query()
      .where('id', params.id)

      // Informations personnelles.
      .preload('nationality')
      .preload('supervisor')

      // Informations géographiques : secteur, territoire et province.
      .preload('sector', (sectorQuery) => {
        sectorQuery.preload('territorie', (territoryQuery) => {
          territoryQuery.preload('province')
        })
      })

      // Informations familiales.
      .preload('parents')
      .preload('spouse')
      .preload('children')

      // Parcours académique et professionnel.
      .preload('studies')
      .preload('experiences')

      // Formations continues.
      .preload('trainings')

      // Langues parlées.
      .preload('languages')

      // Domaines d'expertise.
      .preload('expertises')

      // Pays visités.
      .preload('countries')

      // Situations administratives.
      .preload('situationsAdministratives', (situationQuery) => {
        situationQuery
          .preload('structure')
          .preload('function')
          .preload('grade')
          .orderBy('id', 'desc')
      })

      // Dossiers disciplinaires.
      .preload('disciplinaryFiles')

      // Lettres de mission, périodes et évaluations.
      .preload('lettersMissions', (letterQuery) => {
        letterQuery
          .preload('period')
          .preload('evaluations', (evaluationQuery) => {
            evaluationQuery.preload('scores', (scoreQuery) => {
              scoreQuery.preload('criterion')
            })
          })
          .orderBy('id', 'desc')
      })

      // Utilisateur ayant créé la fiche de l'agent.
      .preload('creator', (creatorQuery) => {
        creatorQuery.preload('profil')
      })

      // Utilisateur ayant effectué la dernière modification.
      .preload('updater', (updaterQuery) => {
        updaterQuery.preload('profil')
      })

      // Récupère l'agent ou déclenche une erreur 404 s'il n'existe pas.
      .firstOrFail()

    // Affiche la vue détaillée de l'agent.
    return view.render('pages/fiche_details/fiche_details_agents', {
      user,
      agent,
    })
  }

  // =====================================================
  // AFFICHER LE FORMULAIRE DE MODIFICATION COMPLÈTE
  // D'UN AGENT
  // =====================================================
  async editDetails({ view, auth, params }: HttpContext) {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!
    // Charge la relation "profil" de l'utilisateur.
    await user.load('profil')

    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    // =====================================================
    // 1. RÉCUPÉRER L'AGENT ET SES INFORMATIONS
    // =====================================================
    const agent = await Agent.query()
      .where('id', params.id)

      .preload('nationality')
      .preload('supervisor')

      .preload('sector', (sectorQuery) => {
        sectorQuery.preload('territorie', (territoryQuery) => {
          territoryQuery.preload('province')
        })
      })

      // Informations familiales
      .preload('parents')
      .preload('spouse')
      .preload('children')

      // Parcours académique et professionnel
      .preload('studies')
      .preload('experiences')

      // Formations et compétences
      .preload('trainings')
      .preload('languages')
      .preload('expertises')

      // Voyages à l'étranger
      .preload('countries')

      // Situation administrative
      .preload('situationsAdministratives', (query) => {
        query.preload('structure').preload('function').preload('grade').orderBy('id', 'desc')
      })

      // Dossiers disciplinaires
      .preload('disciplinaryFiles')

      // Lettres de mission et évaluations
      .preload('lettersMissions', (query) => {
        query
          .preload('period')
          .preload('evaluations', (evaluationQuery) => {
            evaluationQuery.preload('scores', (scoreQuery) => {
              scoreQuery.preload('criterion')
            })
          })
          .orderBy('id', 'desc')
      })

      .firstOrFail()

    // =====================================================
    // 2. RÉCUPÉRER LES DONNÉES DES LISTES DÉROULANTES
    // =====================================================
    const allAgents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

    const nationalities = await Nationalitie.query().orderBy('nameNationality', 'asc')

    const supervisors = await HierarchicalSupervisor.query().orderBy('fullName', 'asc')

    const sectors = await Sector.query()
      .preload('territorie', (query) => {
        query.preload('province')
      })
      .orderBy('nameSector', 'asc')

    const parents = await Parent.query().where('agentId', agent.id)

    const children = await Child.query().where('agentId', agent.id)

    const spouses = await Spouse.query().where('agentId', agent.id)
    const spouse = (spouses && spouses.length > 0 ? spouses[0] : null) || agent.spouse || null

    const studies = await Study.query().where('agentId', agent.id).orderBy('yearStudy', 'desc')

    const experiences = await ProfessionalExperience.query()
      .where('agentId', agent.id)
      .orderBy('startDate', 'desc')

    // Catalogues des compétences
    const languagesList = await Language.query().orderBy('nameLanguage', 'asc')

    const domains = await DomainExpertise.query().orderBy('nameDomain', 'asc')

    const trainingsList = await TrainingContinuou.query().orderBy('title', 'asc')

    const countriesList = await Countrie.query().orderBy('nameCountry', 'asc')

    // Catalogues administratifs
    const structures = await Structure.query().orderBy('nameStructure', 'asc')

    const functionsList = await Function.query().orderBy('nameFunction', 'asc')

    const grades = await Grade.query().orderBy('nameGrade', 'asc')

    // =====================================================
    // 3. AFFICHER LA PAGE DE MODIFICATION
    // =====================================================
    return view.render('pages/fiche_details/edit_details_agents', {
      user,
      agent,
      allAgents,
      agents: allAgents,

      // Données familiales
      parents,
      children,
      spouses,
      spouse,
      activeSpouse: spouse,

      // Parcours
      studies,
      experiences,

      // Listes de référence
      nationalities,
      supervisors,
      sectors,

      // Compétences
      languagesList,
      domains,
      trainingsList,
      countriesList,

      // Situation administrative
      structures,
      functionsList,
      grades,
    })
  }

  // =====================================================
  // ENREGISTRER LES MODIFICATIONS COMPLÈTES D'UN AGENT
  // =====================================================
  async updateDetails({ request, response, auth, params, session }: HttpContext) {
    // 1. RÉCUPÉRER L'UTILISATEUR CONNECTÉ
    const user = auth.user!

    // 2. VÉRIFIER L'IDENTIFIANT DE L'AGENT
    const agentId = Number(params.id)

    if (!Number.isSafeInteger(agentId) || agentId <= 0) {
      session.flash('error', 'Identifiant de l’agent invalide.')
      return response.redirect().back()
    }

    // 3. VÉRIFIER L'EXISTENCE DE L'AGENT
    const agentExists = await Agent.find(agentId)

    if (!agentExists) {
      session.flash('error', 'Cet agent est introuvable.')
      return response.redirect().back()
    }

    // Récupération des données brutes du formulaire
    const rawData = request.all()

    // Normaliser les données générales.
    const normalizedData = normalizeAgentDetails(rawData)

    // Normaliser le téléphone de l'agent.
    normalizedData.phoneNumber = normalizeRdcPhoneNumber(normalizedData.phoneNumber)

    // Normaliser le téléphone du conjoint.
    if (normalizedData.spouse) {
      normalizedData.spouse.phoneNumber = normalizeRdcPhoneNumber(normalizedData.spouse.phoneNumber)
    }

    // Validation et récupération des données du formulaire
    // Validation des données préparées
    const data = await request.validateUsing(updateAgentDetailsValidator, {
      data: normalizedData,
    })

    // =====================================================
    // VALIDATION CONDITIONNELLE DES INFORMATIONS ASSOCIÉES
    // =====================================================

    // 1. VALIDATION DES PARENTS
    if (Array.isArray(data.parents)) {
      for (const parentData of data.parents) {
        // Ignorer les parents marqués pour suppression
        if (parentData._delete === '1') {
          continue
        }

        const isEmpty =
          !hasValue(parentData.fullNameParent) &&
          !hasValue(parentData.typeParent) &&
          !hasValue(parentData.statusParent)

        // Ignorer une ligne complètement vide
        if (isEmpty) {
          continue
        }

        // Les trois informations sont obligatoires
        if (
          !hasValue(parentData.fullNameParent) ||
          !hasValue(parentData.typeParent) ||
          !hasValue(parentData.statusParent)
        ) {
          session.flash(
            'error',
            'Pour chaque parent, veuillez renseigner le nom complet, le type et le statut.'
          )
          return response.redirect().back()
        }
      }
    }

    // 2. VALIDATION DU CONJOINT
    const spouseData = data.spouse

    if (spouseData && spouseData._delete !== '1') {
      const hasSpouseData = hasValue(spouseData.fullNameSpouse) || hasValue(spouseData.phoneNumber)

      // Si une information est renseignée, le nom est obligatoire
      if (hasSpouseData && !hasValue(spouseData.fullNameSpouse)) {
        session.flash('error', 'Veuillez renseigner le nom complet du conjoint.')
        return response.redirect().back()
      }
    }

    // 3. VALIDATION DES ENFANTS
    if (Array.isArray(data.children)) {
      for (const childData of data.children) {
        // Ignorer les enfants marqués pour suppression
        if (childData._delete === '1') {
          continue
        }

        const isEmpty =
          !hasValue(childData.fullNameChild) &&
          !hasValue(childData.dateBirthChild) &&
          !hasValue(childData.statusChild) &&
          !hasValue(childData.observationChild)

        // Ignorer une ligne complètement vide
        if (isEmpty) {
          continue
        }

        // Les informations principales sont obligatoires
        if (
          !hasValue(childData.fullNameChild) ||
          !hasValue(childData.dateBirthChild) ||
          !hasValue(childData.statusChild)
        ) {
          session.flash(
            'error',
            'Pour chaque enfant, veuillez renseigner le nom complet, la date de naissance et le statut.'
          )
          return response.redirect().back()
        }
      }
    }

    // 4. VALIDATION DES ÉTUDES
    if (Array.isArray(data.studies)) {
      for (const studyData of data.studies) {
        // Ignorer les études marquées pour suppression
        if (studyData._delete === '1') {
          continue
        }

        const isEmpty =
          !hasValue(studyData.level) &&
          !hasValue(studyData.institutionName) &&
          !hasValue(studyData.locationStudy) &&
          !hasValue(studyData.fieldOfStudy) &&
          !hasValue(studyData.titleObtained) &&
          !hasValue(studyData.yearStudy)

        // Ignorer une ligne complètement vide
        if (isEmpty) {
          continue
        }

        // Les informations principales sont obligatoires
        if (
          !hasValue(studyData.level) ||
          !hasValue(studyData.institutionName) ||
          !hasValue(studyData.locationStudy) ||
          !hasValue(studyData.fieldOfStudy) ||
          !hasValue(studyData.titleObtained) ||
          !hasValue(studyData.yearStudy)
        ) {
          session.flash(
            'error',
            'Pour chaque étude, veuillez renseigner le niveau, l’établissement, le lieu, le domaine d’études, le titre obtenu et l’année.'
          )
          return response.redirect().back()
        }
      }
    }

    // 5. VALIDATION DES EXPÉRIENCES PROFESSIONNELLES
    if (Array.isArray(data.experiences)) {
      for (const experienceData of data.experiences) {
        // Ignorer les expériences marquées pour suppression
        if (experienceData._delete === '1') {
          continue
        }

        const isEmpty =
          !hasValue(experienceData.institutionPrevious) &&
          !hasValue(experienceData.positionHeld) &&
          !hasValue(experienceData.localizationPrevious) &&
          !hasValue(experienceData.startDate) &&
          !hasValue(experienceData.endDate) &&
          !hasValue(experienceData.reasonForLeaving)

        // Ignorer une ligne complètement vide
        if (isEmpty) {
          continue
        }

        // Les informations principales sont obligatoires
        if (
          !hasValue(experienceData.institutionPrevious) ||
          !hasValue(experienceData.positionHeld) ||
          !hasValue(experienceData.localizationPrevious) ||
          !hasValue(experienceData.startDate) ||
          !hasValue(experienceData.reasonForLeaving)
        ) {
          session.flash(
            'error',
            'Pour chaque expérience, veuillez renseigner l’institution, le poste occupé, la localisation, la date de début et le motif de départ.'
          )
          return response.redirect().back()
        }
      }
    }

    // =====================================================
    // FIN DE LA VALIDATION CONDITIONNELLE
    // =====================================================

    // Ouverture de la transaction après les validations
    const trx = await db.transaction()

    try {
      // =====================================================
      // 1. MODIFIER LES INFORMATIONS PERSONNELLES
      // =====================================================
      const agent = await Agent.query({ client: trx }).where('id', agentId).firstOrFail()

      // =====================================================
      // VÉRIFICATION DE L'UNICITÉ DES INFORMATIONS
      // =====================================================

      // 1. Vérifier si le numéro de téléphone appartient déjà à un autre agent.
      if (data.phoneNumber) {
        const existingPhone = await Agent.query({ client: trx })
          .where('phone_number', data.phoneNumber)
          .whereNot('id', agentId)
          .first()

        if (existingPhone) {
          await trx.rollback()
          session.flash('error', 'Ce numéro de téléphone est déjà utilisé par un autre agent.')

          return response.redirect().back()
        }
      }

      // 2. Vérifier si l'adresse e-mail appartient déjà à un autre agent.
      if (data.email) {
        const existingEmail = await Agent.query({ client: trx })
          .where('email', data.email)
          .whereNot('id', agentId)
          .first()

        if (existingEmail) {
          await trx.rollback()
          session.flash('error', 'Cette adresse e-mail est déjà utilisée par un autre agent.')

          return response.redirect().back()
        }
      }

      agent.merge({
        lastName: data.lastName,
        // La colonne est NOT NULL : conserver l'ancienne valeur si vide.
        middleName: hasValue(data.middleName) ? data.middleName : agent.middleName,
        firstName: data.firstName,

        placeOfBirth: data.placeOfBirth,
        dateOfBirth: data.dateOfBirth,

        gender: data.gender,
        maritalStatus: data.maritalStatus,

        phoneNumber: data.phoneNumber,
        email: data.email || null,
        address: data.address,

        nationalityId: Number(data.nationalityId),
        supervisorId: data.supervisorId ? Number(data.supervisorId) : null,

        sectorId: Number(data.sectorId),

        updatedBy: user.id,
      })

      await agent.useTransaction(trx).save()

      // =====================================================
      // 2. MODIFIER LES PARENTS
      // =====================================================
      const parents = data.parents

      if (Array.isArray(parents)) {
        for (const parentData of parents) {
          // A. SUPPRESSION EXPLICITE D'UN PARENT
          if (parentData._delete === '1') {
            if (parentData.id) {
              await Parent.query({ client: trx })
                .where('id', parentData.id)
                .where('agent_id', agent.id)
                .delete()
            }

            continue
          }

          // B. IGNORER LES LIGNES COMPLÈTEMENT VIDES
          if (
            !hasValue(parentData.fullNameParent) &&
            !hasValue(parentData.typeParent) &&
            !hasValue(parentData.statusParent)
          ) {
            continue
          }

          // C. MODIFICATION D'UN PARENT EXISTANT
          if (parentData.id) {
            const parent = await Parent.query({ client: trx })
              .where('id', parentData.id)
              .where('agent_id', agent.id)
              .firstOrFail()

            parent.merge({
              fullNameParent: parentData.fullNameParent,
              typeParent: parentData.typeParent,
              statusParent: parentData.statusParent,
              updatedBy: user.id,
            })

            await parent.useTransaction(trx).save()
          } else {
            // D. CRÉATION D'UN NOUVEAU PARENT
            await Parent.create(
              {
                agentId: agent.id,
                fullNameParent: parentData.fullNameParent,
                typeParent: parentData.typeParent,
                statusParent: parentData.statusParent,
                createdBy: user.id,
              },
              { client: trx }
            )
          }
        }
      }

      // =====================================================
      // 4. MODIFIER LE CONJOINT
      // =====================================================
      const spouseUpdateData = data.spouse

      if (spouseUpdateData && typeof spouseUpdateData === 'object') {
        // RÉCUPÉRER LE CONJOINT ACTUEL DE L'AGENT
        const existingSpouse = await Spouse.query({ client: trx })
          .where('agent_id', agent.id)
          .first()

        // A. SUPPRESSION EXPLICITE DU CONJOINT
        if (spouseUpdateData._delete === '1') {
          if (existingSpouse) {
            await existingSpouse.delete()
          }
        } else {
          // B. VÉRIFIER SI LES INFORMATIONS SONT RENSEIGNÉES
          const hasSpouseData =
            hasValue(spouseUpdateData.fullNameSpouse) || hasValue(spouseUpdateData.phoneNumber)

          if (hasSpouseData) {
            // C. VÉRIFIER LE NOM COMPLET
            if (!hasValue(spouseUpdateData.fullNameSpouse)) {
              session.flash('error', 'Veuillez renseigner le nom complet du conjoint.')
              await trx.rollback()
              return response.redirect().back()
            }

            // D. DÉTERMINER LE NUMÉRO DE TÉLÉPHONE
            // Si un nouveau numéro est renseigné, utiliser celui-ci.
            // Sinon, conserver l'ancien numéro.
            const spousePhone = hasValue(spouseUpdateData.phoneNumber)
              ? spouseUpdateData.phoneNumber
              : existingSpouse?.phoneNumber

            // E. VÉRIFIER QUE LE NUMÉRO EST DISPONIBLE
            if (typeof spousePhone !== 'string' || !spousePhone.trim()) {
              session.flash(
                'error',
                'Le numéro de téléphone est obligatoire pour enregistrer un nouveau conjoint.'
              )

              await trx.rollback()
              return response.redirect().back()
            }

            const validatedSpousePhone = spousePhone.trim()

            // F. VÉRIFIER L'UNICITÉ DU NUMÉRO
            const existingSpousePhone = await Spouse.query({ client: trx })
              .where('phone_number', validatedSpousePhone)
              .whereNot('agent_id', agent.id)
              .first()

            if (existingSpousePhone) {
              session.flash(
                'error',
                'Ce numéro de téléphone est déjà utilisé par un autre conjoint.'
              )

              await trx.rollback()
              return response.redirect().back()
            }

            // G. MODIFICATION DU CONJOINT EXISTANT
            if (existingSpouse) {
              existingSpouse.merge({
                fullNameSpouse: spouseUpdateData.fullNameSpouse,
                phoneNumber: validatedSpousePhone,
                updatedBy: user.id,
              })

              await existingSpouse.useTransaction(trx).save()
            } else {
              // H. CRÉATION D'UN NOUVEAU CONJOINT
              await Spouse.create(
                {
                  agentId: agent.id,
                  fullNameSpouse: spouseUpdateData.fullNameSpouse,
                  phoneNumber: validatedSpousePhone,
                  createdBy: user.id,
                },
                { client: trx }
              )
            }
          }
        }
      }

      // =====================================================
      // 5. MODIFIER LES ENFANTS
      // =====================================================
      const children = data.children

      if (Array.isArray(children)) {
        for (const childData of children) {
          // A. SUPPRESSION EXPLICITE D'UN ENFANT
          if (childData._delete === '1') {
            if (childData.id) {
              await Child.query({ client: trx })
                .where('id', childData.id)
                .where('agent_id', agent.id)
                .delete()
            }

            continue
          }

          // B. IGNORER LES LIGNES COMPLÈTEMENT VIDES
          if (
            !hasValue(childData.fullNameChild) &&
            !hasValue(childData.dateBirthChild) &&
            !hasValue(childData.statusChild) &&
            !hasValue(childData.observationChild)
          ) {
            continue
          }

          // C. MODIFICATION D'UN ENFANT EXISTANT
          if (childData.id) {
            const child = await Child.query({ client: trx })
              .where('id', childData.id)
              .where('agent_id', agent.id)
              .firstOrFail()

            child.merge({
              fullNameChild: childData.fullNameChild,
              dateBirthChild: childData.dateBirthChild,
              statusChild: childData.statusChild,
              observationChild: childData.observationChild || null,
              updatedBy: user.id,
            })

            await child.useTransaction(trx).save()
          } else {
            // D. CRÉATION D'UN NOUVEL ENFANT
            await Child.create(
              {
                agentId: agent.id,
                fullNameChild: childData.fullNameChild,
                dateBirthChild: childData.dateBirthChild,
                statusChild: childData.statusChild,
                observationChild: childData.observationChild || null,
                createdBy: user.id,
              },
              { client: trx }
            )
          }
        }
      }

      // =====================================================
      // 6. MODIFIER LES ÉTUDES
      // =====================================================
      const studies = data.studies

      if (Array.isArray(studies)) {
        for (const studyData of studies) {
          // A. SUPPRESSION EXPLICITE D'UNE ÉTUDE
          if (studyData._delete === '1') {
            if (studyData.id) {
              await Study.query({ client: trx })
                .where('id', studyData.id)
                .where('agent_id', agent.id)
                .delete()
            }

            continue
          }

          // B. IGNORER LES LIGNES COMPLÈTEMENT VIDES
          const isEmpty =
            !hasValue(studyData.level) &&
            !hasValue(studyData.institutionName) &&
            !hasValue(studyData.locationStudy) &&
            !hasValue(studyData.fieldOfStudy) &&
            !hasValue(studyData.titleObtained) &&
            !hasValue(studyData.yearStudy)

          if (isEmpty) {
            continue
          }

          // C. VÉRIFIER LES INFORMATIONS OBLIGATOIRES
          if (
            !hasValue(studyData.level) ||
            !hasValue(studyData.institutionName) ||
            !hasValue(studyData.locationStudy) ||
            !hasValue(studyData.fieldOfStudy) ||
            !hasValue(studyData.titleObtained) ||
            !hasValue(studyData.yearStudy)
          ) {
            session.flash(
              'error',
              'Pour chaque étude, veuillez renseigner le niveau, l’établissement, le lieu, le domaine d’études, le titre obtenu et l’année.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          // D. PRÉPARER LES DONNÉES
          const payload = {
            level: studyData.level,
            institutionName: studyData.institutionName,
            locationStudy: studyData.locationStudy,
            fieldOfStudy: studyData.fieldOfStudy,
            titleObtained: studyData.titleObtained,
            yearStudy: Number(studyData.yearStudy),
            updatedBy: user.id,
          }

          // E. MODIFICATION D'UNE ÉTUDE EXISTANTE
          if (studyData.id) {
            const study = await Study.query({ client: trx })
              .where('id', studyData.id)
              .where('agent_id', agent.id)
              .firstOrFail()

            study.merge(payload)

            await study.useTransaction(trx).save()
          } else {
            // F. CRÉATION D'UNE NOUVELLE ÉTUDE
            await Study.create(
              {
                ...payload,
                agentId: agent.id,
                createdBy: user.id,
              },
              { client: trx }
            )
          }
        }
      }

      // =====================================================
      // 7. MODIFIER LES EXPÉRIENCES PROFESSIONNELLES
      // =====================================================
      const experiences = data.experiences

      if (Array.isArray(experiences)) {
        for (const experienceData of experiences) {
          // A. SUPPRESSION EXPLICITE D'UNE EXPÉRIENCE
          if (experienceData._delete === '1') {
            if (experienceData.id) {
              await ProfessionalExperience.query({ client: trx })
                .where('id', experienceData.id)
                .where('agent_id', agent.id)
                .delete()
            }

            continue
          }

          // B. IGNORER LES LIGNES COMPLÈTEMENT VIDES
          const isEmpty =
            !hasValue(experienceData.institutionPrevious) &&
            !hasValue(experienceData.positionHeld) &&
            !hasValue(experienceData.localizationPrevious) &&
            !hasValue(experienceData.startDate) &&
            !hasValue(experienceData.endDate) &&
            !hasValue(experienceData.reasonForLeaving)

          if (isEmpty) {
            continue
          }

          // C. RECHERCHER L'EXPÉRIENCE EXISTANTE
          let experience = null

          if (experienceData.id) {
            experience = await ProfessionalExperience.query({ client: trx })
              .where('id', experienceData.id)
              .where('agent_id', agent.id)
              .firstOrFail()
          }

          // D. VÉRIFIER LES CHAMPS OBLIGATOIRES
          if (
            !hasValue(experienceData.institutionPrevious) ||
            !hasValue(experienceData.positionHeld) ||
            !hasValue(experienceData.localizationPrevious) ||
            !hasValue(experienceData.startDate) ||
            !hasValue(experienceData.reasonForLeaving)
          ) {
            session.flash(
              'error',
              'Pour chaque expérience, veuillez renseigner l’institution, le poste occupé, la localisation, la date de début et le motif de départ.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          const reasonForLeaving = experienceData.reasonForLeaving

          if (typeof reasonForLeaving !== 'string' || !reasonForLeaving.trim()) {
            session.flash(
              'error',
              'Veuillez renseigner un motif de départ valide pour chaque expérience.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          const startDate = experienceData.startDate

          if (!startDate) {
            session.flash(
              'error',
              'Pour chaque expérience, veuillez renseigner une date de début valide.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          // E. GÉRER LA DATE DE FIN
          // La migration impose une date de fin NOT NULL.
          // Une expérience existante conserve son ancienne date si le champ est vide.
          // Une nouvelle expérience doit obligatoirement avoir une date de fin.

          // E. RÉCUPÉRER LA DATE DE FIN
          const endDate = hasValue(experienceData.endDate)
            ? experienceData.endDate
            : experience?.endDate

          if (!endDate) {
            session.flash(
              'error',
              'Veuillez renseigner la date de fin de chaque nouvelle expérience professionnelle.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          // F. CONVERTIR LES DATES EN TIMESTAMP POUR LA COMPARAISON
          const startDateTime =
            startDate instanceof Date
              ? DateTime.fromJSDate(startDate)
              : DateTime.fromISO(String(startDate))

          const endDateTime =
            endDate instanceof Date
              ? DateTime.fromJSDate(endDate)
              : DateTime.fromISO(String(endDate))

          // G. VÉRIFIER LA VALIDITÉ DES DATES
          if (!startDateTime.isValid || !endDateTime.isValid) {
            session.flash('error', 'Une des dates renseignées est invalide.')

            await trx.rollback()
            return response.redirect().back()
          }

          // H. VÉRIFIER LA COHÉRENCE DES DATES
          if (endDateTime.toMillis() < startDateTime.toMillis()) {
            session.flash(
              'error',
              'La date de fin doit être postérieure ou égale à la date de début.'
            )

            await trx.rollback()
            return response.redirect().back()
          }

          // G. PRÉPARER LES DONNÉES
          const payload = {
            institutionPrevious: experienceData.institutionPrevious,
            positionHeld: experienceData.positionHeld,
            localizationPrevious: experienceData.localizationPrevious,
            startDate,
            endDate: endDate,
            reasonForLeaving: reasonForLeaving.trim(),
            updatedBy: user.id,
          }

          // H. MODIFICATION D'UNE EXPÉRIENCE EXISTANTE
          if (experience) {
            experience.merge(payload)

            await experience.useTransaction(trx).save()
          } else {
            // I. CRÉATION D'UNE NOUVELLE EXPÉRIENCE
            await ProfessionalExperience.create(
              {
                ...payload,
                agentId: agent.id,
                createdBy: user.id,
              },
              { client: trx }
            )
          }
        }
      }

      // Validation de toutes les opérations
      await trx.commit()

      session.flash('success', 'La fiche de l’agent a été mise à jour avec succès.')

      return response.redirect().toRoute('fiche_detail.agent', { id: agentId })
    } catch (error) {
      if (!trx.isCompleted) {
        // Annuler toutes les modifications en cas d'erreur
        await trx.rollback()
      }

      console.error('Erreur modification fiche agent :', error)

      session.flash('error', 'Une erreur est survenue lors de la modification de la fiche.')

      return response.redirect().back()
    }
  }

  // =====================================================
  // SUPPRIMER UN AGENT ET TOUTES SES DONNÉES ASSOCIÉES
  // =====================================================
  async destroyDetails({ params, response, session }: HttpContext) {
    // 1. Récupérer et vérifier l'identifiant de l'agent.
    const agentId = Number(params.id)

    if (!Number.isSafeInteger(agentId) || agentId <= 0) {
      session.flash('error', 'Identifiant de l’agent invalide.')
      return response.redirect().back()
    }

    try {
      // 2. Démarrer une transaction.
      await db.transaction(async (trx) => {
        // =====================================================
        // A. RECHERCHER L'AGENT
        // =====================================================
        const agent = await Agent.query({ client: trx }).where('id', agentId).first()

        if (!agent) {
          throw new Error('AGENT_NOT_FOUND')
        }

        // =====================================================
        // B. SUPPRIMER LES ÉVALUATIONS ET LEURS NOTES
        // =====================================================

        // Récupérer les identifiants des lettres de mission.
        const letters = await LetterMission.query({ client: trx })
          .where('agent_id', agentId)
          .select('id')

        const letterIds = letters.map((letter) => letter.id)

        if (letterIds.length > 0) {
          // Récupérer les évaluations associées aux lettres.
          const evaluations = await Evaluation.query({ client: trx })
            .whereIn('letter_id', letterIds)
            .select('id')

          const evaluationIds = evaluations.map((evaluation) => evaluation.id)

          // Supprimer les évaluations.
          // Les evaluation_scores seront supprimées automatiquement
          // grâce à la contrainte ON DELETE CASCADE.
          if (evaluationIds.length > 0) {
            await Evaluation.query({ client: trx }).whereIn('id', evaluationIds).delete()
          }
        }

        // =====================================================
        // C. SUPPRIMER LES LETTRES DE MISSION
        // =====================================================
        await LetterMission.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // D. SUPPRIMER LES PARENTS
        // =====================================================
        await Parent.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // E. SUPPRIMER LES ENFANTS
        // =====================================================
        await Child.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // F. SUPPRIMER LE CONJOINT
        // =====================================================
        await Spouse.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // G. SUPPRIMER LES ÉTUDES
        // =====================================================
        await Study.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // H. SUPPRIMER LES EXPÉRIENCES PROFESSIONNELLES
        // =====================================================
        await ProfessionalExperience.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // I. SUPPRIMER LES DOSSIERS DISCIPLINAIRES
        // =====================================================
        await DisciplinaryFile.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // J. SUPPRIMER LES SITUATIONS ADMINISTRATIVES
        // =====================================================
        await SituationAdministrative.query({ client: trx }).where('agent_id', agentId).delete()

        // =====================================================
        // K. SUPPRIMER LES ASSOCIATIONS DES TABLES PIVOT
        // =====================================================

        // Formations continues.
        await trx.from('agent_trainings').where('agent_id', agentId).delete()

        // Langues.
        await trx.from('agent_languages').where('agent_id', agentId).delete()

        // Domaines d'expertise.
        await trx.from('agent_expertises').where('agent_id', agentId).delete()

        // Pays visités.
        await trx.from('agent_countries').where('agent_id', agentId).delete()

        // =====================================================
        // L. SUPPRIMER DÉFINITIVEMENT L'AGENT
        // =====================================================
        await agent.delete()
      })

      // =====================================================
      // M. CONFIRMER LA SUPPRESSION
      // =====================================================
      session.flash(
        'success',
        'L’agent et toutes ses données associées ont été supprimés avec succès.'
      )

      return response.redirect().back()
    } catch (error) {
      // =====================================================
      // N. GÉRER LES ERREURS
      // =====================================================
      if (error instanceof Error && error.message === 'AGENT_NOT_FOUND') {
        session.flash('error', 'Agent introuvable.')
        return response.redirect().back()
      }

      console.error('Erreur lors de la suppression de l’agent :', error)

      session.flash(
        'error',
        'Une erreur est survenue lors de la suppression de l’agent. Aucune modification n’a été conservée.'
      )

      return response.redirect().back()
    }
  }
}
