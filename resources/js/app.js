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


