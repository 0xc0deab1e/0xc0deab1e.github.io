(() => {
    const bookmarks = Array.from(document.querySelectorAll('#scroll-bookmarks .bookmark'));
    const entries = bookmarks.flatMap(button => {
        const section = document.getElementById(button.dataset.target);
        return section ? [{ button, section }] : [];
    });
    if (!entries.length) return;

    function updateActive() {
        const root = document.scrollingElement ?? document.documentElement;
        const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
        const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
        const target = entries.find(({ section }) => location.hash === '#' + section.id);
        const visible = ({ section }) => {
            const { top, bottom } = section.getBoundingClientRect();
            return top < window.innerHeight && bottom > headerBottom;
        };

        // Nearby sections at the bottom can share one scroll position. In that
        // case, retain the explicit bookmark or navigation destination.
        let active = atEnd ? entries.at(-1) : entries[0];
        if (target && atEnd && visible(target)) {
            active = target;
        } else if (!atEnd) {
            const offset = Math.max(headerBottom, 80);
            for (const entry of entries) {
                if (entry.section.getBoundingClientRect().top <= offset + 2) active = entry;
            }
        }

        for (const entry of entries) {
            entry.button.classList.toggle('active', entry === active);
            if (entry === active) entry.button.setAttribute('aria-current', 'location');
            else entry.button.removeAttribute('aria-current');
        }
    }

    for (const { button, section } of entries) {
        button.addEventListener('click', () => {
            const hash = '#' + section.id;
            if (location.hash === hash) section.scrollIntoView();
            else location.hash = hash;
            updateActive();
        });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('hashchange', updateActive);
    window.addEventListener('resize', updateActive);
    window.addEventListener('load', updateActive);
    updateActive();
})();
