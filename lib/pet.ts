// @ts-nocheck
export function getPetHealth(lastLoggedAt: any) {
  if (!lastLoggedAt) return 60
  const days = (Date.now() - new Date(lastLoggedAt).getTime()) / 86400000
  const decay = days * 15
  return Math.max(0, Math.min(100, 100 - decay))
}

export function getPetStage(totalCount: any, health: any) {
  if (health <= 0) return { emoji: '💀', label: 'Dead', color: '#555' }
  if (totalCount < 5) return { emoji: '🥚', label: 'Egg', color: '#f5deb3' }
  if (totalCount < 20) return { emoji: '🐣', label: 'Baby', color: '#ffe066' }
  if (totalCount < 50) return { emoji: '🐥', label: 'Growing', color: '#ffb84d' }
  return { emoji: '🔥', label: 'Legendary', color: '#ff6b6b' }
}
