export async function GET() {
  // Minimal health check — no env names, no config status, no timestamps.
  // Prevents information leakage that aids reconnaissance.
  return Response.json({ status: 'ok' });
}
