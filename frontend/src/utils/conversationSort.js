const safeTime = (value) => {
  const t = new Date(value).getTime()
  return Number.isFinite(t) ? t : 0
}

const statusRank = (status) => {
  const v = (status ?? '').toString().trim().toLowerCase()
  if (v === 'active') return 0
  if (v === 'closed') return 1
  return 2
}

export function sortConversations(conversations, sortBy, dirs) {
  const list = [...(conversations ?? [])]

  if (sortBy === 'started') {
    const dir = dirs.started === 'asc' ? 1 : -1
    return list.sort((a, b) => dir * (safeTime(a.start_datetime) - safeTime(b.start_datetime)))
  }

  if (sortBy === 'lastMessage') {
    const dir = dirs.lastMessage === 'asc' ? 1 : -1
    return list.sort((a, b) => dir * (safeTime(a.last_message_datetime) - safeTime(b.last_message_datetime)))
  }

  if (sortBy === 'followUp') {
    const dir = dirs.followUp === 'asc' ? 1 : -1
    return list.sort((a, b) => {
      const aVal = a.follow_up_message_sent ? 1 : 0
      const bVal = b.follow_up_message_sent ? 1 : 0
      return dir * (aVal - bVal)
    })
  }

  if (sortBy === 'status') {
    const dir = dirs.status === 'asc' ? 1 : -1
    return list.sort((a, b) => dir * (statusRank(a.status) - statusRank(b.status)))
  }

  const dir = dirs.name === 'asc' ? 1 : -1
  return list.sort((a, b) => {
    const nameA = (a.customer_name ?? '').toString().trim()
    const nameB = (b.customer_name ?? '').toString().trim()
    return dir * nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
  })
}