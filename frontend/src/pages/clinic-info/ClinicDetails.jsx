import { useState, useEffect } from "react";
import "../../styles/ClinicInfo.css";
import { useAuth } from "../../context/AuthContext";

function ClinicDetails() {
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  // Editing state
  const [editingSection, setEditingSection] = useState({
    keyInfo: false,
    location: false,
    hours: false,
    services: false,
    social: false,
  });

  // Data states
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

  // Fetch clinic details from backend
  useEffect(() => {
    fetch("http://localhost:8000/api/clinic-info/details/", {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Unauthorized or no clinic data");
        return res.json();
      })
      .then((data) => {
        if (data.length > 0) {
          const clinic = data[0];
          setClinicId(clinic.clinic.clinic_id);
          setClinicName(clinic.clinic.clinic_name);
          setPhone(clinic.phone);
          setEmail(clinic.email);
          setWebsite(clinic.website);
          setStreet(clinic.street);
          setCity(clinic.city);
          setPostcode(clinic.postcode);
          setCountry(clinic.country);
          setHours(clinic.operating_hours || {});
          setServices(clinic.services || []);
          setSocial(clinic.social_media || {});
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [user]);

  // Toggle edit mode or save data
  const toggleEdit = async (section) => {
    if (!user) {
      setPopupMessage("You must be logged in to edit.");
      setShowPopup(true);
      return;
    }

    const role = user.roleName?.toLowerCase();
    if (role !== "admin" && role !== "owner") {
      setPopupMessage("You must be an admin or owner to make changes.");
      setShowPopup(true);
      return;
    }

    // If the section is being edited, save it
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
            credentials: "include", // important for session-based auth
            body: JSON.stringify(payload),
          }
        );

        if (!response.ok) throw new Error("Failed to update clinic data.");

        setPopupMessage("Changes saved successfully!");
        setShowPopup(true);
        setEditingSection((prev) => ({ ...prev, [section]: false }));
      } catch (err) {
        console.error(err);
        setPopupMessage("Error saving changes.");
        setShowPopup(true);
      }

      return; // exit after saving
    }

    // Otherwise, enable edit mode
    setEditingSection((prev) => ({ ...prev, [section]: true }));
  };

  if (loading) return <p>Loading clinic data...</p>;

  return (
    <div className="clinic-container">
      <h1>Clinic Details</h1>

      {/* Key Information */}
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
              <td>Clinic Name:</td>
              <td>
                {editingSection.keyInfo ? (
                  <input value={clinicName} onChange={(e) => setClinicName(e.target.value)} />
                ) : (
                  clinicName
                )}
              </td>
            </tr>
            <tr>
              <td>Phone:</td>
              <td>
                {editingSection.keyInfo ? (
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} />
                ) : (
                  phone
                )}
              </td>
            </tr>
            <tr>
              <td>Email:</td>
              <td>
                {editingSection.keyInfo ? (
                  <input value={email} onChange={(e) => setEmail(e.target.value)} />
                ) : (
                  email
                )}
              </td>
            </tr>
            <tr>
              <td>Website:</td>
              <td>
                {editingSection.keyInfo ? (
                  <input value={website} onChange={(e) => setWebsite(e.target.value)} />
                ) : (
                  website
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Location */}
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
              <td>Street:</td>
              <td>
                {editingSection.location ? (
                  <input value={street} onChange={(e) => setStreet(e.target.value)} />
                ) : (
                  street
                )}
              </td>
            </tr>
            <tr>
              <td>City:</td>
              <td>
                {editingSection.location ? (
                  <input value={city} onChange={(e) => setCity(e.target.value)} />
                ) : (
                  city
                )}
              </td>
            </tr>
            <tr>
              <td>Postcode:</td>
              <td>
                {editingSection.location ? (
                  <input value={postcode} onChange={(e) => setPostcode(e.target.value)} />
                ) : (
                  postcode
                )}
              </td>
            </tr>
            <tr>
              <td>Country:</td>
              <td>
                {editingSection.location ? (
                  <input value={country} onChange={(e) => setCountry(e.target.value)} />
                ) : (
                  country
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Operating Hours */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Operating Hours</h2>
          <button onClick={() => toggleEdit("hours")}>
            {editingSection.hours ? "Save" : "Edit"}
          </button>
        </div>
        <table>
          <tbody>
            {Object.entries(hours || {}).map(([day, time]) => (
              <tr key={day}>
                <td>{day}</td>
                <td>
                  {editingSection.hours ? (
                    <input
                      value={time}
                      onChange={(e) =>
                        setHours((prev) => ({ ...prev, [day]: e.target.value }))
                      }
                    />
                  ) : (
                    time
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Services */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Services</h2>
          <button onClick={() => toggleEdit("services")}>
            {editingSection.services ? "Save" : "Edit"}
          </button>
        </div>
        <ul>
          {(services || []).map((service, i) => (
            <li key={i}>
              {editingSection.services ? (
                <input
                  value={service}
                  onChange={(e) => {
                    const updated = [...services];
                    updated[i] = e.target.value;
                    setServices(updated);
                  }}
                />
              ) : (
                service
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Social */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Social</h2>
          <button onClick={() => toggleEdit("social")}>
            {editingSection.social ? "Save" : "Edit"}
          </button>
        </div>
        <table>
          <tbody>
            {Object.entries(social || {}).map(([platform, handle]) => (
              <tr key={platform}>
                <td>{platform}</td>
                <td>
                  {editingSection.social ? (
                    <input
                      value={handle}
                      onChange={(e) =>
                        setSocial((prev) => ({ ...prev, [platform]: e.target.value }))
                      }
                    />
                  ) : (
                    handle
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Popup */}
      {showPopup && (
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup-box" onClick={(e) => e.stopPropagation()}>
            <button className="popup-close" onClick={() => setShowPopup(false)}>
              ×
            </button>
            <p>{popupMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClinicDetails;