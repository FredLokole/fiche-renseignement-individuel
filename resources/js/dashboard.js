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
    // MODE SOMBRE
    // =====================================================

    // Fonction qui applique le thème clair ou sombre
    function applyTheme(isDark) {

        // Ajoute ou retire la classe "dark" sur la balise <html>
        document.documentElement.classList.toggle('dark', isDark);

        // Ajoute ou retire la classe "light"
        document.documentElement.classList.toggle('light', !isDark);

        // Met à jour l'état du bouton (switch)
        if (themeToggle) 
        {
            themeToggle.checked = isDark;
        }

        // Enregistre le thème choisi dans le navigateur
        localStorage.setItem('theme', isDark ? 'dark' : 'light');

    }

    // Récupère le thème enregistré dans le navigateur (si l'utilisateur a déjà choisi un thème)
    const savedTheme = localStorage.getItem('theme');

    // Vérifie si le système d'exploitation est en mode sombre
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Applique le thème
    applyTheme(
        // Si un thème est enregistré, on l'utilise
        savedTheme
            // Vérifie s'il est "dark"
            ? savedTheme === 'dark'
            // Sinon utilise le thème du système
            : prefersDark
    );

    // Lorsque l'utilisateur change le switch
    themeToggle?.addEventListener('change', (e) => {

        // Applique immédiatement le thème sélectionné
        applyTheme(e.target.checked);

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

        const chartCommon = {
            chart: {
                background: 'transparent',
                toolbar: { show: false },
                fontFamily: 'Poppins, sans-serif'
            },
            theme: { mode: themeMode }
        };

        // 1. Genre (Donut)
        const genderEl = document.getElementById('chart-gender');
        if (genderEl) {
            const chartGender = new ApexCharts(genderEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'donut', height: 220 },
                series: [724, 524],
                labels: ['Hommes (58%)', 'Femmes (42%)'],
                colors: ['#007FFF', '#f43f5e'],
                legend: { position: 'bottom', fontSize: '11px' },
                dataLabels: { enabled: true, style: { fontSize: '11px' } },
                stroke: { width: 0 }
            });
            chartGender.render();
            chartInstances.push(chartGender);
        }

        // 2. Structure (Horizontal Bar)
        const structureEl = document.getElementById('chart-structure');
        if (structureEl) {
            const chartStructure = new ApexCharts(structureEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'bar', height: 220 },
                plotOptions: {
                    bar: { horizontal: true, borderRadius: 6, barHeight: '55%' }
                },
                series: [{ name: 'Agents', data: [320, 245, 180, 140, 110] }],
                xaxis: { categories: ['DSI', 'Finance', 'RH', 'Secrétariat', 'Comms'] },
                colors: ['#6366f1'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartStructure.render();
            chartInstances.push(chartStructure);
        }

        // 3. Province (Bar)
        const provinceEl = document.getElementById('chart-province');
        if (provinceEl) {
            const chartProvince = new ApexCharts(provinceEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'bar', height: 220 },
                plotOptions: {
                    bar: { borderRadius: 5, columnWidth: '50%' }
                },
                series: [{ name: 'Effectif', data: [480, 260, 190, 130, 95, 93] }],
                xaxis: { categories: ['Kinshasa', 'H-Katanga', 'K-Central', 'N-Kivu', 'Tshopo', 'Lualaba'] },
                colors: ['#10b981'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartProvince.render();
            chartInstances.push(chartProvince);
        }

        // 4. Evaluations Progression (Area)
        const evalEl = document.getElementById('chart-evaluations');
        if (evalEl) {
            const chartEval = new ApexCharts(evalEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'area', height: 220 },
                stroke: { curve: 'smooth', width: 2.5 },
                fill: {
                    type: 'gradient',
                    gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 90, 100] }
                },
                series: [{ name: 'Évaluations', data: [45, 82, 140, 220, 390, 560, 720, 892] }],
                xaxis: { categories: ['Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'] },
                colors: ['#8b5cf6'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartEval.render();
            chartInstances.push(chartEval);
        }

        // 5. Grades (Donut)
        const gradeEl = document.getElementById('chart-grades');
        if (gradeEl) {
            const chartGrade = new ApexCharts(gradeEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'donut', height: 220 },
                series: [120, 280, 390, 250, 208],
                labels: ['Grade A1', 'Grade A2', 'Grade A3', 'Grade B1', 'Grade B2'],
                colors: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4'],
                legend: { position: 'bottom', fontSize: '10px' },
                dataLabels: { enabled: false },
                stroke: { width: 0 }
            });
            chartGrade.render();
            chartInstances.push(chartGrade);
        }

        // 6. Domaines d'Expertise (Bar)
        const expertiseEl = document.getElementById('chart-expertise');
        if (expertiseEl) {
            const chartExpertise = new ApexCharts(expertiseEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'bar', height: 220 },
                plotOptions: { bar: { horizontal: true, borderRadius: 5, barHeight: '50%' } },
                series: [{ name: 'Experts', data: [94, 78, 62, 55, 48] }],
                xaxis: { categories: ['Informatique', 'Gestion RH', 'Comptabilité', 'Droit', 'Logistique'] },
                colors: ['#14b8a6'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartExpertise.render();
            chartInstances.push(chartExpertise);
        }

        // 7. Langues (Bar)
        const langEl = document.getElementById('chart-languages');
        if (langEl) {
            const chartLang = new ApexCharts(langEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'bar', height: 220 },
                plotOptions: { bar: { borderRadius: 5, columnWidth: '50%' } },
                series: [{ name: 'Locuteurs', data: [1248, 980, 640, 410, 350] }],
                xaxis: { categories: ['Français', 'Lingala', 'Swahili', 'Tshiluba', 'Anglais'] },
                colors: ['#0ea5e9'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartLang.render();
            chartInstances.push(chartLang);
        }

        // 8. Missions & Voyages (Bar)
        const travelEl = document.getElementById('chart-travel');
        if (travelEl) {
            const chartTravel = new ApexCharts(travelEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'bar', height: 220 },
                plotOptions: { bar: { horizontal: true, borderRadius: 5, barHeight: '50%' } },
                series: [{ name: 'Missions', data: [450, 85, 62, 48, 36] }],
                xaxis: { categories: ['RDC (Int.)', 'France', 'Belgique', 'Afrique du Sud', 'Kenya'] },
                colors: ['#f43f5e'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartTravel.render();
            chartInstances.push(chartTravel);
        }

        // 9. Formations Continues (Area)
        const trainEl = document.getElementById('chart-trainings');
        if (trainEl) {
            const chartTrain = new ApexCharts(trainEl, {
                ...chartCommon,
                chart: { ...chartCommon.chart, type: 'area', height: 220 },
                stroke: { curve: 'smooth', width: 2.5 },
                fill: {
                    type: 'gradient',
                    gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [0, 90, 100] }
                },
                series: [{ name: 'Agents Formés', data: [12, 28, 45, 67, 98, 122, 140, 156] }],
                xaxis: { categories: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août'] },
                colors: ['#10b981'],
                dataLabels: { enabled: false },
                grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
            });
            chartTrain.render();
            chartInstances.push(chartTrain);
        }
    }

    // Synchronisation du thème sombre avec ApexCharts
    themeToggle?.addEventListener('change', (e) => {
        const isDark = e.target.checked;
        chartInstances.forEach(chart => {
            try {
                chart.updateOptions({
                    theme: { mode: isDark ? 'dark' : 'light' },
                    grid: { borderColor: isDark ? '#374151' : '#f1f5f9' }
                });
            } catch (_) {}
        });
    });

    // Lancement de l'initialisation des graphiques
    initDashboardCharts();

});
