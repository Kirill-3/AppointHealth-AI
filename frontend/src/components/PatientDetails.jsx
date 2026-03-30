import { useState, useEffect } from 'react'
import './PatientDetail.css'

// If no patient data has been loaded yet, don’t render anything
function PatientDetails({ patient, onSave, saving }) {
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    symptoms: '',
    address: '',
    priority: '',
    phone_number: '',
    customer_email: '',
  })

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name || '',
        symptoms: patient.symptoms || '',
        address: patient.address || '',
        priority: patient.priority || '',
        phone_number: patient.phone_number || '',
        customer_email: patient.customer_email || '',
      })
    }
  }, [patient])

  if (!patient) return null

  const originalData = {
    name: patient.name || '',
    symptoms: patient.symptoms || '',
    address: patient.address || '',
    priority: patient.priority || '',
    phone_number: patient.phone_number || '',
    customer_email: patient.customer_email || '',
  }

  const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCancel = () => {
    setFormData(originalData)
    setIsEditing(false)
  }
  
  const handleSave = async () => {
    if (!hasChanges) {
      setIsEditing(false)
      return
    }

    await onSave(formData)
    setIsEditing(false)
  }

  const renderField = (label, name, isFirst = false) => (
    <div className="patient-detail-row">
      <div className="patient-row-header">
        <span className="patient-detail-label">{label}</span>

        {isFirst && (
          !isEditing ? (
            <button
              type="button"
              className="edit-button"
              onClick={() => setIsEditing(true)}
            >
              Edit
            </button>
          ) : (
            <div className="patient-edit-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>
              <button
                type="button"
                className="edit-button"
                onClick={handleSave}
                disabled={saving || !hasChanges}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          )
        )}
      </div>

      {isEditing ? (
        <input
          className="patient-input"
          type="text"
          name={name}
          value={formData[name] || ''}
          onChange={handleChange}
        />
      ) : (
        <span className="patient-detail-value">
          {patient[name] || 'Not recorded'}
        </span>
      )}
    </div>
  )

  return (
    <aside className="patient-details-card">
      <h2>Patient Details</h2>

      {renderField('Name', 'name', true)}
      {renderField('Symptoms', 'symptoms')}
      {renderField('Address', 'address')}
      {renderField('Priority', 'priority')}
      {renderField('Phone', 'phone_number')}
      {renderField('Email', 'customer_email')}
    </aside>
  )
}

export default PatientDetails