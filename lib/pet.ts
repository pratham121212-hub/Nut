const stages = [
  { label: 'Damaged Swimmer', image: '/stage-01.png' },
  { label: 'Little Wriggler', image: '/stage-02.png' },
  { label: 'Tiny Tadpole', image: '/stage-03.png' },
  { label: 'Gym Intern', image: '/stage-04.png' },
  { label: 'Protein Rookie', image: '/stage-05.png' },
  { label: 'Bulk Mode', image: '/stage-06.png' },
  { label: 'Swole Swimmer', image: '/stage-07.png' },
  { label: 'Mega Sperm', image: '/stage-08.png' },
  { label: 'Alpha Cell', image: '/stage-09.png' },
  { label: 'Titan Tadpole', image: '/stage-10.png' },
  { label: 'Roid Lord', image: '/stage-11.png' },
  { label: 'Nut Legend', image: '/stage-12.png' },
]

export function getPetHealth(lastLoggedAt: string | null) {
  if (!lastLoggedAt) return 60

  const days = (Date.now() - new Date(lastLoggedAt).getTime()) / 86400000
  return Math.max(0, Math.min(100, 100 - days * 15))
}

export function getPetStage(totalCount: number, _health: number) {
  const count = Math.max(0, Number(totalCount) || 0)
  const index = Math.min(stages.length - 1, Math.floor(count / 100))

  return {
    ...stages[index],
    index,
    number: index + 1,
    totalStages: stages.length,
  }
}