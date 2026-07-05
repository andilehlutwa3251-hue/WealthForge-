export async function GET() {
  // Deliberately minimal — no env names, no config status, no timestamps that aid reconnaissance
  return Response.json({ status: 'ok' });
}
