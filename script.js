function slugify(text) {
    return text
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '') || 'project';
}

function getUrlParameter(name) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
}

fetch('./advent_calendars_data.json')
    .then(response => response.json())
    .then(data => {
        const container = document.getElementById('calendar-container');
        container.innerHTML = '';
        
        const usedIds = new Set();
        const cards = [];
        const hashId = decodeURIComponent(location.hash.slice(1));
        const hashYear = hashId.split('-')[0];
        const openYear = (data.advent_calendars['year_' + hashYear] && hashYear)
            || getUrlParameter('year') || '2026';
        
        Object.keys(data.advent_calendars).forEach(yearKey => {
            const yearData = data.advent_calendars[yearKey];
            const year = yearKey.replace('year_', '');
            
            const details = document.createElement('details');
            details.open = year === openYear; // Open the year specified in URL parameter
            
            const summary = document.createElement('summary');
            summary.textContent = yearData.description;
            details.appendChild(summary);
            
            const assignmentPara = document.createElement('p');
            assignmentPara.innerHTML = yearData.assignment;
            details.appendChild(assignmentPara);
            
            const ul = document.createElement('ul');
            
            yearData.projects.forEach(project => {
                const li = document.createElement('li');

                // Page anchor, e.g. #2026-brennan
                const baseId = `${year}-${slugify(project.name)}`;
                let id = baseId;
                for (let n = 2; usedIds.has(id); n++) id = `${baseId}-${n}`;
                usedIds.add(id);
                li.id = id;
                cards.push(li);
                
                const link = document.createElement('a');
                link.href = project.path;
                link.textContent = project.name;
                
                const description = document.createElement('p');
                description.textContent = project.description;
                
                li.appendChild(link);
                li.appendChild(description);
                ul.appendChild(li);
            });
            
            details.appendChild(ul);
            container.appendChild(details);
        });

        setUpCardAnchors(cards);
    })
    .catch(error => {
        console.error('Error loading advent calendar data:', error);
        document.getElementById('calendar-container').innerHTML = '<p>Error loading advent calendar data.</p>';
    });
// Keep the URL hash in sync with the card the user is looking at,
// and open/scroll to the card named in the hash.
function setUpCardAnchors(cards) {
    function showCard(id) {
        const card = id && document.getElementById(id);
        if (!card || !cards.includes(card)) return;
        card.closest('details').open = true;
        card.scrollIntoView({ block: 'center' });
        card.classList.remove('anchor-target');
        void card.offsetWidth; // restart the highlight animation
        card.classList.add('anchor-target');
    }

    showCard(decodeURIComponent(location.hash.slice(1)));
    window.addEventListener('hashchange', () =>
        showCard(decodeURIComponent(location.hash.slice(1))));

    // A card counts as "seen" when it is in the upper part of the viewport.
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
        });
        // Several cards share a row: keep the one already in the URL while it
        // is still in view, otherwise take the first visible card.
        const inUrl = document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (visible.has(inUrl)) return;
        const current = cards.find(card => visible.has(card));
        if (current) {
            history.replaceState(null, '', '#' + current.id);
        }
    }, { rootMargin: '-20% 0px -50% 0px' });

    cards.forEach(card => observer.observe(card));
}
