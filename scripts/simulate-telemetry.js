// Sends SIMULATED inverter readings to the local API. No real hardware is involved.
// npm run simulate        -> healthy readings (also resolves open alerts)
// npm run simulate:fault  -> INV-02 health drops to warning, then critical
const API = process.env.API_URL || 'http://localhost:4000/api';
const email = process.env.SIM_EMAIL || 'tech@solarpanel.com'; // demo account
const password = process.env.SIM_PASSWORD || 'solar2026';
const fault = process.argv.includes('--fault');
const faultSteps = [82, 66, 58, 46, 42];
const between = (min, max) => Number((min + Math.random() * (max - min)).toFixed(1));

async function call(path, body, token) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${path} ${res.status}: ${data.message || 'request failed'}`);
  return data;
}

try {
  const { token, user } = await call('/auth/login', { email, password });
  if (!user.branchId) throw new Error(`${email} has no branch assigned. Use a Technician account.`);
  console.log(`Simulating as ${user.name} (${fault ? 'fault' : 'normal'} mode). Ctrl+C to stop.`);

  for (let tick = 0; ; tick++) {
    for (const inverterId of ['INV-01', 'INV-02']) {
      const failing = fault && inverterId === 'INV-02';
      const systemHealth = failing ? faultSteps[Math.min(tick, faultSteps.length - 1)] : between(92, 99);
      const productionKwh = failing ? between(0.5, 2) : between(3, 6);
      await call('/telemetry', {
        branchId: String(user.branchId),
        siteId: 'KHI-DEMO-01',
        inverterId,
        productionKwh,
        consumptionKwh: between(2, 4),
        currentLoadKw: between(20, 40),
        systemHealth,
        source: 'simulated',
      }, token);
      console.log(`${new Date().toLocaleTimeString()}  ${inverterId}  health ${systemHealth}%  ${productionKwh} kWh`);
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
} catch (error) {
  console.error('Simulator stopped:', error.cause?.code === 'ECONNREFUSED' ? 'API is not running (npm run server).' : error.message);
  process.exit(1);
}
