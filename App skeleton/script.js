const districts = ["Downtown", "North", "West", "South", "East"];
const data = {
  requests: [84, 63, 76, 92, 57],
  response: [18, 24, 21, 15, 27],
  budget: [64, 72, 59, 81, 68]
};

const highlights = [
  { title: "Streetlight replacement completed", meta: "18 blocks upgraded in West District" },
  { title: "Transit signal timing optimized", meta: "Average delay reduced by 13%" },
  { title: "Community clinic hours expanded", meta: "2 new evening shifts added" }
];

const svg = document.getElementById("chart");
const metricSelect = document.getElementById("metricSelect");
const highlightsList = document.getElementById("highlightsList");

function renderChart() {
  const metric = metricSelect.value;
  const values = data[metric];
  const width = 420;
  const height = 220;
  const maxValue = Math.max(...values) * 1.2;
  const gap = 24;
  const barWidth = 44;

  const bars = values.map((value, index) => {
    const x = 40 + index * (barWidth + gap);
    const barHeight = (value / maxValue) * 140;
    const y = 180 - barHeight;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="8" fill="#4cc9f0" opacity="0.95"></rect>
        <rect x="${x + 10}" y="${y + 18}" width="${barWidth - 20}" height="${barHeight - 24}" rx="8" fill="#7b61ff" opacity="0.7"></rect>
        <text x="${x + barWidth / 2}" y="200" text-anchor="middle" fill="#8ea4c4" font-size="12">${districts[index]}</text>
        <text x="${x + barWidth / 2}" y="${y - 8}" text-anchor="middle" fill="#ecf4ff" font-size="11">${value}</text>
      </g>`;
  }).join("");

  svg.innerHTML = `
    <line x1="30" y1="180" x2="390" y2="180" stroke="#334155" stroke-width="1"></line>
    <line x1="30" y1="40" x2="30" y2="180" stroke="#334155" stroke-width="1"></line>
    ${bars}
  `;
}

function renderHighlights() {
  highlightsList.innerHTML = highlights.map(item => `
    <li>
      <strong>${item.title}</strong>
      <div class="meta">${item.meta}</div>
    </li>
  `).join("");
}

metricSelect.addEventListener("change", renderChart);
renderChart();
renderHighlights();
function searchCity() {
  const city = document.getElementById("citySearch").value.trim();
  const result = document.getElementById("searchResult");

  if (city === "") {
    result.innerHTML = "Please enter a city.";
    return;
  }

  result.innerHTML = `
        <h3>${city}</h3>
        <p>📍 Civic data for ${city}</p>

        <p>🚔 Crime Reports: 142</p>
        <p>🛣️ Road Work Projects: 12</p>
        <p>🚌 Transit On-Time Rate: 95%</p>
        <p>🚒 Emergency Response: 4.2 minutes</p>
        <p>🌳 Parks Open: 27</p>
    `;
}

// Fetch average response time from local API and update the dashboard
async function fetchAvgResponse() {
  try {
    const resp = await fetch('/api/avg-response');
    if (!resp.ok) throw new Error('Network response was not ok');
    const json = await resp.json();
    const el = document.getElementById('responseValue');
    // Prefer the explicit "avg.response" field if present (matches backend naming requirement)
    if (json && json['avg.response']) {
      el.textContent = json['avg.response'];
    } else if (json && json.avg_display) {
      el.textContent = json.avg_display;
    } else if (json && typeof json.avg_hours === 'number') {
      el.textContent = `${json.avg_hours.toFixed(1)}h`;
    } else {
      el.textContent = '—';
    }
  } catch (err) {
    console.error('Failed to fetch avg response:', err);
  }
}

// Initial fetch and periodic refresh every 5 minutes
fetchAvgResponse();
setInterval(fetchAvgResponse, 5 * 60 * 1000);

// Wire up the Refresh button to trigger a manual refresh
const refreshBtn = document.getElementById('refreshBtn');
if (refreshBtn) {
  refreshBtn.addEventListener('click', async () => {
    const original = refreshBtn.textContent;
    refreshBtn.textContent = 'Refreshing…';
    refreshBtn.disabled = true;
    try {
      await fetchAvgResponse();
    } finally {
      refreshBtn.textContent = original;
      refreshBtn.disabled = false;
    }
  });
}
