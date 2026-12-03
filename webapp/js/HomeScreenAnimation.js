// Assets: Bildpfade, z. B. 'img/frucht.png'
const ASSETS = ['assets/fruechte/apfel.svg',
    'assets/fruechte/aubergine.svg',
    'assets/fruechte/birne.svg',
    'assets/fruechte/tomate.svg',
    'assets/fruechte/zwiebel.svg'];

// Früchte als Buttons
const BUTTONS = [
    {
        label: 'apfel', action: () => location.href = '/public/subpage1.html'
    },
    {
        label: 'aubergine',  action: () => location.href = '/public/hinterKulisse.html'
    },
    {
      label: 'birne', action: () => location.href = '/public/nachhalitgkeit.html'
    },
    {
        label: 'tomate', action: () => location.href = '/public/foodguide.html'
    },
    {
        label: 'zwiebel', action: () => location.href = '/public/rezepte.html'
    }
]

const { Engine, Bodies, Body, Composite, Sleeping } = Matter;

const home = document.getElementById('home');
const layer = document.getElementById('falling');
const engine = Engine.create({ enableSleeping: true }); // ruhende Teile schonen die CPU
const items = [];

let width = home.clientWidth;
let height = home.clientHeight;

const random = (min, max) => Math.random() * (max - min) + min;

// Unsichtbarer Boden und Wände
const WALL = 200;
const options = { isStatic: true };
const floor = Bodies.rectangle(width / 2, height + WALL / 2, 10000, WALL, options);
const left = Bodies.rectangle(-WALL / 2, 0, WALL, 10000, options);
const right = Bodies.rectangle(width + WALL / 2, 0, WALL, 10000, options);
Composite.add(engine.world, [floor, left, right]);

// Anzahl an Elementen
const MAX_ITEMS = 5;
const sizeFactor = () => (width < 6 ? 0.5 : 1);   // kleiner auf dem Handy

function spawn() {
    const size = 200 * sizeFactor();
    const el = document.createElement('button');
    const { label, action } = BUTTONS[items.length];
    el.type = "button";
    el.className = 'asset';
    el.setAttribute('aria-label', label);
    el.addEventListener('click', action);
    el.style.width = el.style.height = size + 'px';

    const asset = ASSETS[items.length % ASSETS.length];   // der Reihe nach
    if (/\.(png|jpe?g|svg|gif|webp)$/i.test(asset)) {
        const img = document.createElement('img');
        img.src = asset;
        img.alt = '';
        el.appendChild(img);
    } else {
        el.textContent = asset;
        el.style.fontSize = size * 0.9 + 'px';
    }
    layer.appendChild(el);

    // Jedes Asset hat als Kollisionsform einen Kreis
    const body = Bodies.circle(random(size / 2, width - size / 2), -size, size / 2, {
        restitution: 0.3,   // Abprallen
        friction: 0.6,      // Reibung, damit sich ein Haufen bildet
        frictionAir: 0.02
    });
    Body.setAngle(body, random(0, Math.PI * 2));
    Composite.add(engine.world, body);
    items.push({ el, body, size });
}

const STEP = 1000 / 60;
let last = performance.now();
let physicsTime = 0;
let spawnTime = 0;

function animate(now) {
    const delta = Math.min(now - last, 100);
    last = now;

    spawnTime += delta;
    if (spawnTime > 600 && items.length < MAX_ITEMS) {   // alle 300 ms ein neues
        spawn();
        spawnTime = 0;
    }

    // Feste Zeitschritte: gleiches Tempo auf 60 Hz und 120 Hz
    physicsTime += delta;
    while (physicsTime >= STEP) {
        Engine.update(engine, STEP);
        physicsTime -= STEP;
    }

    for (const { el, body, size } of items) {
        el.style.transform =
            `translate(${body.position.x - size / 2}px, ${body.position.y - size / 2}px) rotate(${body.angle}rad)`;
    }
    requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
    width = home.clientWidth;
    height = home.clientHeight;
    Body.setPosition(floor, { x: width / 2, y: height + WALL / 2 });
    Body.setPosition(right, { x: width + WALL / 2, y: 0 });

    for (const { body, size } of items) {
        Sleeping.set(body, false);   // aufwecken, damit sie neu fallen
        Body.setPosition(body, {
            x: Math.min(body.position.x, width - size / 2),
            y: Math.min(body.position.y, height - size / 2)
        });
    }
});

// Keine Animation, wenn der Nutzer reduzierte Bewegung eingestellt hat
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    requestAnimationFrame(animate);
}