// =====================================================
// INSCRIPTION : GESTION EMAIL / TÉLÉPHONE
// =====================================================

// Récupération des éléments HTML

// Lien permettant de basculer entre Email et Téléphone
const toggleContact = document.getElementById('toggle-contact')
// Champ de saisie (Email ou Téléphone)
const inputContact = document.getElementById('contact')
// Label au-dessus du champ
const labelContact = document.getElementById('label-contact')
// Icône du champ
const iconContact = document.getElementById('icone-contact')

// Vérifie que les éléments du formulaire existent
if (toggleContact && inputContact && labelContact && iconContact) 
{
  // Récupération du dernier mode choisi
  // Vérifie dans le navigateur si l'utilisateur avait choisi le mode téléphone avant
  // Si la valeur sauvegardée est "phone", usingPhone devient true
  // Sinon, le mode par défaut est Email (false)
  let usingPhone = localStorage.getItem('contactMode') === 'phone'

  // =====================================================
  // RESTAURATION DES ANCIENNES VALEURS
  // =====================================================

  // Récupère l'ancien e-mail après une erreur de validation
  let emailValue = inputContact.dataset.emailValue || ''

  // Récupère l'ancien numéro de téléphone après une erreur de validation
  let phoneValue = inputContact.dataset.phoneValue || ''

  // =====================================================
  // MISE À JOUR DE L'AFFICHAGE
  // Fonction qui met à jour l'affichage du champ contact
  // =====================================================
  function updateContactMode() 
  {
    // ===============================
    // Passage en mode Téléphone
    // ===============================

    // Vérifie si actuellement on est en mode Email
    // Si false, cela signifie qu'on doit passer vers le mode Téléphone
    if (usingPhone) 
    {
      // Mode téléphone

      // Change le texte du label au-dessus du champ
      // Le label devient "Téléphone"
      labelContact.textContent = inputContact.dataset.phoneLabel
      // Change le type HTML du champ
      // Ici on utilise text car les numéros peuvent contenir le symbole +
      inputContact.type = 'text'
      // Change le nom envoyé au serveur
      // VineJS récupérera maintenant cette valeur dans phone_number
      inputContact.name = 'phone_number'
      // Change le texte d'aide affiché dans le champ
      inputContact.placeholder = inputContact.dataset.phonePlaceholder
      // Change l'image de l'icône
      // Elle devient l'icône téléphone
      iconContact.src = '/images/telephone.png'
      // Change le texte du lien de bascule
      // L'utilisateur pourra revenir vers l'e-mail
      toggleContact.textContent = inputContact.dataset.toggleEmail

      // Restaure l'ancien numéro dans le champ
      inputContact.value = phoneValue

    } 

    // ===============================
    // Passage en mode Email
    // ===============================

    // Sinon, cela signifie qu'on était en mode Téléphone
    // On doit donc repasser en mode Email
    else 
    {
      // Mode e-mail

      // Change le texte du label
      // Le champ redevient un champ Email
      labelContact.textContent = inputContact.dataset.emailLabel
      // Change le type du champ HTML
      // Le navigateur fera une validation email automatique
      inputContact.type = 'email'
      // Change le nom envoyé au backend
      // VineJS récupérera maintenant la valeur dans email
      inputContact.name = 'email'
      // Change le texte d'aide du champ
      inputContact.placeholder = inputContact.dataset.emailPlaceholder
      // Change l'icône vers l'image email
      iconContact.src = '/images/email.png'
      // Change le texte du lien
      toggleContact.textContent = inputContact.dataset.togglePhone

      // Remet l'ancien email dans le champ
      inputContact.value = emailValue

    }

    // Sauvegarde du mode choisi
    // Sauvegarde le choix actuel dans le navigateur
    // Si usingPhone est true, on sauvegarde "phone"
    // Sinon on sauvegarde "email"
    localStorage.setItem('contactMode', usingPhone ? 'phone' : 'email')

  }

  // =====================================================
  // INITIALISATION DU FORMULAIRE
  // Exécution automatique au chargement de la page
  // =====================================================

  // Affiche le mode enregistré sans inverser sa valeur
  // Appelle la fonction dès que la page est chargée
  // Elle affiche directement le dernier mode choisi
  updateContactMode()

  // =====================================================
  // BASCULE EMAIL / TÉLÉPHONE, donc Gestion du clic sur le lien Email <-> Téléphone
  // =====================================================

  // Ajoute un événement lorsqu'on clique sur le lien de changement
  toggleContact.addEventListener('click', (e) => {

    // Empêche le lien <a> de recharger la page
    // Sinon la page serait rechargée
    e.preventDefault()

    // Sauvegarde la valeur actuelle
    // Vérifie si l'utilisateur était en mode téléphone
    if (usingPhone) 
    {
      // Sauvegarde le numéro avant de changer vers Email
      phoneValue = inputContact.value
    } 

    // Sinon l'utilisateur était en mode Email
    else 
    {
      // Sauvegarde l'email avant de changer vers Téléphone
      emailValue = inputContact.value
    }

    // Inverse le mode
    // Inverse la valeur de usingPhone
    // true devient false
    // false devient true
    usingPhone = !usingPhone

    // Actualise l'affichage
    // Recharge l'interface avec le nouveau mode
    updateContactMode()

  })

}

// =====================================================
// AFFICHER / MASQUER LE MOT DE PASSE
// =====================================================

// Récupère l'élément HTML qui correspond au bouton ou à l'icône permettant
// d'afficher ou de masquer le mot de passe
const passwordVisibility = document.getElementById('password-visibility')
// Récupère le champ input contenant le mot de passe grâce à son identifiant "mtp"
const passwordInput = document.getElementById('mtp')

// Vérifie que les éléments existent
if (passwordVisibility && passwordInput) 
{
  // Ajoute un événement "click" sur l'icône œil
  // Cette fonction sera exécutée chaque fois que l'utilisateur clique dessus
  passwordVisibility.addEventListener('click', () => {
    
    // Vérifie le type actuel du champ mot de passe
    // Si le type est "password", cela signifie que le mot de passe est caché
    if (passwordInput.type === 'password') 
    {

      // Afficher le mot de passe
      // Change le type du champ de "password" vers "text"
      // Le navigateur affiche alors le contenu du mot de passe en clair
      passwordInput.type = 'text'

      // Recherche l'image (<img>) qui se trouve à l'intérieur de l'élément
      // passwordVisibility et change son chemin vers l'image "visibility.png"
      // Cette image représente généralement l'œil ouvert
      passwordVisibility.querySelector('img').src = '/images/visibility.png'

    } 
    else 
    {
      // Masquer le mot de passe
      // Si le champ n'est pas de type "password",
      // cela veut dire que le mot de passe est actuellement visible
      // On le remet donc en mode caché
      passwordInput.type = 'password'

      // Change l'image de l'œil vers "visible.png"
      // Cette image représente généralement l'œil fermé ou masqué
      passwordVisibility.querySelector('img').src = '/images/visible.png'

    }

  })

}