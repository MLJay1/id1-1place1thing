// Kategorie-Filter, Reel-Wiedergabe und Header-Höhe für das Scroll-Snapping
const header = document.querySelector('.header--sticky');
const reels = document.querySelectorAll('.reel');
const buttons = document.querySelectorAll('.category');
const hint = document.querySelector('#empty-hint');

// Höhe des Kopfbereichs für scroll-padding-top
if (header) {
    const setOffset = () =>
        document.documentElement.style.setProperty('--header-h', header.offsetHeight + 'px');
    new ResizeObserver(setOffset).observe(header);
}

// Kategorie antippen = filtern, nochmal antippen = alle zeigen
for (const button of buttons) {
    button.addEventListener('click', () => {
        const activate = button.getAttribute('aria-pressed') !== 'true';
        for (const b of buttons) b.setAttribute('aria-pressed', 'false');
        button.setAttribute('aria-pressed', String(activate));

        let visible = 0;
        for (const reel of reels) {
            const show = !activate || reel.dataset.category === button.dataset.category;
            reel.hidden = !show;
            if (show) visible++;
        }
        hint.hidden = visible > 0;
    });
}

// Play-Button: spielt/pausiert das Video, falls eins im Reel liegt
document.addEventListener('click', (e) => {
    const button = e.target.closest('.play-button');
    const video = button?.closest('.reel')?.querySelector('video');
    if (video) video.paused ? video.play() : video.pause();
});
// Media-Events bubblen nicht, deshalb Capture
for (const type of ['play', 'pause', 'ended']) {
    document.addEventListener(type, (e) => {
        e.target.closest?.('.reel')?.classList.toggle('is-playing', !e.target.paused);
    }, true);
}
