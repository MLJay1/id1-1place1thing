// Rezepte-Startseite: lädt rezepte.json, dann jedes Rezept, und baut Filter + Karten.

let alleRezepte = [];
let suchtext = "";
let aktiveKategorie = null;   // null = alle

async function init() {
    const response = await fetch("/webapp/content/rezepte.json");
    const content = await response.json();

    document.querySelector("#header").textContent = content["title"];

    // Alle Rezepte parallel laden; die ID ist der Dateiname ohne ".json"
    alleRezepte = await Promise.all(
        content["recipes"].map(async (id) => {
            const r = await fetch(`/webapp/content/rezepte/${id}.json`);
            const recipe = await r.json();
            return { id, ...recipe };
        })
    );

    zeigeFilter(content["categories"] ?? []);
    aktualisiere();

    // Suche: filtert nach Titel
    document.querySelector("#suche").addEventListener("input", (event) => {
        suchtext = event.target.value.toLowerCase().trim();
        aktualisiere();
    });
}

// Kreise oben: ein Klick aktiviert die Kategorie, ein zweiter hebt sie wieder auf
function zeigeFilter(kategorien) {
    const liste = document.querySelector("#filter-list");

    for (const kategorie of kategorien) {
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "filter";
        button.dataset.category = kategorie["id"];
        button.setAttribute("aria-pressed", "false");

        const icon = document.createElement("span");
        icon.className = "filter-icon";
        if (kategorie["icon"]) {
            const img = document.createElement("img");
            img.src = kategorie["icon"];
            img.alt = "";
            icon.append(img);
        }
        button.append(icon, kategorie["label"]);

        button.addEventListener("click", () => {
            aktiveKategorie = aktiveKategorie === kategorie["id"] ? null : kategorie["id"];
            for (const b of liste.querySelectorAll(".filter")) {
                b.setAttribute("aria-pressed", String(b.dataset.category === aktiveKategorie));
            }
            aktualisiere();
        });

        li.append(button);
        liste.append(li);
    }
}

function aktualisiere() {
    const treffer = alleRezepte.filter((r) =>
        r["title"].toLowerCase().includes(suchtext) &&
        (aktiveKategorie === null || r["category"] === aktiveKategorie)
    );
    zeigeRezepte(treffer);
}

function zeigeRezepte(rezepte) {
    const liste = document.querySelector("#rezept-list");
    liste.innerHTML = "";

    for (const recipe of rezepte) {
        const li = document.createElement("li");
        li.className = "recipe-card";

        const media = document.createElement("div");
        media.className = "media";
        if (recipe["title-picture"]) {
            const img = document.createElement("img");
            img.src = recipe["title-picture"];
            img.alt = "";
            media.append(img);
        }

        const title = document.createElement("h2");
        title.textContent = recipe["title"];

        const desc = document.createElement("p");
        desc.textContent = recipe["description"];

        const dauer = document.createElement("span");
        dauer.className = "recipe-meta";
        dauer.textContent = `Dauer: ${recipe["duration"]}`;

        const link = document.createElement("a");
        link.className = "recipe-button";
        link.href = `rezept_overview.html?id=${recipe.id}`;
        link.textContent = "Zum Rezept";

        li.append(media, title, desc, dauer, link);
        liste.append(li);
    }

    if (rezepte.length === 0) {
        const leer = document.createElement("li");
        leer.className = "recipe-empty";
        leer.textContent = "Keine Rezepte gefunden.";
        liste.append(leer);
    }
}

init();
