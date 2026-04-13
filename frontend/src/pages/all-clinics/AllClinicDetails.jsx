import { useState, useEffect } from "react";
import "../../styles/ClinicInfo.css";

function AllClinicDetails() {
  const [loading, setLoading] = useState(false);

  const [clinics, setClinics] = useState([]);
  const [selectedClinicId, setSelectedClinicId] = useState("");

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const weekOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const [editingSection, setEditingSection] = useState({
    keyInfo: false,
    location: false,
    hours: false,
    services: false,
    social: false,
  });

  const [clinicId, setClinicId] = useState(null);
  const [clinicName, setClinicName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [country, setCountry] = useState("");
  const [hours, setHours] = useState({});
  const [services, setServices] = useState([]);
  const [social, setSocial] = useState({});

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/clinic-info/clinics/")
      .then((res) => res.json())
      .then((data) => setClinics(data))
      .catch((err) => console.error(err));
  }, []);

  const fetchClinicDetails = (id) => {
    setLoading(true);

    fetch(`http://127.0.0.1:8000/api/clinic-info/clinics/${id}/`)
      .then((res) => {
        if (!res.ok) throw new Error("Clinic details not found");
        return res.json();
      })
      .then((clinic) => {
        setClinicId(clinic.clinic?.clinic_id);
        setClinicName(clinic.clinic?.clinic_name || "");

        setPhone(clinic.phone || "");
        setEmail(clinic.email || "");
        setWebsite(clinic.website || "");

        setStreet(clinic.street || "");
        setCity(clinic.city || "");
        setPostcode(clinic.postcode || "");
        setCountry(clinic.country || "");

        setHours(clinic.operating_hours || {});
        setServices(clinic.services || []);
        setSocial(clinic.social_media || {});

        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  const handleSelectClinic = (e) => {
    const id = e.target.value;
    setSelectedClinicId(id);

    if (id) fetchClinicDetails(id);
  };

  const toggleEdit = async (section) => {
    if (editingSection[section]) {
      const payload = {
        clinic_id: clinicId,
        clinic_name: clinicName,
        phone,
        email,
        website,
        street,
        city,
        postcode,
        country,
        operating_hours: hours,
        services,
        social_media: social,
      };

      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/clinic-info/update/",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (!response.ok) throw new Error("Failed update");

        setPopupMessage("Saved successfully!");
        setShowPopup(true);

        setEditingSection((prev) => ({ ...prev, [section]: false }));
      } catch (err) {
        console.error(err);
        setPopupMessage("Error saving changes");
        setShowPopup(true);
      }
      return;
    }

    setEditingSection((prev) => ({ ...prev, [section]: true }));
  };

  return (
    <div className="clinic-container">
      <h1>All Clinic Details</h1>

      <div className="clinic-select">
        <label>Select Clinic:</label>
        <select value={selectedClinicId} onChange={handleSelectClinic}>
          <option value="">-- Select a clinic --</option>
          {clinics.map((c) => (
            <option key={c.clinic_id} value={c.clinic_id}>
              {c.clinic_name}
            </option>
          ))}
        </select>
      </div>

      {selectedClinicId && !loading && (
        <>
          <div className="clinic-card">
            <div className="card-header">
              <h2>Key Information</h2>
              <button onClick={() => toggleEdit("keyInfo")} className="edit-btn">
                {editingSection.keyInfo ? "Save" : "Edit"}
              </button>
            </div>

            <table className="info-table">
              <tbody>
                <tr><td className="label">Clinic Name</td><td>{clinicName}</td></tr>
                <tr><td className="label">Phone</td><td>{phone}</td></tr>
                <tr><td className="label">Email</td><td>{email}</td></tr>
                <tr><td className="label">Website</td><td>{website}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Location</h2>
              <button onClick={() => toggleEdit("location")} className="edit-btn">
                {editingSection.location ? "Save" : "Edit"}
              </button>
            </div>

            <table className="info-table">
              <tbody>
                <tr><td className="label">Street</td><td>{street}</td></tr>
                <tr><td className="label">City</td><td>{city}</td></tr>
                <tr><td className="label">Postcode</td><td>{postcode}</td></tr>
                <tr><td className="label">Country</td><td>{country}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Operating Hours</h2>
              <button onClick={() => toggleEdit("hours")} className="edit-btn">
                {editingSection.hours ? "Save" : "Edit"}
              </button>
            </div>

            <table className="info-table">
              <tbody>
                {weekOrder.map((day) => (
                  <tr key={day}>
                    <td className="label">{day}</td>
                    <td>{hours?.[day] || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Services</h2>
              <button onClick={() => toggleEdit("services")} className="edit-btn">
                {editingSection.services ? "Save" : "Edit"}
              </button>
            </div>

            <ul>
              {(services || []).map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Social</h2>
              <button onClick={() => toggleEdit("social")} className="edit-btn">
                {editingSection.social ? "Save" : "Edit"}
              </button>
            </div>

            <table className="info-table">
              <tbody>
                {Object.entries(social || {}).map(([k, v]) => (
                  <tr key={k}>
                    <td className="label">{k}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showPopup && (
            <div className="popup-overlay" onClick={() => setShowPopup(false)}>
              <div className="popup-box" onClick={(e) => e.stopPropagation()}>
                <button className="popup-close" onClick={() => setShowPopup(false)}>×</button>
                <p>{popupMessage}</p>
              </div>
            </div>
          )}
        </>
      )}

      {loading && <p>Loading clinic data...</p>}
    </div>
  );
}

export default AllClinicDetails;