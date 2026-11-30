// Importe le validateur VineJS utilisé pour vérifier les données du formulaire.
import { updateProfilValidator } from '#validators/profil'
// Importe le type HttpContext d'AdonisJS.
import type { HttpContext } from '@adonisjs/core/http'
// Importe le service "app" d'AdonisJS pour gérer les chemins de l'application.
import app from '@adonisjs/core/services/app'
// Importe la fonction unlink() de Node.js pour supprimer un fichier.
import { unlink } from 'node:fs/promises'
// Importe join() pour construire correctement les chemins de fichiers.
import { join } from 'node:path'


// Déclare le contrôleur ProfilController.
export default class ProfilController
{
    // =====================================================
    // AFFICHER LE FORMULAIRE DU PROFIL
    // =====================================================

    // Méthode permettant d'afficher la page du profil.
    async create({ view, auth }: HttpContext)
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!
        // Charge la relation "profil" de l'utilisateur.
        await user.load('profil')
        // Charge la relation "role" de l'utilisateur.
        await user.load('role')
        // Affiche la vue profil et lui transmet l'utilisateur.
        return view.render('pages/profil/profil', { user })
    }

    // =====================================================
    // MODIFIER LE PROFIL
    // =====================================================

    // Méthode qui traite le formulaire de modification du profil.
    async update({ request, response, auth, session }: HttpContext)
    {
        // Récupère l'utilisateur actuellement connecté.
        const user = auth.user!
        // Charge son profil depuis la base de données.
        await user.load('profil')

        // =================================================
        // VALIDATION
        // =================================================

        // Récupère et valide les données du formulaire avec VineJS.
        const payload = await request.validateUsing(updateProfilValidator)

        // =================================================
        // GESTION DE L'AVATAR
        // =================================================

        // Conserve l'ancien avatar s'il existe.
        // Sinon, la valeur sera null.
        let avatarFileName: string | null = user.profil?.avatar || null


        // Vérifie si un nouvel avatar a été envoyé.
        if (payload.avatar)
        {
            // Génère un nom unique pour le nouvel avatar.
            const newAvatarName = `${user.id}_${Date.now()}.${payload.avatar.extname}`

            // Déplace le nouvel avatar dans le dossier public/uploads/avatars.
            await payload.avatar.move(app.publicPath('uploads/avatars'),
            {
                // Définit le nouveau nom du fichier.
                name: newAvatarName,
                // Autorise le remplacement si le même nom existe déjà.
                overwrite: true
            })

            // Vérifie si l'utilisateur possède un ancien avatar.
            if (user.profil?.avatar)
            {
                // Construit le chemin complet de l'ancien avatar.
                const oldAvatarPath = join(app.publicPath('uploads/avatars'), user.profil.avatar)

                // Tente de supprimer l'ancien avatar.
                try
                {
                    // Supprime physiquement l'ancien fichier.
                    await unlink(oldAvatarPath)
                }
                catch
                {
                    // Ignore l'erreur si le fichier n'existe plus
                    // ou ne peut pas être supprimé.
                }
            }

            // Remplace le nom de l'ancien avatar
            // par le nom du nouvel avatar.
            avatarFileName = newAvatarName
        }

        // =================================================
        // MISE À JOUR DE LA TABLE USERS
        // =================================================

        // Vérifie si un nouveau nom a été envoyé.
        if (payload.name)
        {
            // Met à jour le username de l'utilisateur.
            user.username = payload.name
            // Enregistre la modification dans la table users.
            await user.save()
        }

        // =================================================
        // DONNÉES DU PROFIL
        // =================================================

        // Prépare les données qui seront enregistrées
        // dans la table profils.
        const profilData =
        {
            // Utilise le nouveau nom ou null s'il n'existe pas.
            name: payload.name ?? null,
            // Utilise la nouvelle bio ou null.
            bio: payload.bio ?? null,
            // Utilise le lien Facebook ou null.
            facebook: payload.facebook ?? null,
            // Utilise le numéro WhatsApp ou null.
            whatsapp: payload.whatsapp ?? null,
            // Utilise le lien GitHub ou null.
            github: payload.github ?? null,
            // Utilise le lien LinkedIn ou null.
            linkedin: payload.linkedin ?? null,
            // Utilise le nouvel avatar ou conserve l'ancien.
            avatar: avatarFileName
        }

        // =================================================
        // MISE À JOUR OU CRÉATION DU PROFIL
        // =================================================

        // Vérifie si le profil existe déjà.
        if (user.profil)
        {
            // Fusionne les nouvelles données avec le profil existant.
            user.profil.merge(profilData)
            // Enregistre les modifications dans la table profils.
            await user.profil.save()
        }
        else
        {
            // Si le profil n'existe pas, crée un nouveau profil
            // associé à l'utilisateur connecté.
            await user.related('profil').create(profilData)
        }

        // =================================================
        // MESSAGE DE SUCCÈS
        // =================================================

        // Enregistre un message temporaire dans la session.
        session.flash('success', 'Votre profil a été mis à jour avec succès.')

        // Redirige l'utilisateur vers la page précédente.
        return response.redirect().back()
    }

}