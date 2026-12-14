import Agent from '#models/agent'
import Parent from '#models/parent'
import { parentValidator, updateParentValidator } from '#validators/parent'
import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'

export default class ParentController {
  async show({ view, auth, request }: HttpContext) {
    // Récupère l'utilisateur actuellement connecté.
    const user = auth.user!
    // Charge la relation "profil" de l'utilisateur.
    await user.load('profil')
    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    // Numéro de la page actuelle.
    const page = request.input('page', 1)
    // Nombre de parents par page.
    const limit = await user.getItemsPerPage()
    // Récupère le mot recherché.
    const search = request.input('search', '').trim()

    // Récupère tous les agents pour le formulaire d'ajout d'un parent.
    const agents = await Agent.query().orderBy('last_name', 'asc').orderBy('first_name', 'asc')

    // Requête avec chargement de la relation agent.
    // preload('agent') permet de récupérer l'agent
    // associé à chaque parent.
    const query = Parent.query().preload('agent').orderBy('id', 'asc')

    // Appliquer la recherche uniquement si un mot est saisi.
    if (search) {
      query.where((builder) => {
        builder
          .whereILike('full_name_parent', `%${search}%`)
          .orWhereILike('type_parent', `%${search}%`)
          .orWhereILike('status_parent', `%${search}%`)
      })
    }

    // Pagination selon les préférences de l'utilisateur connecté.
    const parents = await query.paginate(page, limit)

    // Affiche la vue "parent.edge" et lui transmet les données nécessaires.
    return view.render('pages/parent/parent', {
      // Envoie l'utilisateur connecté à la vue.
      user,
      // Envoie la liste paginée des parents à la vue.
      parents,
      // Envoie la liste des agents pour le modal d'ajout.
      agents,
    })
  }

  // Méthode qui traite le formulaire d'ajout d'un parent.
  async store({ request, response, session, auth }: HttpContext) {
    // Valide les informations envoyées par le formulaire.
    const payload = await request.validateUsing(parentValidator)

    // Vérifie si l'agent possède déjà ce type de parent.
    const parentExiste = await Parent.query()
      .where('agent_id', payload.agent_id)
      .where('type_parent', payload.type_parent)
      .first()

    // Si un parent du même type existe déjà.
    if (parentExiste) {
      session.flash('error', `Cet agent possède déjà un parent de type ${payload.type_parent}.`)
      return response.redirect().back()
    }

    // Enregistre le parent avec son agent et l'utilisateur créateur.
    await Parent.create({
      fullNameParent: payload.full_name_parent,
      typeParent: payload.type_parent,
      statusParent: payload.status_parent,
      agentId: payload.agent_id,
      createdBy: auth.user!.id,
      createdAt: DateTime.now(),
    })

    // Informe l'utilisateur de la réussite de l'enregistrement.
    session.flash('success', 'Le parent a été ajouté avec succès.')

    // Retourne vers la page de gestion des parents.
    return response.redirect().toRoute('show.parent')
  }

  // Méthode qui traite le formulaire de modification d'un parent.
  async update({ request, response, params, session, auth }: HttpContext) {
    // Recherche le parent correspondant à l'identifiant fourni dans l'URL.
    // Recherche le parent à modifier.
    const parent = await Parent.findOrFail(params.id)

    // Valide les nouvelles données du parent.
    const payload = await request.validateUsing(updateParentValidator)

    // Vérifie si un autre parent possède déjà le même agent et le même type.
    const parentExiste = await Parent.query()
      .where('agent_id', payload.agent_id)
      .where('type_parent', payload.type_parent)
      .whereNot('id', parent.id)
      .first()

    // Si un autre parent existe déjà.
    if (parentExiste) {
      session.flash('error', `Cet agent possède déjà un parent de type ${payload.type_parent}.`)
      return response.redirect().back()
    }

    // Met à jour le nom complet du parent.
    parent.fullNameParent = payload.full_name_parent

    // Met à jour le type du parent.
    parent.typeParent = payload.type_parent

    // Met à jour le statut du parent.
    parent.statusParent = payload.status_parent

    // Met à jour l'agent associé.
    parent.agentId = payload.agent_id

    // Enregistre l'utilisateur ayant effectué la dernière modification.
    parent.updatedBy = auth.user!.id

    // Enregistre la date exacte de la dernière modification.
    parent.updatedAt = DateTime.now()

    // Sauvegarde les modifications dans la base de données.
    await parent.save()

    // Informe l'utilisateur de la réussite de la modification.
    session.flash('success', 'Le parent a été modifié avec succès.')

    // Retourne vers la liste des parents.
    return response.redirect().toRoute('show.parent')
  }

  // Méthode qui traite la suppression d'un parent.
  async destroy({ params, response, session }: HttpContext) {
    try {
      // Recherche le parent correspondant à l'identifiant fourni dans l'URL.
      const parent = await Parent.findOrFail(params.id)

      // Supprime le parent de la base de données.
      await parent.delete()

      // Informe l'utilisateur de la réussite de la suppression.
      session.flash('success', 'Le parent a été supprimé avec succès.')

      // Retourne vers la liste des parents.
      return response.redirect().toRoute('show.parent')
    } catch {
      // Informe l'utilisateur qu'une erreur est survenue.
      session.flash('error', 'Impossible de supprimer le parent.')

      // Retourne vers la page précédente.
      return response.redirect().back()
    }
  }
}
