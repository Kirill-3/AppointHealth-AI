import React from 'react';
import './PatientDetails.css';

/**
 * Display detailed patient information. This component expects a `patient`
 * object with name, email, phone, address, symptoms, and priority fields.
 * If no patient is provided it shows a placeholder message.
 */
function PatientDetails({ patient }) {
  if (!patient) {
    return (
      <div className="patient-details-card">
        <p>Select a conversation to view patient details.</p>
      </div>
    );
  }
  return (
    <div className="patient-details-card">
      <h2>Patient Details</h2>
      <div className="patient-details-field"><strong>Name:</strong> {patient.name}</div>
      <div className="patient-details-field"><strong>Email:</strong> {patient.email}</div>
      <div className="patient-details-field"><strong>Phone:</strong> {patient.phone}</div>
      <div className="patient-details-field"><strong>Address:</strong> {patient.address}</div>
      <div className="patient-details-field"><strong>Symptoms:</strong> {patient.symptoms}</div>
      <div className="patient-details-field"><strong>Priority:</strong> {patient.priority}</div>
    </div>
  );
}

export default PatientDetails;