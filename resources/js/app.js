// Récupère tous les id
const toggleContact = document.getElementById('toggle-contact');
const emailInput = document.getElementById('email');
const labelContact = document.getElementById('label-contact');
const iconContact = document.getElementById('icone-contact');


// Bascule Email / Téléphone
let usingPhone = true;

toggleContact.addEventListener('click', () => {

    // Afficher Télépone, masquer Email
    if (usingPhone) 
    {
      labelContact.textContent = "E-mail";
      emailInput.type = "email";
      emailInput.name = "email";
      iconContact.src = "images/email.png";
      emailInput.placeholder = "E-mail";
      toggleContact.textContent = "Utiliser un téléphone";

      // Réinitialiser le champ pour éviter les données incohérentes lorsque l'utilisateur bascule entre les deux modes 
      emailInput.value = '';
      

    } 

    // Afficher Email, masquer Téléphone
    else 
    {
      labelContact.textContent = "Téléphone";
      emailInput.type = "text";
      emailInput.name = "phone";
      iconContact.src = "images/telephone.png";
      emailInput.placeholder = "Numéro de téléphone";
      toggleContact.textContent = "Utiliser un email";

      // Réinitialiser le champ pour éviter les données incohérentes lorsque l'utilisateur bascule entre les deux modes
      emailInput.value = '';
    }

    usingPhone = !usingPhone;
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

// Attend que toute la page HTML soit complètement chargée
document.addEventListener('DOMContentLoaded', () => {
  // Récupère le formulaire grâce à son id
  const form = document.getElementById('signup-form');
  // Récupère le champ Nom et Prénom grâce à son id
  const inputName = document.getElementById('name');
  // Récupère le champ Mot de passe
  const inputPassword = document.getElementById('password');
  // Récupère la liste déroulante des rôles
  const inputRole = document.getElementById('role');

  // Récupère la zone où sera affichée l'erreur du nom à son id
  const nameError = document.getElementById('name-error');
  // Récupère la zone où sera affichée l'erreur email/téléphone à son id
  const contactError = document.getElementById('contact-error');
  // Récupère la zone où sera affichée l'erreur du mot de passe à son id
  const passwordError = document.getElementById('password-error');
  // Récupère la zone où sera affichée l'erreur du rôle à son id
  const roleError = document.getElementById('role-error');

  // Exécute ce code lorsque l'utilisateur clique sur "S'inscrire"
  form.addEventListener('submit', function (e) {

    // On suppose au départ que tout est valide
    let isValid = true;

    // Cache tous les anciens messages d'erreur
    nameError.classList.add('hidden');
    contactError.classList.add('hidden');
    passwordError.classList.add('hidden');
    roleError.classList.add('hidden');

    // ==========================
    // Validation du nom
    // ==========================

    // Vérifie si le champ nom est vide
    if (inputName.value.trim() === '') 
    {
      // Affiche le message d'erreur
      nameError.textContent = "Le champ nom de l'utilisateur est obligatoire.";

      // Rend visible le message
      nameError.classList.remove('hidden');

      // Le formulaire n'est pas valide
      isValid = false;
    }

    // ==========================
    // Validation Email/Téléphone
    // ==========================

    // Vérifie si le champ est vide
    if (emailInput.value.trim()  === '') 
    {
      // Si le champ est en mode email
      if (emailInput.type === 'email') 
      { 
        // Message pour email
        contactError.textContent = "Le champ e-mail est obligatoire.";

      } 
      else 
      {
        // Message pour téléphone
        contactError.textContent = "Le champ numéro de téléphone est obligatoire.";
      }

        // Affiche le message
        contactError.classList.remove('hidden');

        // Formulaire invalide
        isValid = false; 
    }

    // ==========================
    // Validation du mot de passe
    // ==========================

    // Vérifie si le mot de passe est vide
    if (inputPassword.value.trim() === '') 
    {
      // Message d'erreur
      passwordError.textContent = "Le champ mot de passe est obligatoire.";

      // Affiche le message
      passwordError.classList.remove('hidden');

      // Formulaire invalide
      isValid = false;

    }
    // Vérifie si le mot de passe contient moins de 8 caractères
    else if (inputPassword.value.length < 8) 
    {
      // Message d'erreur
      passwordError.textContent = "Le mot de passe doit contenir au moins 8 caractères.";

      // Affiche le message
      passwordError.classList.remove('hidden');

      // Formulaire invalide
      isValid = false;
    }

    // ==========================
    // Validation du rôle
    // ==========================

    // Vérifie si aucun rôle n'est sélectionné
    if (!inputRole.value) 
    {
      // Message d'erreur
      roleError.textContent = "Le champ rôle est obligatoire.";

      // Affiche le message
      roleError.classList.remove('hidden');

      // Formulaire invalide
      isValid = false;
    }

    // ==========================
    // Empêcher l'envoi du formulaire
    // ==========================

    // Si au moins une erreur existe
    if (!isValid) 
    {
      // Empêche l'envoi du formulaire
      e.preventDefault();
    }

  });

});


