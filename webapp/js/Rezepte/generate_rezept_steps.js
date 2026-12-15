// Schritt-Ansicht: schritt.html?id=apfelkuchen&schritt=1

async function init() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (!id) {
        document.querySelector("#rezept-titel").textContent = "Kein Rezept ausgewählt";
        return;
    }

    const response = await fetch(`/webapp/content/rezepte/${id}.json`);
    const recipe = await response.json();

    const steps = recipe["steps"];
    const anzahl = steps.length;

    // Schrittnummer aus der URL, begrenzt auf 1 bis anzahl
    let schritt = parseInt(params.get("schritt") ?? "1", 10);
    if (Number.isNaN(schritt)) schritt = 1;
    schritt = Math.min(Math.max(schritt, 1), anzahl);

    const aktuell = steps[schritt - 1];

    document.title = `${recipe["title"]} – Schritt ${schritt}`;
    document.querySelector("#rezept-titel").textContent = recipe["title"];
    document.querySelector("#schritt-text").textContent = aktuell.text;

    // Bild: nur anzeigen, wenn der Schritt eins hat
    const bild = document.querySelector("#schritt-bild");
    if (aktuell.image) {
        bild.src = aktuell.image;
    } else {
        bild.remove();
    }

    // Fortschrittspunkte
    const punkte = document.querySelector("#punkte");
    for (let i = 1; i <= anzahl; i++) {
        const punkt = document.createElement("span");
        punkt.className = "punkt" + (i <= schritt ? " aktiv" : "");
        punkte.append(punkt);
    }

    // Pfeile
    const zurueck = document.querySelector("#zurueck");
    const weiter = document.querySelector("#weiter");

    if (schritt > 1) {
        zurueck.href = `rezept_steps.html?id=${id}&schritt=${schritt - 1}`;
    } else {
        zurueck.href = `rezept_overview.html?id=${id}`; // zurück zur Übersicht
    }

    if (schritt < anzahl) {
        weiter.href = `rezept_steps.html?id=${id}&schritt=${schritt + 1}`;
    } else {
        weiter.href = "Index_Rezept.html"; // letzter Schritt: zurück zur Startseite
        weiter.textContent = "✓";
    }
}

init();
