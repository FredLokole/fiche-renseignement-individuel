// Importation de la bibliothèque ApexCharts installée avec npm
import ApexCharts from 'apexcharts'

// Attend que toute la page HTML soit complètement chargée avant d'exécuter le code
document.addEventListener('DOMContentLoaded', () => {

    // =====================================================
    // ELEMENTS
    // =====================================================

    // Récupère l'élément HTML qui possède l'identifiant "sidebar"
    const sidebar = document.getElementById('sidebar');

    // Récupère le bouton qui ouvre ou réduit la barre latérale
    const toggleSidebarBtn = document.getElementById('toggle-sidebar');

    // Récupère le bouton qui ferme la sidebar sur téléphone
    const closeMobileSidebarBtn = document.getElementById('close-mobile-sidebar');

    // Récupère le fond sombre (overlay) affiché derrière la sidebar sur mobile
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');

    // Récupère le bouton contenant la photo de profil de l'utilisateur
    const userMenuBtn = document.getElementById('user-menu-btn');

    // Récupère le menu déroulant du profil utilisateur
    const userDropdown = document.getElementById('user-dropdown');

    // Récupère le bouton (switch) permettant d'activer ou désactiver le mode sombre
    const themeToggle = document.getElementById('theme-toggle');

    // Récupère tous les textes du menu de la sidebar
    const sidebarTexts = document.querySelectorAll('.sidebar-text');

    // Récupère tous les titres présents dans la sidebar
    const sidebarTitles = document.querySelectorAll('.sidebar-title');

    // Récupère tous les liens du menu de la sidebar
    const sidebarLinks = document.querySelectorAll('.sidebar-link');

    // =====================================================
    // CONSTANTES
    // =====================================================

    // Durée de l'animation de la sidebar (300 millisecondes)
    const SIDEBAR_DURATION = 300;

    // Durée de l'animation du menu déroulant utilisateur (200 millisecondes)
    const DROPDOWN_DURATION = 200;

    // =====================================================
    // TOOLTIP
    // =====================================================

    // Crée un nouvel élément HTML <div> en mémoire
    const tooltip = document.createElement('div');
    // Ajoute la classe CSS "sidebar-tooltip" à cette div
    tooltip.className = 'sidebar-tooltip';
    // Ajoute cette div à la fin du <body> de la page
    document.body.appendChild(tooltip);

    // =====================================================
    // SIDEBAR
    // =====================================================

    // Vérifie si la sidebar était réduite lors de la dernière visite
    // Si localStorage contient "collapsed", la variable vaut true, sinon false
    let isSidebarCollapsed = localStorage.getItem('sidebar') === 'collapsed';

    // Fonction qui met à jour l'apparence de la sidebar
    function updateSidebarState() {

        // Si la sidebar n'existe pas, on arrête immédiatement la fonction
        if (!sidebar) return;

        // Si la sidebar est réduite, ajoute la classe "w-20"
        // Sinon, enlève cette classe
        sidebar.classList.toggle('w-20', isSidebarCollapsed);

        // Si la sidebar n'est pas réduite, ajoute la classe "w-64"
        // Sinon, enlève cette classe
        sidebar.classList.toggle('w-64', !isSidebarCollapsed);

        // Parcourt tous les textes de la sidebar
        sidebarTexts.forEach(el =>
            // Cache les textes lorsque la sidebar est réduite
            // Les affiche lorsqu'elle est ouverte
            el.classList.toggle('hidden', isSidebarCollapsed)
        );

        // Parcourt tous les titres de la sidebar
        sidebarTitles.forEach(el =>
            // Cache les titres lorsque la sidebar est réduite
            el.classList.toggle('hidden', isSidebarCollapsed)
        );

        // Parcourt tous les liens de la sidebar
        sidebarLinks.forEach(link =>
            // Centre les icônes lorsque la sidebar est réduite
            link.classList.toggle('justify-center', isSidebarCollapsed)
        );

        // Si la sidebar est ouverte
        if (!isSidebarCollapsed) 
        {
            // Cache immédiatement le tooltip
            tooltip.classList.remove('show');
        }

        // Enregistre l'état actuel de la sidebar dans le navigateur
        localStorage.setItem(
            // Nom de la clé
            'sidebar',
            // Valeur enregistrée :
            // "collapsed" si réduite
            // "expanded" si ouverte
            isSidebarCollapsed ? 'collapsed' : 'expanded'
        );
    }

    // Exécute immédiatement la fonction pour appliquer
    // l'état enregistré au chargement de la page
    updateSidebarState();

    // =====================================================
    // FONCTION : OUVRIR / FERMER LA SIDEBAR
    // =====================================================

    // Fonction appelée lorsqu'on clique sur le bouton de la sidebar
    function toggleSidebar() {

        // Vérifie si la largeur de la fenêtre est inférieure à 1024 pixels
        // (mode téléphone ou tablette)
        if (window.innerWidth < 1024) 
        {

            // Vérifie si la sidebar est actuellement cachée
            const isHidden = sidebar.classList.contains('-translate-x-full');

            // Si la sidebar est cachée
            if (isHidden) 
            {

                // Retire la classe qui cache la sidebar
                sidebar.classList.remove('-translate-x-full');

                // Affiche le fond sombre derrière la sidebar
                sidebarBackdrop.classList.remove('hidden');

                // Attend que le navigateur termine le rendu
                requestAnimationFrame(() => 
                {
                    // Supprime l'opacité pour faire apparaître progressivement le fond
                    sidebarBackdrop.classList.remove('opacity-0');
                });

            } 

            else 
            {
                // Sinon, ferme la sidebar
                closeMobileSidebar();

            }

            // Arrête ici la fonction
            return;
        }

        // Inverse la valeur de la variable
        // true devient false
        // false devient true
        isSidebarCollapsed = !isSidebarCollapsed;

        // Met à jour l'apparence de la sidebar
        updateSidebarState();

    }

    // =====================================================
    // FONCTION : FERMER LA SIDEBAR MOBILE
    // =====================================================

    function closeMobileSidebar() 
    {

        // Si la sidebar ou le fond n'existent pas, on arrête
        if (!sidebar || !sidebarBackdrop) return;

        // Cache la sidebar en la déplaçant complètement vers la gauche
        sidebar.classList.add('-translate-x-full');

        // Rend le fond transparent
        sidebarBackdrop.classList.add('opacity-0');

        // Attend la fin de l'animation
        setTimeout(() => 
        {
            // Cache complètement le fond
            sidebarBackdrop.classList.add('hidden');

        }, SIDEBAR_DURATION);

    }

    // =====================================================
    // EVENEMENTS DES BOUTONS
    // =====================================================

    // Lorsque l'utilisateur clique sur le bouton du menu
    toggleSidebarBtn?.addEventListener(

        // Evénement surveillé
        'click',

        // Fonction appelée
        toggleSidebar

    );

     // Lorsque l'utilisateur clique sur le bouton de fermeture
    closeMobileSidebarBtn?.addEventListener(

        // Evénement surveillé
        'click',

        // Fonction exécutée
        closeMobileSidebar

    );

    // Lorsque l'utilisateur clique sur le fond sombre
    sidebarBackdrop?.addEventListener(

        // Evénement
        'click',

        // Ferme la sidebar
        closeMobileSidebar

    );


    // =====================================================
    // USER DROPDOWN
    // =====================================================

    // Fonction qui ouvre le menu utilisateur
    function openUserDropdown() 
    {

        // Si le menu n'existe pas, on arrête la fonction
        if (!userDropdown) return;

        // Affiche le menu en retirant la classe "hidden"
        userDropdown.classList.remove('hidden');

        // Attend le prochain rafraîchissement de l'écran
        requestAnimationFrame(() => 
        {

            // Supprime les classes qui rendent le menu invisible et plus petit
            userDropdown.classList.remove('opacity-0', 'scale-95');

            // Ajoute les classes qui rendent le menu visible et à sa taille normale
            userDropdown.classList.add('opacity-100', 'scale-100');

        });

        // Informe les lecteurs d'écran que le menu est ouvert
        userMenuBtn?.setAttribute('aria-expanded', 'true');

    }

    // Fonction qui ferme le menu utilisateur
    function closeUserDropdown() 
    {

        // Si le menu n'existe pas, on arrête la fonction
        if (!userDropdown) return;

        // Retire les classes qui rendent le menu visible
        userDropdown.classList.remove('opacity-100', 'scale-100');

        // Ajoute les classes qui rendent le menu transparent et plus petit
        userDropdown.classList.add('opacity-0', 'scale-95');

        // Informe les lecteurs d'écran que le menu est fermé
        userMenuBtn?.setAttribute('aria-expanded', 'false');

        // Attend la fin de l'animation
        setTimeout(() => 
        {

            // Cache complètement le menu
            userDropdown.classList.add('hidden');

        }, DROPDOWN_DURATION);

    }

    // Fonction qui ouvre ou ferme le menu selon son état actuel
    function toggleUserDropdown() 
    {
        // Si le menu n'existe pas, on arrête
        if (!userDropdown) return;

        // Vérifie si le menu est actuellement caché
        const isHidden = userDropdown.classList.contains('hidden');

        // Si le menu est caché, on l'ouvre
        // Sinon, on le ferme
        isHidden ? openUserDropdown() : closeUserDropdown();

    }

    // Lorsque l'utilisateur clique sur la photo de profil
    userMenuBtn?.addEventListener('click', (e) => {

        // Empêche le clic de remonter jusqu'au document
        e.stopPropagation();

        // Ouvre ou ferme le menu
        toggleUserDropdown();

    });

    // Lorsque l'utilisateur clique n'importe où dans la page
    document.addEventListener('click', (e) => {

        // Si le clic est en dehors du menu
        // et en dehors du bouton du profil
        if (userDropdown && !userDropdown.contains(e.target) && !userMenuBtn?.contains(e.target)) 
        {
            // Ferme le menu
            closeUserDropdown();
        }

    });

    // =====================================================
    // RACCOURCIS CLAVIER
    // =====================================================

    // Écoute chaque touche pressée sur le clavier
    document.addEventListener('keydown', (e) => 
    {
        // Vérifie si la touche pressée est "Escape"
        if (e.key === 'Escape') 
        {
            // Ferme le menu utilisateur
            closeUserDropdown();

            // Si l'écran est un téléphone ou une tablette
            if (window.innerWidth < 1024) 
            {
                // Ferme également la sidebar
                closeMobileSidebar();
            }

        }

    });


    // =====================================================
    // GESTION DU THÈME : CLAIR, SOMBRE ET SYSTÈME
    // =====================================================

    // Récupère la préférence enregistrée dans le layout
    let preferredTheme = document.documentElement.dataset.theme || 'system';

    // Détecte le thème du système d'exploitation
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');

    // Fonction qui applique le thème
    function applyTheme(theme) 
    {
        // Détermine si le mode sombre doit être activé
        const isDark = theme === 'dark' || (theme === 'system' && systemTheme.matches);

        // Applique ou retire la classe dark
        document.documentElement.classList.toggle('dark', isDark);

        // Applique ou retire la classe light
        document.documentElement.classList.toggle('light', !isDark);

        // Met à jour le bouton de changement de thème
        if (themeToggle)
        {
            themeToggle.checked = isDark;
        }

        // Conserve le choix dans le navigateur
        localStorage.setItem('theme', theme);
    }

    // Applique la préférence enregistrée dans la base de données
    applyTheme(preferredTheme);

    // Écoute les changements du système d'exploitation
    systemTheme.addEventListener('change', () => {

        // Actualise le thème uniquement si le mode système est sélectionné
        if (preferredTheme === 'system') 
        {
            applyTheme('system');
        }

    });

    // =====================================================
    // ENREGISTRER LE THÈME DANS LA BASE DE DONNÉES
    // =====================================================

    // Fonction qui sauvegarde le thème de l'utilisateur
    async function saveThemePreference(theme) 
    {
        // Récupérer le jeton CSRF depuis le layout
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

        // Vérifier la présence du jeton
        if (!csrfToken) 
        {
            console.error('Jeton CSRF introuvable.')
            return;
        }

        try 
        {
            // Envoyer le nouveau thème au serveur
            const result = await fetch('/dashboard/parametres/preferences/theme', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                    'Accept': 'application/json',
                },

                credentials: 'same-origin',

                body: new URLSearchParams({
                    theme: theme,
                    _csrf: csrfToken,
                }),

            });

            // Vérifier la réponse du serveur
            if (!result.ok) 
            {
                throw new Error(`Erreur HTTP : ${result.status}`);
            }

            const data = await result.json();

            if (!data.success) 
            {
                throw new Error(data.message || 'Enregistrement impossible.');
            }

            console.log('Thème enregistré dans la base de données :', data.theme);

        } 
        catch (error) 
        {
            console.error('Erreur lors de l’enregistrement du thème :', error);
        }
    }

    // Gestion du bouton de changement de thème
    themeToggle?.addEventListener('change', async (e) => {

        // Déterminer le nouveau thème choisi
        const newTheme = e.target.checked ? 'dark' : 'light';

        // Mettre à jour la préférence active
        preferredTheme = newTheme;

        // Appliquer immédiatement le nouveau thème
        applyTheme(newTheme);

        // Enregistrer le nouveau thème dans PostgreSQL
        await saveThemePreference(newTheme);

    });
    

    // =====================================================
    // TOOLTIP SIDEBAR
    // =====================================================

    // Parcourt tous les liens de la sidebar
    sidebarLinks.forEach(link => {

        // Lorsque la souris entre sur un lien
        link.addEventListener('mouseenter', () => {

            // Si la sidebar est ouverte, on ne fait rien
            if (!isSidebarCollapsed) return;

            // Récupère le texte contenu dans l'attribut data-title
            // et l'affiche dans le tooltip
            tooltip.textContent = link.dataset.title || '';

            // Affiche le tooltip
            tooltip.classList.add('show');

        });

        // Lorsque la souris se déplace sur le lien
        link.addEventListener('mousemove', () => {

            // Si la sidebar est ouverte, on ne fait rien
            if (!isSidebarCollapsed) return;

            // Récupère les dimensions et la position du lien
            const rect = link.getBoundingClientRect();

            // Positionne le tooltip à droite du lien
            tooltip.style.left = `${rect.right + 10}px`;

            // Centre verticalement le tooltip par rapport au lien
            tooltip.style.top = `${rect.top + (rect.height / 2) - (tooltip.offsetHeight / 2)}px`;

        });

        // Lorsque la souris quitte le lien
        link.addEventListener('mouseleave', () => {

            // Cache le tooltip
            tooltip.classList.remove('show');

        });

    });

    // =====================================================
    // REDIMENSIONNEMENT
    // =====================================================

     // Écoute le changement de taille de la fenêtre
    window.addEventListener('resize', () => {

        // Si la sidebar ou le fond n'existent pas, on arrête la fonction
        if (!sidebar || !sidebarBackdrop) return;

        // Si la largeur est supérieure ou égale à 1024 pixels
        if (window.innerWidth >= 1024) 
        {

            // Affiche toujours la sidebar
            sidebar.classList.remove('-translate-x-full');

            // Cache le fond sombre
            sidebarBackdrop.classList.add('hidden');

            // Rend également le fond totalement transparent
            sidebarBackdrop.classList.add('opacity-0');

        }

    });

    // =====================================================
    // FILTRES DES STATISTIQUES PAR CATÉGORIE
    // =====================================================
    const statsTabs = document.querySelectorAll('.stats-tab');
    const statCards = document.querySelectorAll('.stat-card');

    statsTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            statsTabs.forEach(t => {
                t.classList.remove('active', 'bg-[#007FFF]', 'text-white', 'shadow-sm');
                t.classList.add('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-300');
            });
            tab.classList.add('active', 'bg-[#007FFF]', 'text-white', 'shadow-sm');
            tab.classList.remove('bg-gray-100', 'dark:bg-gray-700', 'text-gray-600', 'dark:text-gray-300');

            const filter = tab.dataset.filter;
            statCards.forEach(card => {
                if (filter === 'all' || card.dataset.category === filter) {
                    card.style.display = '';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    // =====================================================
    // FILTRE ET RECHERCHE EN DIRECT DANS LE TABLEAU
    // =====================================================
    const tableSearchInput = document.getElementById('agent-table-search');
    const tableStructureFilter = document.getElementById('agent-table-structure-filter');
    const tableRows = document.querySelectorAll('#dashboard-agents-table .agent-row');

    function filterAgentTable() {
        const query = (tableSearchInput?.value || '').toLowerCase().trim();
        const selectedStructure = tableStructureFilter?.value || 'all';

        tableRows.forEach(row => {
            const name = (row.querySelector('.agent-name')?.textContent || '').toLowerCase();
            const role = (row.querySelector('.agent-role')?.textContent || '').toLowerCase();
            const structure = row.dataset.structure || '';

            const matchesQuery = !query || name.includes(query) || role.includes(query);
            const matchesStructure = selectedStructure === 'all' || structure === selectedStructure;

            row.style.display = (matchesQuery && matchesStructure) ? '' : 'none';
        });
    }

    tableSearchInput?.addEventListener('input', filterAgentTable);
    tableStructureFilter?.addEventListener('change', filterAgentTable);

    // =====================================================
    // INITIALISATION DES GRAPHIQUES APEXCHARTS
    // =====================================================
    const chartInstances = [];

    function initDashboardCharts() {
        if (typeof ApexCharts === 'undefined') return;

        const isDark = document.documentElement.classList.contains('dark');
        const themeMode = isDark ? 'dark' : 'light';
        const chartMessages = document.getElementById('dashboard-chart-translations')?.dataset || {};
        const numberLocale = document.documentElement.lang === 'en' ? 'en-US' : 'fr-FR';
        const formatChartCount = (value, singular, plural) => {
            const count = Number(value);
            return `${count.toLocaleString(numberLocale)} ${count === 1 ? singular : plural}`;
        };

        const chartCommon = {
            chart: {
                background: 'transparent',
                toolbar: { show: false },
                fontFamily: 'Poppins, sans-serif'
            },
            theme: { mode: themeMode }
        };


        // ==========================================
        // 1. GENRE & PARITÉ (DONUT DYNAMIQUE)
        // ==========================================
        const genderEl = document.getElementById('chart-gender')

        if (genderEl) 
        {
            // Récupération des données transmises par Edge
            const totalMen = Number(genderEl.dataset.men || 0)
            const totalWomen = Number(genderEl.dataset.women || 0)
            const totalUnknownGender = Number(genderEl.dataset.unknown || 0)

            // Création du graphique Donut
            const chartGender = new ApexCharts(genderEl, {
                ...chartCommon,
                    chart: {
                        ...chartCommon.chart,
                        type: 'donut',
                        height: 280
            },

            // Valeurs réelles provenant de PostgreSQL
            series: [totalMen, totalWomen, totalUnknownGender],
            // Noms des catégories
            labels: [chartMessages.genderMen, chartMessages.genderWomen, chartMessages.genderUnknown],
            // Couleurs des catégories
            colors: ['#007FFF', '#f43f5e', '#9CA3AF'],
            // Légende
            legend: {position: 'bottom', fontSize: '11px'},

            // Pourcentages affichés sur le graphique
            dataLabels: {
                enabled: true,

                style: {
                    fontSize: '11px'
                },

                formatter: function (percentage) {
                    return percentage.toFixed(1) + '%'
                }
            },

            // Affichage du total au centre
            plotOptions: {
                pie: {
                    donut: {
                        size: '65%',

                        labels: {
                            show: true,

                                total: {
                                show: true,
                                label: chartMessages.total,

                                formatter: function (w) {
                                    const total = w.globals.seriesTotals.reduce((sum, value) => sum + value, 0)
                                    return total.toLocaleString(numberLocale)
                                }
                            }
                        }
                    }
                }
            },

            // Supprime les bordures entre les segments
            stroke: {width: 0},
            // Message lorsque les données sont absentes
            noData: {text: chartMessages.noData}

        })

        // Affichage du graphique
        chartGender.render()

        // Enregistrement pour la synchronisation du thème
        chartInstances.push(chartGender)
    }

    // 2. Agents par Structure (barres horizontales)
    const structureEl = document.getElementById('chart-structure')

    if (structureEl) 
    {
        let structures = []

        try 
        {
            structures = JSON.parse(structureEl.dataset.structures || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur de lecture des structures :', error)
        }

       const chartStructure = new ApexCharts(structureEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'bar',
                height: 280,
            },

            colors: ['#8B5CF6'],

            series: [
                {
                    name: chartMessages.agentSeries,
                    data: structures.map((structure) => structure.total),
                },
            ],

            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 5,
                    barHeight: '60%',
                },
            },

            xaxis: {
                categories: structures.map((structure) => structure.name),
                min: 0,
                labels: {
                    style: {
                        fontSize: '11px',
                    },
                },
            },

            dataLabels: {
                enabled: true,
            },

            legend: {
                show: false,
            },

            noData: {
                text: chartMessages.noData,
            },
        })

        chartStructure.render()
        chartInstances.push(chartStructure)
    }

    // 3. Agents par Province (barres verticales)
    const provinceEl = document.getElementById('chart-province')

    if (provinceEl) 
    {
        let provinces = []

        // Récupérer les données envoyées par Edge
        try 
        {
            provinces = JSON.parse(provinceEl.dataset.provinces || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des provinces :',error)
        }

        // Extraire les noms et les effectifs
        const provinceNames = provinces.map((province) => province.name)

        const provinceTotals = provinces.map((province) => province.total)

        // Créer le graphique
        const chartProvince = new ApexCharts(provinceEl, {
            ...chartCommon,

            chart: {
                ...chartCommon.chart,
                type: 'bar',
                height: 280,
            },

            // Couleur propre au graphique géographique
            colors: ['#10B981'],

            series: [
                {
                    name: chartMessages.agentSeries,
                    data: provinceTotals,
                },
            ],

            plotOptions: {
                bar: {
                    horizontal: false,
                    borderRadius: 4,
                    columnWidth: '55%',
                },
            },

            xaxis: {
                categories: provinceNames,

                labels: {
                    rotate: -45,
                    rotateAlways: false,
                    trim: true,
                    style: {
                        fontSize: '10px',
                    },
                },
            },

            yaxis: {
                min: 0,
                forceNiceScale: true,

                labels: {
                    style: {
                        fontSize: '11px',
                    },
                },
            },

            dataLabels: {
                enabled: true,
                style: {
                    fontSize: '10px',
                },
            },

            legend: {
                show: false,
            },

            noData: {
                text: chartMessages.noData,
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.agentSingular, chartMessages.agentPlural)
                    },
                },
            },
        })

        chartProvince.render()
        // Permet de gérer le mode sombre avec les autres graphiques
        chartInstances.push(chartProvince)
    }

    // 4. Progression des évaluations (courbe avec aire)
    const evaluationEl = document.getElementById('chart-evaluations')

    if (evaluationEl) 
    {
        let evaluations = []
        
        // Récupérer les données envoyées par Edge
        try 
        {
            evaluations = JSON.parse(evaluationEl.dataset.evaluations || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des évaluations :', error)
        }

        // Préparer les mois et les effectifs
        const evaluationMonths = evaluations.map((item) => item.month)

        const evaluationTotals = evaluations.map((item) => item.total)

        // Créer le graphique
        const chartEvaluations = new ApexCharts(evaluationEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'area',
                height: 280,
                toolbar: {
                    show: false,
                },
                zoom: {
                    enabled: false,
                },
            },

            // Couleur propre au graphique des évaluations
            colors: ['#A855F7'],

            series: [
                {
                    name: chartMessages.evaluationSeries,
                    data: evaluationTotals,
                },
            ],

            xaxis: {
                categories: evaluationMonths,

                labels: {
                    style: {
                        fontSize: '10px',
                    },
                },
            },

            yaxis: {
                min: 0,
                forceNiceScale: true,

                labels: {
                    formatter: function (value) {
                        return Math.round(value).toString()
                    },
                },
            },

            stroke: {
                curve: 'smooth',
                width: 3,
            },

            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.4,
                    opacityTo: 0.05,
                    stops: [0, 90, 100],
                },
            },

            markers: {
                size: 4,
                hover: {
                    size: 6,
                },
            },

            dataLabels: {
                enabled: false,
            },

            grid: {
                borderColor: '#e5e7eb',
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.evaluationSingular, chartMessages.evaluationPlural)
                    },
                },
            },

            noData: {
                text: chartMessages.noData,
            },
        })

        chartEvaluations.render()

        // Prendre en charge le changement de thème
        chartInstances.push(chartEvaluations)
    }

    // 5. Répartition des agents par grade (Donut)
    const gradesEl = document.getElementById('chart-grades')

    if (gradesEl) 
    {
        let grades = []
        
        try 
        {
            grades = JSON.parse(gradesEl.dataset.grades || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des grades :', error)
        }

        const gradeNames = grades.map(grade => grade.name)
        const gradeTotals = grades.map(grade => grade.total)

        const chartGrades = new ApexCharts(gradesEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'donut',
                height: 280,
            },

            series: gradeTotals,

            labels: gradeNames,

            colors: [
                '#F59E0B',
                '#3B82F6',
                '#10B981',
                '#8B5CF6',
                '#EC4899',
                '#06B6D4',
            ],

            legend: {
                position: 'bottom',
                fontSize: '11px',
                labels: {
                    colors: themeMode === 'dark' ? '#D1D5DB' : '#374151'
                }
            },

            dataLabels: {
                enabled: true,
                formatter: function (value) {
                    return value.toFixed(1) + '%'
                }
            },

            plotOptions: {
                pie: {
                    donut: {
                        size: '65%',
                        labels: {
                            show: true,

                            total: {
                                show: true,
                                label: chartMessages.totalAgents,
                                formatter: function (w) {
                                    return w.globals.seriesTotals
                                        .reduce((a, b) => a + b, 0)
                                }
                            }
                        }
                    }
                }
            },

            stroke: {
                show: false
            },

            noData: {
                text: chartMessages.noData
            }
        })

        chartGrades.render()

        chartInstances.push(chartGrades)
    }

    // 6. Domaines d'expertise (Barres horizontales)
    const expertiseEl = document.getElementById('chart-expertise')
    
    if (expertiseEl) 
    {
        let expertise = []
        
        try 
        {
            expertise = JSON.parse(expertiseEl.dataset.expertise || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des domaines d expertise :', error)
        }

        const expertiseNames = expertise.map(item => item.name)
        const expertiseTotals = expertise.map(item => item.total)

        const chartExpertise = new ApexCharts(expertiseEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'bar',
                height: Math.max(250, expertise.length * 45),
                toolbar: {
                    show: false
                }
            },

            series: [{
                name: chartMessages.expertiseAgentSeries,
                data: expertiseTotals
            }],

            colors: ['#14B8A6'],

            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 5,
                    barHeight: '60%',
                    distributed: false
                }
            },

            xaxis: {
                categories: expertiseNames,

                labels: {
                    style: {
                        fontSize: '10px'
                    }
                },

                min: 0
            },

            yaxis: {
                labels: {
                    style: {
                        fontSize: '11px'
                    }
                }
            },

            dataLabels: {
                enabled: true,
                formatter: function (value) {
                    return value
                }
            },

            grid: {
                borderColor: '#e5e7eb'
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.agentSingular, chartMessages.agentPlural)
                    }
                }
            },

            noData: {
                text: chartMessages.noData
            }

        })

        chartExpertise.render()

        chartInstances.push(chartExpertise)
    }

    // 7. Langues les plus pratiquées (Barres horizontales)
    const languagesEl = document.getElementById('chart-languages')
    
    if (languagesEl) 
    {
        let languages = []
        
        try {
            languages = JSON.parse(languagesEl.dataset.languages || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des langues :', error)
        }

        const languageNames = languages.map(item => item.name)
        const languageTotals = languages.map(item => item.total)

        const chartLanguages = new ApexCharts(languagesEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'bar',
                height: Math.max(250, languages.length * 45),
                toolbar: {
                    show: false
                }
            },

            series: [{
                name: chartMessages.agentSeries,
                data: languageTotals
            }],

            colors: ['#6366F1'],

            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 5,
                    barHeight: '60%'
                }
            },

            xaxis: {
                categories: languageNames,

                labels: {
                    style: {
                        fontSize: '10px'
                    }
                },

                min: 0
            },

            yaxis: {
                labels: {
                    style: {
                        fontSize: '11px'
                    }
                }
            },

            dataLabels: {
                enabled: true,
                formatter: function (value) {
                    return value
                }
            },

            grid: {
                borderColor: '#e5e7eb'
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.agentSingular, chartMessages.agentPlural)
                    }
                }
            },

            noData: {
                text: chartMessages.noData
            }

        })

        chartLanguages.render()

        chartInstances.push(chartLanguages)
    }

    // 8. Missions & Destinations (Barres horizontales)
    const travelEl = document.getElementById('chart-travel')
    
    if (travelEl) 
    {
        let travel = []

        try 
        {
            travel = JSON.parse(travelEl.dataset.travel || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des destinations :', error)
        }

        const countryNames = travel.map(item => item.name)
        const countryTotals = travel.map(item => item.total)

        const chartTravel = new ApexCharts(travelEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'bar',
                height: Math.max(250, travel.length * 45),
                toolbar: {
                    show: false
                }
            },

            series: [{
                name: chartMessages.travelSeries,
                data: countryTotals
            }],

            colors: ['#F43F5E'],

            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 5,
                    barHeight: '60%'
                }
            },

            xaxis: {
                categories: countryNames,

                labels: {
                    style: {
                        fontSize: '10px'
                    }
                },

                min: 0
            },

            yaxis: {
                labels: {
                    style: {
                        fontSize: '11px'
                    }
                }
            },

            dataLabels: {
                enabled: true,
                formatter: function (value) {
                    return value
                }
            },

            grid: {
                borderColor: '#e5e7eb'
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.travelSingular, chartMessages.travelPlural)
                    }
                }
            },

            noData: {
                text: chartMessages.noData
            }

        })

        chartTravel.render()

        chartInstances.push(chartTravel)
    }

    // 9. Formations Continues (Area)
    // 9. Évolution des participations aux formations (Aire)
    const trainingsEl = document.getElementById('chart-trainings')
    
    if (trainingsEl) 
    {
        let trainings = []
        
        try 
        {
            trainings = JSON.parse(trainingsEl.dataset.trainings || '[]')
        } 
        catch (error) 
        {
            console.error('Erreur lors du chargement des formations :', error)
        }

        const trainingYears = trainings.map(item => item.year)
        const trainingTotals = trainings.map(item => item.total)

        const chartTrainings = new ApexCharts(trainingsEl, {
            ...chartCommon,
            chart: {
                ...chartCommon.chart,
                type: 'area',
                height: 280,
                toolbar: {
                    show: false
                },
                zoom: {
                    enabled: false
                }
            },

            series: [{
                name: chartMessages.trainingSeries,
                data: trainingTotals
            }],

            colors: ['#10B981'],

            xaxis: {
                categories: trainingYears,
                labels: {
                    style: {
                        fontSize: '11px'
                    }
                }
            },

            yaxis: {
                min: 0,
                forceNiceScale: true,
                labels: {
                    formatter: function (value) {
                        return Math.round(value)
                    }
                }
            },

            stroke: {
                curve: 'smooth',
                width: 3
            },

            fill: {
                type: 'gradient',
                gradient: {
                    shadeIntensity: 1,
                    opacityFrom: 0.4,
                    opacityTo: 0.05,
                    stops: [0, 90, 100]
                }
            },

            markers: {
                size: 4,
                hover: {
                    size: 6
                }
            },

            dataLabels: {
                enabled: false
            },

            grid: {
                borderColor: '#e5e7eb'
            },

            tooltip: {
                y: {
                    formatter: function (value) {
                        return formatChartCount(value, chartMessages.trainingSingular, chartMessages.trainingPlural)
                    }
                }
            },

            noData: {
                text: chartMessages.noData
            }

            })

        chartTrainings.render()

        chartInstances.push(chartTrainings)
    }
   
}

    
    // =====================================================
    // SYNCHRONISATION DU THÈME AVEC APEXCHARTS
    // =====================================================
    function updateChartsTheme(isDark) 
    {

        chartInstances.forEach(chart => 
        {
            try 
            {
                chart.updateOptions({
                    theme: {
                        mode: isDark ? 'dark' : 'light'
                    },
                    grid: {
                        borderColor: isDark ? '#374151' : '#f1f5f9'
                    }
                });
            } 
            catch (error) 
            {
                console.error('Erreur de mise à jour du thème du graphique :', error);
            }
        });

    }

    // Synchronisation lorsque l'utilisateur utilise le bouton
    themeToggle?.addEventListener('change', (e) => {
        updateChartsTheme(e.target.checked);
    });

    // Synchronisation lorsque le thème du système change
    systemTheme.addEventListener('change', (e) => {

        if (preferredTheme === 'system') {
            updateChartsTheme(e.matches);
        }

    });

    // Lancement de l'initialisation des graphiques
    initDashboardCharts();


    // =====================================================
    // MODE CONSULTATION ET RECHERCHE AUTOMATIQUE
    // =====================================================
    function initializeSearchView() 
    {
        // Récupérer les éléments nécessaires
        const toggleView = document.getElementById('toggleView')
        const searchInput = document.getElementById('search')

        // Récupérer toutes les sections à masquer
        const secondarySections = document.querySelectorAll('.dashboard-secondary-section')

        // Vérifier que les sections existent
        if (!secondarySections.length) return

        // Récupérer les éléments du bouton
        const iconConsultation = document.getElementById('iconConsultation')
        const iconNormal = document.getElementById('iconNormal')
        const text = document.getElementById('textToggleView')

        // Restaurer le mode consultation manuel
        let manualMode = localStorage.getItem('searchView') === 'active'

        // Fonction centrale de gestion de l'affichage
        function updateDashboardView() 
        {
            // Vérifier si une recherche est en cours
            const hasSearch = searchInput ? searchInput.value.trim().length > 0 : false

            // Masquer si le mode manuel ou la recherche est actif
            const shouldHide = manualMode || hasSearch

            // Masquer ou afficher les sections
            secondarySections.forEach(section => {
                section.classList.toggle('hidden', shouldHide)
            })

            // Actualiser le bouton
            if (toggleView && text) 
            {
                // Afficher ou masquer les images Flaticon
                iconConsultation?.classList.toggle('hidden', shouldHide)

                iconNormal?.classList.toggle('hidden', !shouldHide)

                // Modifier le texte du bouton avec la langue active
                const normalLabel = toggleView.dataset.normalLabel || 'Mode normal'
                const consultationLabel = toggleView.dataset.consultationLabel || 'Mode consultation'
                text.textContent = shouldHide ? normalLabel : consultationLabel

                // Actualiser l'état du bouton
                toggleView.setAttribute('aria-pressed', String(shouldHide))
            }
        }

        // Écouter le bouton Mode consultation
        if (toggleView) 
        {
            toggleView.addEventListener('click', function () {
                manualMode = !manualMode

                localStorage.setItem('searchView', manualMode ? 'active' : 'inactive')

                updateDashboardView()
            })
        }

        // Détecter automatiquement la recherche
        if (searchInput) 
        {
            searchInput.addEventListener('input', function () {

                updateDashboardView()
            })
        }

        // Restaurer l'affichage au chargement
        updateDashboardView()
    }

    // Initialiser lorsque le DOM est disponible
    if (document.readyState === 'loading') {

        document.addEventListener('DOMContentLoaded', initializeSearchView)

    } 
    else
    {

        initializeSearchView()
    }

});
