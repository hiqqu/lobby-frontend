export function participantAccentVar(
  personName: string,
  participants: string[],
  currentUser: string,
): string {
  if (personName === currentUser) {
    return 'var(--block-own-accent)'
  }

  const others = participants.filter((p) => p !== currentUser)
  const idx = others.indexOf(personName)
  if (idx !== -1) {
    return `var(--member-${idx % 4})`
  }

  let hash = 0
  for (let i = 0; i < personName.length; i++) {
    hash = (hash * 31 + personName.charCodeAt(i)) >>> 0
  }
  return `var(--member-${hash % 4})`
}
