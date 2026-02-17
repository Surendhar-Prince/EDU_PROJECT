// MetricCard component
export function createMetricCard({ label, value, trend, icon, className = '' }) {
    const card = document.createElement('div');
    card.className = `metric-card ${className}`;
    
    const content = document.createElement('div');
    content.className = 'metric-card__content';
    
    // Header
    const header = document.createElement('div');
    header.className = 'metric-card__header';
    
    const labelSpan = document.createElement('span');
    labelSpan.className = 'metric-card__label';
    labelSpan.textContent = label;
    header.appendChild(labelSpan);
    
    if (icon) {
        const iconDiv = document.createElement('div');
        iconDiv.className = 'metric-card__icon';
        iconDiv.innerHTML = icon;
        header.appendChild(iconDiv);
    }
    
    // Body
    const body = document.createElement('div');
    body.className = 'metric-card__body';
    
    const valueSpan = document.createElement('span');
    valueSpan.className = 'metric-card__value';
    valueSpan.textContent = value;
    body.appendChild(valueSpan);
    
    if (trend) {
        const trendDiv = document.createElement('div');
        const trendClass = trend.isPositive 
            ? 'metric-card__trend--positive'
            : trend.value === 0
            ? 'metric-card__trend--neutral'
            : 'metric-card__trend--negative';
        trendDiv.className = `metric-card__trend ${trendClass}`;
        
        let iconSvg = '';
        if (trend.value > 0) {
            iconSvg = '<svg class="metric-card__trend-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18"></path></svg>';
        } else if (trend.value < 0) {
            iconSvg = '<svg class="metric-card__trend-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"></path></svg>';
        } else {
            iconSvg = '<svg class="metric-card__trend-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path></svg>';
        }
        
        trendDiv.innerHTML = iconSvg + `<span>${Math.abs(trend.value)}%</span>`;
        body.appendChild(trendDiv);
    }
    
    content.appendChild(header);
    content.appendChild(body);
    card.appendChild(content);
    
    return card;
}

export function renderMetricCard(container, props) {
    const card = createMetricCard(props);
    if (typeof container === 'string') {
        const el = document.querySelector(container);
        if (el) el.appendChild(card);
    } else if (container) {
        container.appendChild(card);
    }
    return card;
}

