// Filtert die Artikelliste nach Titel und Teaser, während getippt wird
const input = document.querySelector("#article-search");
const cards = document.querySelectorAll("#article-list .article-card");
const hint = document.querySelector("#empty-hint");

input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    let visible = 0;
    for (const card of cards) {
        const match = card.textContent.toLowerCase().includes(query);
        card.hidden = !match;
        if (match) visible++;
    }
    hint.hidden = visible > 0;
});