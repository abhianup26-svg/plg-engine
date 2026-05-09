export async function track(event: string, properties: Record<string, any> = {}) {
  try {
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, properties }),
    })
  } catch (error) {
    console.error('Tracking error:', error)
  }
}