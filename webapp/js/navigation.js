// Schwebende Früchte-Navigation. Auf jeder Seite einbinden, die <nav class="nav"> hat.
// Pfade sind relativ zu public/ (dort liegen die Unterseiten).
const NAV_ITEMS = [
    { label: 'Startseite',         href: '../index.html',        icon: '../assets/icons/home.svg' },
    { label: 'Kalender',           href: 'kalender.html',        icon: '../assets/icons/calendar.svg' },
    { label: 'Foodguide',          href: 'foodguide.html',       icon: '../assets/icons/foodReview.svg' },
    { label: 'Rezepte',            href: 'Rezepte/Index_Rezept.html',      icon: '../assets/icons/recipes.svg' },
    { label: 'Hinter der Kulisse', href: 'hinterKulisse.html',   icon: '../assets/icons/behindTheScenes.svg' },
];

const nav = document.querySelector('nav.nav');
if (nav) {
    const current = location.pathname;
    for (const item of NAV_ITEMS) {
        const a = document.createElement('a');
        a.className = 'nav-item';
        a.href = item.href;
        a.setAttribute('aria-label', item.label);
        // Unterseiten der Kulisse (hinterKulisse-artikel.html) zählen mit
        const page = item.href.split('/').pop().replace('.html', '');
        if (current.includes(page)) a.setAttribute('aria-current', 'page');

        const img = document.createElement('img');
        img.src = item.icon;
        img.alt = '';
        a.appendChild(img);
        nav.appendChild(a);
    }
}