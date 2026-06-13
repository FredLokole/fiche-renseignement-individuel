// Afficher / masquer mot de passe dans la page de login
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