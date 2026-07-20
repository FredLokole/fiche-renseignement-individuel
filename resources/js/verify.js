// Récupère toutes les cases de saisie OTP qui possèdent la classe CSS "otp-input"
const inputs = document.querySelectorAll('.otp-input')

// Parcourt chaque case OTP une par une
// input = la case actuelle
// index = la position de la case dans la liste
inputs.forEach((input, index) => {

    // Écoute l'événement "input"
    // Cet événement se déclenche à chaque fois que l'utilisateur écrit quelque chose dans une case
    input.addEventListener('input', () => {

        // Supprime tous les caractères qui ne sont pas des chiffres
        // Exemple : "a12b" devient "12"
        // \D signifie "tout ce qui n'est pas un chiffre"
        input.value = input.value.replace(/\D/g, '')

        // Vérifie deux conditions :
        // 1. La case actuelle contient une valeur
        // 2. Ce n'est pas la dernière case OTP
        if (input.value && index < inputs.length - 1) 
        {
            // Place automatiquement le curseur dans la case suivante
            // Exemple : après avoir tapé 5 dans la case 1,
            // le curseur va directement dans la case 2
            inputs[index + 1].focus()
        }

    })


    // Écoute l'événement "keydown"
    // Il détecte les touches du clavier avant leur exécution
    input.addEventListener('keydown', (event) => {

        // Vérifie si :
        // - La touche pressée est Backspace
        // - La case actuelle est vide
        // - Ce n'est pas la première case
        if ( event.key === 'Backspace' && !input.value && index > 0) 
        {
            // Retourne automatiquement à la case précédente
            // Exemple :
            // Case 3 vide + Backspace = retour vers Case 2
            inputs[index - 1].focus()

        }

    })

})


// Ajoute un événement "paste" (coller)
// Il est placé uniquement sur la première case OTP
inputs[0].addEventListener('paste', (event) => {

    // Empêche le comportement normal du navigateur
    // Sinon le navigateur collerait tout le texte dans une seule case
    event.preventDefault()

    // Récupère le texte qui vient d'être collé depuis le presse-papier
    const pastedData = event.clipboardData

    // Récupère uniquement le contenu texte
    .getData('text')

    // Supprime tout ce qui n'est pas un chiffre
    // Exemple : "123-456" devient "123456"
    .replace(/\D/g, '')


    // Limite la longueur du code au nombre de cases OTP disponibles
    // Exemple : si on a 6 cases, on garde seulement 6 chiffres
    .slice(0, inputs.length)

    // Transforme le code collé en tableau de caractères
    // Exemple :
    // "123456" devient ['1','2','3','4','5','6']
    // Puis place chaque chiffre dans sa case correspondante
    pastedData.split('').forEach((digit, index) => {
        
        // Met le chiffre dans la case OTP correspondante
        // digit = chiffre actuel
        // index = position de la case
        inputs[index].value = digit

    })

    // Calcule l'index de la dernière case remplie
    // Exemple :
    // Si on colle 123456
    // lastFilledIndex = 5
    const lastFilledIndex = pastedData.length - 1

    // Vérifie qu'un code a bien été collé
    if (lastFilledIndex >= 0) 
    {

        // Place le curseur sur la dernière case remplie
        // Exemple :
        // Après collage de 123456,
        // le curseur reste sur la case 6
        inputs[lastFilledIndex].focus()

    }

})

