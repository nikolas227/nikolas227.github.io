const fetch = require('node-fetch');
const app = require('../server');

function startServer() {
    return new Promise((resolve, reject) => {
        const srv = app.listen(0, () => resolve(srv));
        srv.on('error', reject);
    });
}

async function run() {
    const srv = await startServer();
    const port = srv.address().port;
    const url = `http://127.0.0.1:${port}/api/avg-response?limit=200`;

    try {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const json = await r.json();

        if (json && (typeof json.avg_hours === 'number' || json.avg_hours === null)) {
            console.log('OK:', JSON.stringify(json, null, 2));
            srv.close();
            process.exit(0);
        } else {
            console.error('Unexpected response:', JSON.stringify(json));
            srv.close();
            process.exit(2);
        }
    } catch (err) {
        console.error('Test failed:', err.message || err);
        srv.close();
        process.exit(1);
    }
}

run();
