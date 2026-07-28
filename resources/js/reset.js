// Afficher / masquer mot de passe dans la page de Réinitialisation du mot de passe
const passwordVisibility = document.getElementById('password-visibility');
const inputPassword = document.getElementById('password');

passwordVisibility.addEventListener('click', () => {
  if (inputPassword.type === "password") 
  {
    inputPassword.type = "text";
    passwordVisibility.querySelector('img').src = "images/visibility.png";
  } 
  else 
  {
    inputPassword.type = "password";
    passwordVisibility.querySelector('img').src = "images/visible.png";
  }

});


// Afficher / masquer mot de passe dans la page de Réinitialisation du mot de passe
const visibilityPassword = document.getElementById('visibility-password');
const inputPasswordConfirm = document.getElementById('password-confirm');

visibilityPassword.addEventListener('click', () => {
  if (inputPasswordConfirm.type === "password") 
  {
    inputPasswordConfirm.type = "text";
    visibilityPassword.querySelector('img').src = "images/visibility.png";
  } 
  else 
  {
    inputPasswordConfirm.type = "password";
    visibilityPassword.querySelector('img').src = "images/visible.png";
  }

});