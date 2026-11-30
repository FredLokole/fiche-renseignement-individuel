import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/user'
import Role from '#models/role'
import Permission from '#models/permission'

export default class SuperAdminSeeder extends BaseSeeder 
{
  async run() 
  {
    // 1. Récupérer le rôle Super Administrateur.
    const role = await Role.findByOrFail('name', 'Super Administrateur')

    // 2. Récupérer toutes les permissions disponibles.
    const permissions = await Permission.all()

    // 3. Attribuer toutes les permissions au Super Administrateur.
    await role.related('permissions').sync(permissions.map((permission) => permission.id))

    // 4. Récupérer les identifiants depuis les variables d'environnement.
    const username = process.env.SUPER_ADMIN_USERNAME
    const email = process.env.SUPER_ADMIN_EMAIL

    // 5. Vérifier que l'adresse e-mail est renseignée.
    if (!email) 
    {
      throw new Error('Veuillez renseigner SUPER_ADMIN_EMAIL dans .env')
    }

    // 6. Rechercher le compte Super Administrateur existant.
    const admin = await User.findBy('email', email)

    // 7. Si le compte existe déjà.
    if (admin) 
    {
      // Vérifier qu'il possède le rôle Super Administrateur.
      if (admin.roleId !== role.id) 
      {
        throw new Error('Ce compte existe déjà avec un autre rôle.')
      }

      // Ne modifier aucune information du compte existant.
      console.log('Le compte Super Administrateur existe déjà. Aucune modification effectuée.')
    }

    else 
    {
      // 8. Les identifiants initiaux sont obligatoires uniquement à la création.
      const password = process.env.SUPER_ADMIN_PASSWORD

      if (!username || !password) 
      {
        throw new Error('Veuillez renseigner SUPER_ADMIN_USERNAME et SUPER_ADMIN_PASSWORD dans .env pour créer le compte.')
      }

      // 9. Créer le compte uniquement s'il n'existe pas.
      await User.create({
        username,
        email,
        password,
        phoneNumber: null,
        roleId: role.id,
        isActive: true,
        isVerified: true,
      })

      console.log('Compte Super Administrateur créé avec succès.')
    }
  }
}