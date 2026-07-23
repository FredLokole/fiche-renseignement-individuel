// Attend que toute la page soit chargée
document.addEventListener('DOMContentLoaded', () => {

    // Récupère toutes les cases OTP
    const inputs = document.querySelectorAll('.otp-input')

    // Récupère le champ caché qui contiendra le code OTP complet
    const hiddenOtp = document.getElementById('otp')

    // Récupère le bouton "Renvoyer le code"
    const resendButton = document.getElementById('resend-btn')

    // Récupère le compteur
    const timer = document.getElementById('timer')

    // Place automatiquement le curseur dans la première case
    if (inputs.length > 0) {
        inputs[0].focus()
    }

    /**
     * Met à jour le champ caché avec les 6 chiffres.
     * Exemple :
     * 4 | 8 | 3 | 2 | 1 | 5
     * devient
     * 483215
     */
    function updateHiddenOtp() {
        hiddenOtp.value = [...inputs]
            .map(input => input.value)
            .join('')
    }

    // Parcourt chaque case OTP
    inputs.forEach((input, index) => {

        /**
         * Lorsqu'un utilisateur saisit un caractère
         */
        input.addEventListener('input', () => {

            // Garde uniquement les chiffres
            input.value = input.value.replace(/\D/g, '')

            // Met à jour le champ caché
            updateHiddenOtp()

            // Passe automatiquement à la case suivante
            if (input.value && index < inputs.length - 1) {
                inputs[index + 1].focus()
            }

        })

        /**
         * Gestion du clavier
         */
        input.addEventListener('keydown', (event) => {

            // Retour à la case précédente
            if (
                event.key === 'Backspace' &&
                input.value === '' &&
                index > 0
            ) {
                inputs[index - 1].focus()
            }

        })

    })

    /**
     * Gestion du collage d'un code OTP complet.
     * Exemple :
     * 483921
     */
    if (inputs.length > 0) {

        inputs[0].addEventListener('paste', (event) => {

            // Empêche le collage normal
            event.preventDefault()

            // Récupère uniquement les chiffres
            const pastedData = event.clipboardData
                .getData('text')
                .replace(/\D/g, '')
                .slice(0, inputs.length)

            // Place chaque chiffre dans sa case
            pastedData.split('').forEach((digit, index) => {
                inputs[index].value = digit
            })

            // Met à jour le champ caché
            updateHiddenOtp()

            // Place le curseur sur la dernière case remplie
            const lastFilledIndex = pastedData.length - 1

            if (lastFilledIndex >= 0) 
            {
                inputs[lastFilledIndex].focus()
            }

        })

    }

    /**
     * ---------------------------------------
     * Compte à rebours (60 secondes)
     * ---------------------------------------
     */

    if (resendButton && timer) {

        let seconds = 60

        // Désactive le bouton au départ
        resendButton.disabled = true

        const interval = setInterval(() => {

            seconds--

            timer.textContent = seconds

            if (seconds <= 0) {

                clearInterval(interval)

                timer.textContent = '0'

                // Active le bouton
                resendButton.disabled = false

            }

        }, 1000)

    }

})