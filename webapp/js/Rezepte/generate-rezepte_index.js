async function init() {

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const schritt = parseInt(params.get("schritt") ?? "1", 10);


    // lade content datei
    const response = await fetch("content/rezepte.json");
    const content = await response.json();



    // wählt elemente, zum ändern, aus
    const header = document.querySelector("#header");
    const recipe_list = document.querySelector("#rezept-list");

    // header text füllen
    header.textContent = content["title"];

    console.log(content["recipes"])
    // rezeptkarten füllen
    for (recipe_id of content["recipes"]) {
        console.log(recipe_id)
        const recipe_response = await fetch(`content/rezepte/${recipe_id}.json`);
        const recipe = await recipe_response.json();

        const root_node = document.createElement("wa-card");
        root_node.setAttribute("class", "card-overview");

        img_node = document.createElement("img");
        img_node.setAttribute("src", "https://images.unsplash.com/photo-1559209172-0ff8f6d49ff7?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=crop&w=500&q=80");
        root_node.append(img_node)

        text_node = document.createElement("p");
        text_node.textContent = recipe["title"];
        root_node.append(text_node);

        recipe_list.append(root_node);
    }
}

init();