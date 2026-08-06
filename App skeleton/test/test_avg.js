// Simple test script to fetch records and compute average response time (hours)
// Usage: node test/test_avg.js [limit]

const fetch = require('node-fetch');

async function main() {
    const limit = parseInt(process.argv[2], 10) || 1000;
    const base = 'https://data.cityofnewyork.us/api/v3/views/erm2-nwe9/query.json';
    const where = encodeURIComponent('created_date IS NOT NULL AND closed_date IS NOT NULL');
    const url = `${base}?select=created_date,closed_date&limit=${limit}&where=${where}`;

    try {
        const r = await fetch(url);
        if (!r.ok) {
            console.error('Upstream request failed', r.status, r.statusText);
            process.exit(2);
        }
        const rows = await r.json();

        const diffs = rows.map(row => {
            const created = row.created_date;
            const closed = row.closed_date;
            if (!created || !closed) return null;
            const d = new Date(closed) - new Date(created);
            if (isNaN(d) || d < 0) return null;
            return d / 3600000; // hours
        }).filter(v => v != null);

        if (diffs.length === 0) {
            console.log(JSON.stringify({ avg_hours: null, count: 0 }));
            return;
        }

        const sum = diffs.reduce((a, b) => a + b, 0);
        const avg = sum / diffs.length;

        console.log(JSON.stringify({ avg_hours: avg, count: diffs.length, avg_display: `${avg.toFixed(1)}h` }, null, 2));
    } catch (err) {
        console.error('Error:', err.message || err);
        process.exit(1);
    }
}

main();
