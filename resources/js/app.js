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

// ===============================
// Variables
// ===============================

// false = mode Email
// true = mode Téléphone
let usingPhone = false;

// Sauvegarde les valeurs saisies
let emailValue = '';
let phoneValue = '';

// ===============================
// Bascule Email <-> Téléphone
// ===============================

toggleContact.addEventListener('click', (e) => {

  // Empêche le lien <a> de recharger la page
  e.preventDefault();

  // ===============================
  // Passage en mode Téléphone
  // ===============================
  if (!usingPhone) 
  {

    // Sauvegarde l'email saisi
    emailValue = inputContact.value;

    // Change le label
    labelContact.textContent = "Téléphone";
    // Type du champ
    inputContact.type = "text";
    // Nom attendu par VineJS
    inputContact.name = "phone_number";
    // Placeholder
    inputContact.placeholder = "Numéro de téléphone";
    // Icône
    iconContact.src = "/images/telephone.png";

    // Remet l'ancien téléphone s'il existe
    inputContact.value = phoneValue;

    // Texte du lien
    toggleContact.textContent = "Utiliser un e-mail";

    // On est maintenant en mode téléphone
    usingPhone = true;
  }

  // ===============================
  // Passage en mode Email
  // ===============================
  else
  {

    // Sauvegarde le téléphone saisi
    phoneValue = inputContact.value;

    // Change le label
    labelContact.textContent = "E-mail";
    // Type du champ
    inputContact.type = "email";
    // Nom attendu par VineJS
    inputContact.name = "email";
    // Placeholder
    inputContact.placeholder = "E-mail";
    // Icône
    iconContact.src = "/images/email.png";
    
    // Remet l'ancien email
    inputContact.value = emailValue;

    // Texte du lien
    toggleContact.textContent = "Utiliser un téléphone";

    // Retour au mode email
    usingPhone = false;
  }

});


// Afficher / masquer mot de passe
const passwordVisibility = document.getElementById('password-visibility');
const passwordInput = document.getElementById('password');

passwordVisibility.addEventListener('click', () => {
    if (passwordInput.type === "password") 
    {
        passwordInput.type = "text";
        passwordVisibility.querySelector('img').src = "images/visibility.png";
    } 
    else 
    {
        passwordInput.type = "password";
        passwordVisibility.querySelector('img').src = "images/visible.png";
    }     
   
});


