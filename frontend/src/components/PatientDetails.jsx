import './PatientDetail.css'

// If no patient data has been loaded yet, don’t render anything
function PatientDetails({ patient }) {
  if (!patient) return null

  // This styles emergency patients differently
  const priorityClass =
    patient.priority === 'emergency' ? 'priority-emergency' : 'priority-normal'

  return (
    <aside className="patient-details-card">
      <h2>Patient Details</h2>

      {/* Basic patient info */}
      <div className="patient-detail-row">
        <span className="patient-detail-label">Name</span>
        <span className="patient-detail-value">
          {patient.name || 'Not recorded'}
        </span>
      </div>

      {/* What the patient is coming in for */}
      <div className="patient-detail-row">
        <span className="patient-detail-label">Symptoms</span>
        <span className="patient-detail-value">
          {patient.symptoms || 'Not recorded'}
        </span>
      </div>

      {/* Customer's address */}
      <div className="patient-detail-row">
        <span className="patient-detail-label">Address</span>
        <span className="patient-detail-value">
          {patient.address || 'Not recorded'}
        </span>
      </div>

      {/* Customer's priority */}
      <div className="patient-detail-row">
        <span className="patient-detail-label">Priority</span>
        <span className={`patient-priority ${priorityClass}`}>
          {patient.priority || 'Normal'}
        </span>
      </div>

      {/* Contact details */}
      <div className="patient-detail-row">
        <span className="patient-detail-label">Phone</span>
        <span className="patient-detail-value">
          {patient.phone_number || 'Not recorded'}
        </span>
      </div>

      <div className="patient-detail-row">
        <span className="patient-detail-label">Email</span>
        <span className="patient-detail-value">
          {patient.customer_email || 'Not recorded'}
        </span>
      </div>
    </aside>
  )
}

export default PatientDetails