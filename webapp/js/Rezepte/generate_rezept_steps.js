// Schritt-Ansicht: rezept_steps.html?id=apfelkuchen&schritt=1
// Blättern per Pfeil, Pfeiltaste oder Wischen, ohne die Seite neu zu laden.

const PFAD_WEITER = "m9 5 7 7-7 7";
const PFAD_FERTIG = "m5 12 5 5 9-10";   // Häkchen beim letzten Schritt
const WISCH_MINDESTWEG = 50;            // px, ab dann zählt eine Wischgeste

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

    const titel = document.querySelector("#rezept-titel");
    const text = document.querySelector("#schritt-text");
    const bild = document.querySelector("#schritt-bild");
    const punkte = document.querySelector("#punkte");
    const zurueck = document.querySelector("#zurueck");
    const weiter = document.querySelector("#weiter");
    const weiterIcon = document.querySelector("#weiter-icon");

    titel.textContent = recipe["title"];

    // Fortschrittspunkte einmal anlegen, danach nur Klassen umschalten
    for (let i = 0; i < anzahl; i++) {
        const punkt = document.createElement("span");
        punkt.className = "step-dot";
        punkte.append(punkt);
    }

    // Bild: das des Schritts, sonst das Titelbild, sonst bleibt der gelbe Kasten
    bild.addEventListener("error", () => {
        if (recipe["title-picture"] && bild.getAttribute("src") !== recipe["title-picture"]) {
            bild.src = recipe["title-picture"];
        } else {
            bild.removeAttribute("src");
        }
    });

    function zeige(richtung) {
        const aktuell = steps[schritt - 1];

        document.title = `${recipe["title"]} – Schritt ${schritt}`;
        history.replaceState(null, "", `rezept_steps.html?id=${id}&schritt=${schritt}`);

        text.textContent = aktuell.text.trim();
        text.classList.remove("is-entering-next", "is-entering-prev");
        if (richtung) {
            void text.offsetWidth;   // Animation neu starten
            text.classList.add(`is-entering-${richtung}`);
        }

        const quelle = aktuell.image || recipe["title-picture"];
        if (quelle) bild.src = quelle; else bild.removeAttribute("src");

        punkte.querySelectorAll(".step-dot").forEach((punkt, i) => {
            punkt.classList.toggle("is-done", i < schritt - 1);
            punkt.classList.toggle("is-current", i === schritt - 1);
        });

        const letzter = schritt === anzahl;
        zurueck.setAttribute("aria-label", schritt === 1 ? "Zurück zur Übersicht" : "Vorheriger Schritt");
        weiter.setAttribute("aria-label", letzter ? "Fertig" : "Nächster Schritt");
        weiterIcon.setAttribute("d", letzter ? PFAD_FERTIG : PFAD_WEITER);
    }

    function vor() {
        if (schritt < anzahl) {
            schritt++;
            zeige("next");
        } else {
            window.location.href = "Index_Rezept.html";   // fertig: zurück zur Startseite
        }
    }

    function rueck() {
        if (schritt > 1) {
            schritt--;
            zeige("prev");
        } else {
            window.location.href = `rezept_overview.html?id=${id}`;
        }
    }

    zurueck.addEventListener("click", rueck);
    weiter.addEventListener("click", vor);

    document.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") vor();
        if (event.key === "ArrowLeft") rueck();
    });

    // Wischen: links = weiter, rechts = zurück. Auf der ganzen Seite, nur waagerecht.
    let startX = null;
    let startY = null;
    document.addEventListener("touchstart", (event) => {
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
    }, { passive: true });

    document.addEventListener("touchend", (event) => {
        if (startX === null) return;
        const dx = event.changedTouches[0].clientX - startX;
        const dy = event.changedTouches[0].clientY - startY;
        startX = null;
        if (Math.abs(dx) < WISCH_MINDESTWEG || Math.abs(dx) < Math.abs(dy)) return;
        if (dx < 0) vor(); else rueck();
    }, { passive: true });

    zeige(null);
}

init();
