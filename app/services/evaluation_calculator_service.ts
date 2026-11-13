// Importe le modèle Evaluation pour accéder à la table des évaluations.
import Evaluation from '#models/evaluation'

// Importe le modèle EvaluationScore pour accéder aux notes attribuées aux critères.
import EvaluationScore from '#models/evaluation_score'

// Déclare une classe qui contient la logique de calcul des évaluations.
export default class EvaluationCalculatorService 
{
    /**
    * Cette méthode calcule la moyenne pondérée d'une évaluation.
    * Elle détermine également l'appréciation correspondante.
    * La moyenne finale est exprimée sur 100.
    */

    // Déclare une méthode asynchrone qui reçoit l'identifiant de l'évaluation.
    // Exemple : calculate(5) signifie calculer l'évaluation dont l'identifiant est 5.
    async calculate(evaluationId: number) 
    {
        // Recherche l'évaluation correspondant à l'identifiant fourni.
        // await attend la fin de la recherche dans la base de données.
        // findOrFail renvoie une erreur si l'évaluation n'existe pas.
        const evaluation = await Evaluation.findOrFail(evaluationId)

        // Recherche toutes les notes enregistrées pour cette évaluation.
        // where filtre les notes selon l'identifiant de l'évaluation.
        // preload('criterion') charge aussi le critère associé à chaque note.
        const scores = await EvaluationScore.query().where('evaluation_id', evaluationId).preload('criterion')

        // Vérifie si aucune note n'a encore été enregistrée.
        if (scores.length === 0) 
        {
            // Enregistre null dans la moyenne, car aucun calcul n'est possible.
            evaluation.averageScore = null

            // Enregistre null dans l'appréciation, car aucune note n'est disponible.
            evaluation.rating = null

            // Sauvegarde les modifications de l'évaluation dans la base de données.
            await evaluation.save()

            // Retourne un résultat indiquant que la moyenne et l'appréciation sont absentes.
            return {
                averageScore: null,
                rating: null,
            }
        }

        // Importe dynamiquement le modèle qui représente les critères d'évaluation.
        const { default: CriteriaEvaluation } = await import('#models/criteria_evaluation')

        // Récupère tous les critères configurés dans la base de données.
        const criteria = await CriteriaEvaluation.query()

        // Vérifie qu'au moins un critère d'évaluation existe.
        if (criteria.length === 0) 
        {
            // Arrête le calcul et signale que les critères ne sont pas configurés.
            throw new Error('Aucun critère d’évaluation n’est configuré.')
        }

        // Additionne les pondérations de tous les critères.
        // reduce parcourt les critères et additionne leurs pondérations.
        // Number convertit chaque pondération en nombre.
        const totalWeight = criteria.reduce((sum, criterion) => sum + Number(criterion.weighting),0)

        // Vérifie que la somme des pondérations est égale à 100 %.
        // La tolérance de 0,01 permet de tenir compte de petits écarts décimaux.
        if (Math.abs(totalWeight - 100) > 0.01) 
        {
            // Arrête le calcul si les pondérations ne totalisent pas 100 %.
            throw new Error(`La somme des pondérations doit être égale à 100 %. Total actuel : ${totalWeight} %.`)
        }

        // Vérifie que chaque critère configuré possède une note.
        // Attention : comparer uniquement les nombres ne garantit pas que
        // chaque critère possède exactement une note.
        if (scores.length !== criteria.length) 
        {
            // Efface la moyenne calculée précédemment si l'évaluation est incomplète.
            evaluation.averageScore = null

            // Efface également l'appréciation précédente.
            evaluation.rating = null

            // Sauvegarde l'état incomplet de l'évaluation.
            await evaluation.save()

            // Retourne null pour signaler que le calcul n'est pas encore possible.
            return {
                averageScore: null,
                rating: null,
            }
        }

        // Calcule la moyenne pondérée à partir de toutes les notes.
        // reduce parcourt chaque note et additionne les points pondérés obtenus.
        const average = scores.reduce((sum, score) => 
        {
            // Récupère la note maximale autorisée pour le critère.
            const maximumScore = Number(score.criterion.maximumScore)

            // Récupère la note réellement obtenue par l'agent.
            const value = Number(score.value)

            // Récupère le pourcentage de pondération du critère.
            const weighting = Number(score.criterion.weighting)

            // Vérifie que la note maximale est strictement positive.
            if (maximumScore <= 0) 
            {
                // Arrête le calcul si la note maximale est invalide.
                throw new Error(`La note maximale du critère "${score.criterion.labelCriterion}" doit être supérieure à zéro.`)
            }

            // Vérifie que la note obtenue est comprise entre zéro
            // et la note maximale autorisée.
            if (value < 0 || value > maximumScore) 
            {
                // Arrête le calcul si la note obtenue n'est pas valide.
                throw new Error(`La note du critère "${score.criterion.labelCriterion}" est invalide.`)
            }

            // Convertit la note en pourcentage, puis applique sa pondération.
            // Exemple : (8 / 10) * 100 * (20 / 100) = 16 points.
            // sum représente les points déjà accumulés pour les critères précédents.
            return sum + (value / maximumScore) * 100 * (weighting / 100)

        }, 0) // Initialise la somme à zéro avant de parcourir les notes.

        // Arrondit la moyenne à deux chiffres après la virgule.
        // Exemple : 85.456 devient 85.46.
        const averageScore = Math.round((average + Number.EPSILON) * 100) / 100

        // Déclare une variable qui contiendra l'appréciation finale.
        let rating: string

        // Si la moyenne est supérieure ou égale à 90, l'appréciation est EXCELLENT.
        if (averageScore >= 90) 
        {
            // Affecte l'appréciation EXCELLENT à la variable rating.
            rating = 'EXCELLENT'  
        }

        // Sinon, si la moyenne est supérieure ou égale à 80, l'appréciation est TRES_BIEN.
        else if (averageScore >= 80) 
        {
            // Affecte l'appréciation TRES_BIEN.
            rating = 'TRES_BIEN'  
        }

        // Sinon, si la moyenne est supérieure ou égale à 70, l'appréciation est BIEN.
        else if (averageScore >= 70) 
        {
            // Affecte l'appréciation BIEN.
            rating = 'BIEN'
        }
        
        // Sinon, si la moyenne est supérieure ou égale à 60, l'appréciation est ASSEZ_BIEN.
        else if (averageScore >= 60) 
        {
            // Affecte l'appréciation ASSEZ_BIEN.
            rating = 'ASSEZ_BIEN'
        } 

        // Si aucune condition précédente n'est remplie, la moyenne est inférieure à 60.
        else 
        {
            // Affecte l'appréciation INSUFFISANT.
            rating = 'INSUFFISANT'
        }

        // Enregistre la moyenne calculée dans l'objet Evaluation.
        evaluation.averageScore = averageScore.toFixed(2)

        // Enregistre l'appréciation calculée dans l'objet Evaluation.
        evaluation.rating = rating

        // Sauvegarde la moyenne et l'appréciation dans la base de données.
        await evaluation.save()

        // Retourne les deux résultats pour que le contrôleur puisse les utiliser.
        return {
            averageScore,
            rating,
        }
    }
}