export async function GET() {
  return Response.json({
    status: 'ok',
    ts:     Date.now(),
    env:    process.env.NODE_ENV,
    app:    'wealthforge-waitlist',
    klaviyo: !!(process.env.KLAVIYO_API_KEY && process.env.KLAVIYO_LIST_ID),
  });
}
