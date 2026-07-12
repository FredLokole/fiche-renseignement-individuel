// ===============================
// Récupération des éléments HTML
// ===============================

// Lien permettant de basculer entre Email et Téléphone
const toggleContact = document.getElementById('toggle-contact');
// Champ de saisie (Email ou Téléphone)
const inputContact = document.getElementById('contact');
// Label au-dessus du champ
const labelContact = document.getElementById('label-contact');
// Icône du champ
const iconContact = document.getElementById('icone-contact');


// Vérifie dans le navigateur si l'utilisateur avait choisi le mode téléphone avant
// Si la valeur sauvegardée est "phone", usingPhone devient true
// Sinon, le mode par défaut est Email (false)
let usingPhone = localStorage.getItem('contactMode') === 'phone';


// Variable qui va stocker temporairement l'e-mail saisi par l'utilisateur
let emailValue = '';
// Variable qui va stocker temporairement le numéro de téléphone saisi par l'utilisateur
let phoneValue = '';

// ===============================
// Fonction qui met à jour l'affichage du champ contact
// ===============================

function updateContactMode() 
{
  // ===============================
  // Passage en mode Téléphone
  // ===============================

  // Vérifie si actuellement on est en mode Email
  // Si false, cela signifie qu'on doit passer vers le mode Téléphone
  if (!usingPhone) 
  {
    // Sauvegarde la valeur actuelle du champ avant de la remplacer
    emailValue = inputContact.value;
    // Change le texte du label au-dessus du champ
    // Le label devient "Téléphone"
    labelContact.textContent = "Téléphone";
    // Change le type HTML du champ
    // Ici on utilise text car les numéros peuvent contenir le symbole +
    inputContact.type = "text";
    // Change le nom envoyé au serveur
    // VineJS récupérera maintenant cette valeur dans phone_number
    inputContact.name = "phone_number";
    // Change le texte d'aide affiché dans le champ
    inputContact.placeholder = "Numéro de téléphone";
    // Change l'image de l'icône
    // Elle devient l'icône téléphone
    iconContact.src = "/images/telephone.png";
    // Change le texte du lien de bascule
    // L'utilisateur pourra revenir vers l'e-mail
    toggleContact.textContent = "Utiliser un e-mail";

    // Vérifie si un numéro avait déjà été saisi avant
    if (phoneValue !== '') 
    {
      // Restaure l'ancien numéro dans le champ
      inputContact.value = phoneValue;
    }
  }

  // ===============================
  // Passage en mode Email
  // ===============================

  // Sinon, cela signifie qu'on était en mode Téléphone
  // On doit donc repasser en mode Email
  else
  {
    // Sauvegarde le numéro actuellement présent dans le champ
    phoneValue = inputContact.value;
    // Change le texte du label
    // Le champ redevient un champ Email
    labelContact.textContent = "E-mail";
    // Change le type du champ HTML
    // Le navigateur fera une validation email automatique
    inputContact.type = "email";
    // Change le nom envoyé au backend
    // VineJS récupérera maintenant la valeur dans email
    inputContact.name = "email";
    // Change le texte d'aide du champ
    inputContact.placeholder = "E-mail";
    // Change l'icône vers l'image email
    iconContact.src = "/images/email.png";
    // Change le texte du lien
    toggleContact.textContent = "Utiliser un téléphone";

    // Vérifie si un ancien email existe
    if (emailValue !== '') 
    {
      // Remet l'ancien email dans le champ
      inputContact.value = emailValue;
    }
  }

  // Sauvegarde le choix actuel dans le navigateur
  // Si usingPhone est true, on sauvegarde "phone"
  // Sinon on sauvegarde "email"
  localStorage.setItem('contactMode', usingPhone ? 'phone' : 'email');

}

// ===============================
// Exécution automatique au chargement de la page
// ===============================

// Appelle la fonction dès que la page est chargée
// Elle affiche directement le dernier mode choisi
updateContactMode();

// ===============================
// Bascule Email <-> Téléphone, donc Gestion du clic sur le lien Email <-> Téléphone
// ===============================

// Ajoute un événement lorsqu'on clique sur le lien de changement
toggleContact.addEventListener('click', (e) => {

  // Empêche le lien <a> de recharger la page
  // Sinon la page serait rechargée
  e.preventDefault();

  // Vérifie si l'utilisateur était en mode téléphone
  if (usingPhone) 
  {
    // Sauvegarde le numéro avant de changer vers Email
    phoneValue = inputContact.value;
  } 

  // Sinon l'utilisateur était en mode Email
  else 
  {
    // Sauvegarde l'email avant de changer vers Téléphone
    emailValue = inputContact.value;
  }

  // Inverse la valeur de usingPhone
  // true devient false
  // false devient true
  usingPhone = !usingPhone;

  // Recharge l'interface avec le nouveau mode
  updateContactMode();

});

// ===============================
// Afficher / masquer mot de passe
// ===============================

// Récupère l'élément HTML qui correspond au bouton ou à l'icône permettant
// d'afficher ou de masquer le mot de passe
const passwordVisibility = document.getElementById('password-visibility');
// Récupère le champ input contenant le mot de passe grâce à son identifiant "mtp"
const passwordInput = document.getElementById('mtp');

// Ajoute un événement "click" sur l'icône œil
// Cette fonction sera exécutée chaque fois que l'utilisateur clique dessus
passwordVisibility.addEventListener('click', () => {

  // Vérifie le type actuel du champ mot de passe
  // Si le type est "password", cela signifie que le mot de passe est caché
  if (passwordInput.type === "password") 
  {
    // Change le type du champ de "password" vers "text"
    // Le navigateur affiche alors le contenu du mot de passe en clair
    passwordInput.type = "text";
    // Recherche l'image (<img>) qui se trouve à l'intérieur de l'élément
    // passwordVisibility et change son chemin vers l'image "visibility.png"
    // Cette image représente généralement l'œil ouvert
    passwordVisibility.querySelector('img').src = "images/visibility.png";
  } 
  else 
  {
    // Si le champ n'est pas de type "password",
    // cela veut dire que le mot de passe est actuellement visible
    // On le remet donc en mode caché
    passwordInput.type = "password";
    // Change l'image de l'œil vers "visible.png"
    // Cette image représente généralement l'œil fermé ou masqué
    passwordVisibility.querySelector('img').src = "images/visible.png";
  }     
   
});


