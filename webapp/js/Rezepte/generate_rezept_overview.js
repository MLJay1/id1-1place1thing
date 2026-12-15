// Übersichtsseite eines Rezepts: rezept.html?id=apfelkuchen

async function init() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) {
        document.querySelector("#titel").textContent = "Kein Rezept ausgewählt";
        return;
    }

    const response = await fetch(`/webapp/content/rezepte/${id}.json`);
    const recipe = await response.json();

    document.title = recipe["title"];
    // Ohne Bild bleibt der gelbe Kasten als Platzhalter stehen
    if (recipe["title-picture"]) {
        const titelbild = document.querySelector("#titelbild");
        titelbild.src = recipe["title-picture"];
        titelbild.alt = recipe["title"];
    }
    document.querySelector("#titel").textContent = recipe["title"];
    document.querySelector("#beschreibung").textContent = recipe["description"];
    document.querySelector("#dauer").textContent = recipe["duration"];
    document.querySelector("#schwierigkeit").textContent = recipe["difficulty"];

    // Zutaten: funktioniert mit einem Eintrag pro Zutat
    // und auch mit einem langen String, der mit \n getrennt ist.
    const zutaten = recipe["ingredients"]
        .flatMap((eintrag) => eintrag.split("\n"))
        .map((z) => z.trim())
        .filter((z) => z.length > 0);

    const zutatenListe = document.querySelector("#zutaten");
    for (const zutat of zutaten) {
        const li = document.createElement("li");
        li.textContent = zutat;
        zutatenListe.append(li);
    }

    // Anleitung: alle Schritte als nummerierte Liste
    const anleitung = document.querySelector("#anleitung");
    for (const step of recipe["steps"]) {
        const li = document.createElement("li");
        li.textContent = step.text;
        anleitung.append(li);
    }

    document
        .querySelector("#start")
        .setAttribute("href", `rezept_steps.html?id=${id}&schritt=1`);
}

init();
