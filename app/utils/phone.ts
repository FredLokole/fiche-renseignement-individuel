// Fonction qui reçoit un numéro de téléphone et retourne un numéro au format +243...
export function normalizePhoneNumber(phone: string): string
{
    // Supprime tous les espaces dans le numéro puis enlève les espaces au début et à la fin.
    // Exemple : "0856 024 200 " devient "0856024200"
    phone = phone.replace(/\s+/g, '').trim()

    // Vérifie si le numéro commence par 0.
    // Exemple : 0856024200
    if (phone.startsWith('0'))
    {
        // Remplace le premier 0 par +243.
        // phone.slice(1) enlève le premier caractère (0).
        // Exemple :
        // "0856024200" devient "856024200"
        // Résultat final : "+243856024200"
        return '+243' + phone.slice(1)
    }

    // Vérifie si le numéro ne commence pas déjà par +243.
    // Exemple : 856024200
    if (!phone.startsWith('+243'))
    {
        // Ajoute simplement +243 devant le numéro.
        // Exemple :
        // "856024200" devient "+243856024200"
        return '+243' + phone
    }

    // Si le numéro commence déjà par +243,
    // on le retourne tel quel sans modification.
    // Exemple :
    // "+243856024200" reste "+243856024200"
    return phone
}
