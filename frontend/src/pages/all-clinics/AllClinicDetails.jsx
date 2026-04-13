import { useState, useEffect } from "react";
import "../../styles/ClinicInfo.css";

function AllClinicDetails() {
  const [loading, setLoading] = useState(false);

  const [clinics, setClinics] = useState([]);
  const [selectedClinicId, setSelectedClinicId] = useState("");

  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  const weekOrder = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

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
      .then((data) => setClinics(data || []))
      .catch(console.error);
  }, []);

  const fetchClinicDetails = (id) => {
    setLoading(true);

    fetch(`http://127.0.0.1:8000/api/clinic-info/clinics/${id}/`)
      .then((res) => res.json())
      .then((clinic) => {
        const base = clinic?.clinic || {};

        setClinicId(base?.clinic_id || id);
        setClinicName(base?.clinic_name || "");

        setPhone(clinic?.phone || "");
        setEmail(clinic?.email || "");
        setWebsite(clinic?.website || "");

        setStreet(clinic?.street || "");
        setCity(clinic?.city || "");
        setPostcode(clinic?.postcode || "");
        setCountry(clinic?.country || "");

        setHours(clinic?.operating_hours || {});
        setServices(clinic?.services || []);
        setSocial(clinic?.social_media || {});

        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleSelectClinic = (e) => {
    const id = e.target.value;
    setSelectedClinicId(id);
    if (id) fetchClinicDetails(id);
  };

  const toggleEdit = async (section) => {
    const isEditing = editingSection[section];

    if (isEditing) {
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
        const res = await fetch(
          "http://127.0.0.1:8000/api/clinic-info/update/",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (!res.ok) throw new Error();

        setPopupMessage("Saved successfully!");
        setShowPopup(true);

        setEditingSection((prev) => ({ ...prev, [section]: false }));
      } catch {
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
              <button onClick={() => toggleEdit("keyInfo")}>
                {editingSection.keyInfo ? "Save" : "Edit"}
              </button>
            </div>

            <table>
              <tbody>
                <tr>
                  <td>Clinic Name</td>
                  <td>
                    {editingSection.keyInfo ? (
                      <input value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
                    ) : clinicName}
                  </td>
                </tr>

                <tr>
                  <td>Phone</td>
                  <td>
                    {editingSection.keyInfo ? (
                      <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                    ) : phone}
                  </td>
                </tr>

                <tr>
                  <td>Email</td>
                  <td>
                    {editingSection.keyInfo ? (
                      <input value={email} onChange={(e) => setEmail(e.target.value)} />
                    ) : email}
                  </td>
                </tr>

                <tr>
                  <td>Website</td>
                  <td>
                    {editingSection.keyInfo ? (
                      <input value={website} onChange={(e) => setWebsite(e.target.value)} />
                    ) : website}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Location</h2>
              <button onClick={() => toggleEdit("location")}>
                {editingSection.location ? "Save" : "Edit"}
              </button>
            </div>

            <table>
              <tbody>
                <tr>
                  <td>Street</td>
                  <td>
                    {editingSection.location ? (
                      <input value={street} onChange={(e) => setStreet(e.target.value)} />
                    ) : street}
                  </td>
                </tr>

                <tr>
                  <td>City</td>
                  <td>
                    {editingSection.location ? (
                      <input value={city} onChange={(e) => setCity(e.target.value)} />
                    ) : city}
                  </td>
                </tr>

                <tr>
                  <td>Postcode</td>
                  <td>
                    {editingSection.location ? (
                      <input value={postcode} onChange={(e) => setPostcode(e.target.value)} />
                    ) : postcode}
                  </td>
                </tr>

                <tr>
                  <td>Country</td>
                  <td>
                    {editingSection.location ? (
                      <input value={country} onChange={(e) => setCountry(e.target.value)} />
                    ) : country}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Operating Hours</h2>
              <button onClick={() => toggleEdit("hours")}>
                {editingSection.hours ? "Save" : "Edit"}
              </button>
            </div>

            <table>
              <tbody>
                {weekOrder.map((day) => (
                  <tr key={day}>
                    <td>{day}</td>
                    <td>
                      {editingSection.hours ? (
                        <input
                          value={hours[day] || ""}
                          onChange={(e) =>
                            setHours((prev) => ({
                              ...prev,
                              [day]: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        hours[day] || "-"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* SERVICES */}
          <div className="clinic-card">
            <div className="card-header">
              <h2>Services</h2>
              <button onClick={() => toggleEdit("services")}>
                {editingSection.services ? "Save" : "Edit"}
              </button>
            </div>

            <ul>
              {services.map((s, i) => (
                <li key={i}>
                  {editingSection.services ? (
                    <input
                      value={s}
                      onChange={(e) => {
                        const updated = [...services];
                        updated[i] = e.target.value;
                        setServices(updated);
                      }}
                    />
                  ) : (
                    s
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="clinic-card">
            <div className="card-header">
              <h2>Social</h2>
              <button onClick={() => toggleEdit("social")}>
                {editingSection.social ? "Save" : "Edit"}
              </button>
            </div>

            <table>
              <tbody>
                {Object.entries(social).map(([k, v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td>
                      {editingSection.social ? (
                        <input
                          value={v}
                          onChange={(e) =>
                            setSocial((prev) => ({
                              ...prev,
                              [k]: e.target.value,
                            }))
                          }
                        />
                      ) : (
                        v
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {showPopup && (
            <div className="popup-overlay" onClick={() => setShowPopup(false)}>
              <div className="popup-box" onClick={(e) => e.stopPropagation()}>
                <p>{popupMessage}</p>
              </div>
            </div>
          )}
        </>
      )}

      {loading && <p>Loading...</p>}
    </div>
  );
}

export default AllClinicDetails;