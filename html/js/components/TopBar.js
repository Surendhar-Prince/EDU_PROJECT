// TopBar component
export function createTopBar({ title, subtitle }) {
    const header = document.createElement('header');
    header.className = 'topbar';
    
    // Left section
    const left = document.createElement('div');
    left.className = 'topbar__left';
    
    const titleEl = document.createElement('h1');
    titleEl.className = 'topbar__title';
    titleEl.textContent = title;
    left.appendChild(titleEl);
    
    if (subtitle) {
        const subtitleEl = document.createElement('p');
        subtitleEl.className = 'topbar__subtitle';
        subtitleEl.textContent = subtitle;
        left.appendChild(subtitleEl);
    }
    
    // Right section
    const right = document.createElement('div');
    right.className = 'topbar__right';
    
    // Search button
    const searchBtn = document.createElement('button');
    searchBtn.className = 'topbar__search-btn';
    searchBtn.innerHTML = `
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
        </svg>
        <span class="text-sm">Search...</span>
        <div class="topbar__shortcut">
            <kbd class="topbar__kbd">
                <svg class="w-3 h-3 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
            </kbd>
            <kbd class="topbar__kbd">K</kbd>
        </div>
    `;
    right.appendChild(searchBtn);
    
    // Notification bell (placeholder - will be implemented separately)
    const notificationBell = document.createElement('div');
    notificationBell.id = 'notificationBell';
    right.appendChild(notificationBell);
    
    header.appendChild(left);
    header.appendChild(right);
    
    return header;
}

export function renderTopBar(container, props) {
    const topbar = createTopBar(props);
    if (typeof container === 'string') {
        const el = document.querySelector(container);
        if (el) el.appendChild(topbar);
    } else if (container) {
        container.appendChild(topbar);
    }
    return topbar;
}

