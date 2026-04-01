import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

import { useConversationsOverview } from '../hooks/useConversationsOverview'
import ActiveConversationsPanel from '../components/ActiveConversationsPanel'

function Dashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const {
    loading,
    error,
    starredSet,
    toggleStar,
    activeConversations,
    topActive,
  } = useConversationsOverview({ logout, topN: 6 })

  if (loading) return <p>Loading...</p>

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p role="alert">{error}</p>
      </div>
    )
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <ActiveConversationsPanel
        activeCount={activeConversations.length}
        items={topActive}
        starredSet={starredSet}
        onToggleStar={toggleStar}
        onViewAll={() => navigate('/conversations')}
        onOpenConversation={(id) => navigate(`/conversations/conversations/${id}`)}
      />

      <hr />

      <section aria-labelledby="future-stats-heading">
        <h2 id="future-stats-heading">More stats</h2>
        <p>Add additional dashboard widgets here later (e.g., follow-up rate, avg response time).</p>
      </section>
    </div>
  )
}

export default Dashboard