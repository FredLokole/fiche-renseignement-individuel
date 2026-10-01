import Agent from '#models/agent'
import DisciplinaryFile from '#models/disciplinary_file'
import { disciplinaryValidator, updateDisciplinaryValidator } from '#validators/disciplinary'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class DisciplinaryController 
{
    /**
     * Affiche la liste des dossiers disciplinaires avec pagination et recherche.
     */
    async show({ view, auth, request }: HttpContext) 
    {
        // Récupère l'utilisateur connecté et charge son profil
        const user = auth.user!
        await user.load('profil')

        // Paramètres de pagination et de recherche
        const page = request.input('page', 1)
        const limit = 5
        const search = request.input('search', '').trim()

        // Récupère la liste des agents pour les formulaires modaux
        const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

        // Requête principale des dossiers disciplinaires avec chargement de l'agent
        const query = DisciplinaryFile.query().preload('agent').orderBy('id', 'asc')

        // Filtrage de recherche
        if (search) 
        {
            query.where((builder) => {
                builder
                    .whereILike('charge_against', `%${search}%`)
                    .orWhereILike('upheld_charges', `%${search}%`)
                    .orWhereILike('penalty_imposed', `%${search}%`)
                    .orWhereILike('decision', `%${search}%`)
                    .orWhereHas('agent', (agentQuery) => {
                        agentQuery
                            .whereILike('last_name', `%${search}%`)
                            .orWhereILike('first_name', `%${search}%`)
                    })
            })
        }

        // Pagination
        const disciplinaryFiles = await query.paginate(page, limit)

        return view.render('pages/disciplinary/disciplinary', {
            user,
            disciplinaryFiles,
            agents,
        })
    }

    /**
     * Traite l'ajout d'un nouveau dossier disciplinaire.
     */
    async store({ request, response, session, auth }: HttpContext) 
    {
        // Valide les données
        const payload = await request.validateUsing(disciplinaryValidator)

        // Vérifie si un dossier identique existe déjà
        const existingDisciplinary = await DisciplinaryFile.query()
        .where('agent_id', payload.agent_id)
        .where('opening_date', payload.opening_date.toFormat('yyyy-MM-dd'))
        .where('charge_against', payload.charge_against)
        .first()

        // Si un doublon existe
        if (existingDisciplinary) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Un autre dossier disciplinaire identique existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        // Crée l'enregistrement dans la table disciplinary_files
        await DisciplinaryFile.create({
            openingDate: payload.opening_date,
            chargeAgainst: payload.charge_against,
            closingDate: payload.closing_date ?? null,
            upheldCharges: payload.upheld_charges ?? null,
            penaltyImposed: payload.penalty_imposed ?? null,
            decision: payload.decision ?? null,
            agentId: payload.agent_id,
            createdBy: auth.user!.id,
            createdAt: DateTime.now(),
        })

        session.flash('success', "Le dossier disciplinaire a été créé avec succès.")
        return response.redirect().toRoute('show.disciplinary')
    }

    /**
     * Traite la modification d'un dossier disciplinaire.
     */
    async update({ request, response, params, session, auth }: HttpContext) 
    {
        // Récupère le dossier à modifier
        const disciplinary = await DisciplinaryFile.findOrFail(params.id)
        // Valide les nouvelles données
        const payload = await request.validateUsing(updateDisciplinaryValidator)

        // Vérifie si un AUTRE dossier possède déjà
        // la même combinaison agent + date + grief
        const existingDisciplinary = await DisciplinaryFile.query()
        .where('agent_id', payload.agent_id)
        .where('opening_date', payload.opening_date.toFormat('yyyy-MM-dd'))
        .where('charge_against', payload.charge_against)
        .whereNot('id', disciplinary.id)
        .first()

        // Si un autre dossier identique existe
        if (existingDisciplinary) 
        {
            // Récupère l'agent concerné.
            const agent = await Agent.findOrFail(payload.agent_id)
            // Construit le nom complet de l'agent.
            const agentName = `${agent.lastName} ${agent.firstName}`
            // Message d'erreur.
            session.flash('error', `Un autre dossier disciplinaire identique existe déjà pour l'agent ${agentName}.`)
            return response.redirect().back()
        }

        disciplinary.openingDate = payload.opening_date
        disciplinary.chargeAgainst = payload.charge_against
        disciplinary.closingDate = payload.closing_date ?? null
        disciplinary.upheldCharges = payload.upheld_charges ?? null
        disciplinary.penaltyImposed = payload.penalty_imposed ?? null
        disciplinary.decision = payload.decision ?? null
        disciplinary.agentId = payload.agent_id
        disciplinary.updatedBy = auth.user!.id
        disciplinary.updatedAt = DateTime.now()

        // Sauvegarde.
        await disciplinary.save()

        session.flash('success', "Le dossier disciplinaire a été modifié avec succès.")
        return response.redirect().toRoute('show.disciplinary')
    }

    /**
     * Traite la suppression d'un dossier disciplinaire.
     */
    async destroy({ params, response, session }: HttpContext) 
    {
        try 
        {
            const disciplinary = await DisciplinaryFile.findOrFail(params.id)
            await disciplinary.delete()

            session.flash('success', "Le dossier disciplinaire a été supprimé avec succès.")
            return response.redirect().toRoute('show.disciplinary')
        } 
        catch 
        {
            session.flash('error', "Impossible de supprimer le dossier disciplinaire sélectionné.")
            return response.redirect().back()
        }
    }
}