import { useParams } from 'react-router'
import { useAuth } from '../context/AuthContext'

function useActiveClinicId() {
  const { clinicId } = useParams()
  const { user } = useAuth()

  return clinicId || user?.clinicId || null
}

export default useActiveClinicId