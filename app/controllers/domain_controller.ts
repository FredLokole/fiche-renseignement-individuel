import DomainExpertise from '#models/domain_expertise'
import { domainValidator, updateDomainValidator } from '#validators/domain'
import type { HttpContext } from '@adonisjs/core/http'

export default class DomainController {
  async show({ view, auth, request }: HttpContext) {
    const user = auth.user!
    await user.load('profil')
    // Charge la relation "role" de l'utilisateur.
    await user.load('role')

    const page = request.input('page', 1)
    const search = request.input('search', '').trim()
    const query = DomainExpertise.query().orderBy('id', 'asc')

    if (search) {
      query.whereILike('name_domain', `%${search}%`)
    }

    // Récupère le nombre d'éléments par page selon les préférences de l'utilisateur.
    const limit = await user.getItemsPerPage()

    // Exécute la requête avec pagination.
    const domains = await query.paginate(page, limit)

    return view.render('pages/domain/domain', { user, domains })
  }

  async store({ request, response, session }: HttpContext) {
    const payload = await request.validateUsing(domainValidator)
    await DomainExpertise.create({ nameDomain: payload.name_domain })

    session.flash('success', 'Le domaine d’expertise a été ajouté avec succès.')
    return response.redirect().toRoute('show.domain')
  }

  async update({ request, response, params, session }: HttpContext) {
    const domain = await DomainExpertise.findOrFail(params.id)
    const payload = await request.validateUsing(updateDomainValidator, {
      meta: { domainId: Number(domain.id) },
    })

    domain.nameDomain = payload.name_domain
    await domain.save()

    session.flash('success', 'Le domaine d’expertise a été modifié avec succès.')
    return response.redirect().toRoute('show.domain')
  }

  async destroy({ params, response, session }: HttpContext) {
    try {
      const domain = await DomainExpertise.findOrFail(params.id)
      await domain.delete()

      session.flash('success', 'Le domaine d’expertise a été supprimé avec succès.')
      return response.redirect().toRoute('show.domain')
    } catch {
      session.flash('error', 'Impossible de supprimer le domaine d’expertise sélectionné.')
      return response.redirect().back()
    }
  }
}
