const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.static(__dirname));

app.get('/api/avg-response', async (req, res) => {
    const limit = parseInt(req.query.limit, 10) || 1000;
    const base = 'https://data.cityofnewyork.us/api/v3/views/erm2-nwe9/query.json';
    const where = encodeURIComponent('created_date IS NOT NULL AND closed_date IS NOT NULL');
    const socrataUrl = `${base}?select=created_date,closed_date&limit=${limit}&where=${where}`;

    try {
        const r = await fetch(socrataUrl);
        if (!r.ok) return res.status(502).json({ error: 'Upstream request failed' });
        const rows = await r.json();

        const diffs = rows.map(row => {
            const created = row.created_date;
            const closed = row.closed_date;
            if (!created || !closed) return null;
            const d = new Date(closed) - new Date(created);
            if (isNaN(d) || d < 0) return null;
            return d / 3600000; // hours
        }).filter(v => v != null);

        if (diffs.length === 0) return res.json({ avg_hours: null, count: 0 });

        const sum = diffs.reduce((a, b) => a + b, 0);
        const avg = sum / diffs.length;

        const display = `${avg.toFixed(1)}h`;
        res.json({ avg_hours: avg, count: diffs.length, avg_display: display, "avg.response": display });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

if (require.main === module) {
    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
}

module.exports = app;
