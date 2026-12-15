// Startseite: lädt rezepte.json, dann jedes Rezept, und baut die Karten.

let alleRezepte = [];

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

    zeigeRezepte(alleRezepte);

    // Suche: filtert nach Titel
    document.querySelector("#suche").addEventListener("input", (event) => {
        const suchtext = event.target.value.toLowerCase().trim();
        const treffer = alleRezepte.filter((r) =>
            r["title"].toLowerCase().includes(suchtext)
        );
        zeigeRezepte(treffer);
    });
}

function zeigeRezepte(rezepte) {
    const liste = document.querySelector("#rezept-list");
    liste.innerHTML = "";

    for (const recipe of rezepte) {
        const card = document.createElement("wa-card");
        card.className = "card-overview";

        const img = document.createElement("img");
        img.slot = "media";
        img.src = recipe["title-picture"];
        img.alt = recipe["title"];
        card.append(img);

        const title = document.createElement("strong");
        title.textContent = recipe["title"];
        card.append(title);

        const desc = document.createElement("p");
        desc.textContent = recipe["description"];
        card.append(desc);

        const dauer = document.createElement("small");
        dauer.textContent = `Dauer: ${recipe["duration"]}`;
        card.append(dauer);

        const button = document.createElement("wa-button");
        button.slot = "footer";
        button.setAttribute("variant", "brand");
        button.setAttribute("pill", "");
        button.setAttribute("href", `rezept_overview.html?id=${recipe.id}`);
        button.textContent = "Zum Rezept";
        card.append(button);

        liste.append(card);
    }

    if (rezepte.length === 0) {
        liste.textContent = "Keine Rezepte gefunden.";
    }
}

init();
