import type { HttpContext } from '@adonisjs/core/http'

export default class AgentsController 
{
    async show({ view, auth, request }: HttpContext) 
    {
           
          
        
        // Affiche la vue "territory.edge" et lui transmet les données nécessaires.
        return view.render('pages/agent/agent', {
               
        })
    }
    
    // Méthode qui traite le formulaire d'ajout du secteur.
    async store({ request, response, session }: HttpContext) 
    {
          
    }
    
    // Méthode qui traite le formulaire de modification du secteur.
    async update({ request, response, params, session }: HttpContext)
    {
        
            
    }
    
    // Méthode qui traite la suppression d'un secteur.
    async destroy({ params, response, session }: HttpContext) 
    {
           
    }
}