import { useState } from "react";
import "../styles/ClinicDetails.css"; 

function ClinicDetails() {
  // Editing state for all sections
  const [editingSection, setEditingSection] = useState({
    keyInfo: false,
    location: false,
    hours: false,
    services: false,
    social: false,
  });

  // Key Information
  const [clinicName, setClinicName] = useState("Cardiff Spine Chiropractic");
  const [phone, setPhone] = useState("029 1234 5678");
  const [email, setEmail] = useState("info@clinic.com");
  const [website, setWebsite] = useState("www.cardiffspine.co.uk");

  // Location
  const [street, setStreet] = useState("123 Queen Street");
  const [city, setCity] = useState("Cardiff");
  const [postcode, setPostcode] = useState("CF10 1AA");
  const [country, setCountry] = useState("United Kingdom");

  // Operating Hours
  const [hours, setHours] = useState({
    Monday: "9:00 AM - 5:00 PM",
    Tuesday: "9:00 AM - 5:00 PM",
    Wednesday: "9:00 AM - 5:00 PM",
    Thursday: "9:00 AM - 5:00 PM",
    Friday: "9:00 AM - 5:00 PM",
    Saturday: "10:00 AM - 2:00 PM",
    Sunday: "Closed",
  });

  // Services
  const [services, setServices] = useState([
    "Chiropractic Adjustment",
    "Massage Therapy",
    "Physiotherapy",
    "Acupuncture",
  ]);

  // Social Media
  const [social, setSocial] = useState({
    Facebook: "facebook.com/CardiffSpine",
    Instagram: "@cardiffspine",
    Twitter: "@CardiffSpineChiro",
  });

  // Toggle edit mode for a section
  const toggleEdit = (section) => {
    setEditingSection((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="clinic-container">
      <h1>Clinic Details</h1>

      {/* Key Information */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Key Information</h2>
          <button className="edit-btn" onClick={() => toggleEdit("keyInfo")}>
            {editingSection.keyInfo ? "Save" : "Edit"}
          </button>
        </div>
        <table className="info-table">
          <tbody>
            <tr>
              <td className="label">Clinic Name:</td>
              <td className="value">
                {editingSection.keyInfo ? (
                  <input
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                  />
                ) : (
                  clinicName
                )}
              </td>
            </tr>
            <tr>
              <td className="label">Phone:</td>
              <td className="value">
                {editingSection.keyInfo ? (
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                ) : (
                  phone
                )}
              </td>
            </tr>
            <tr>
              <td className="label">Email:</td>
              <td className="value">
                {editingSection.keyInfo ? (
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                ) : (
                  email
                )}
              </td>
            </tr>
            <tr>
              <td className="label">Website:</td>
              <td className="value">
                {editingSection.keyInfo ? (
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                ) : (
                  website
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Location / Address */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Location / Address</h2>
          <button className="edit-btn" onClick={() => toggleEdit("location")}>
            {editingSection.location ? "Save" : "Edit"}
          </button>
        </div>
        <table className="info-table">
          <tbody>
            <tr>
              <td className="label">Street:</td>
              <td className="value">
                {editingSection.location ? (
                  <input value={street} onChange={(e) => setStreet(e.target.value)} />
                ) : (
                  street
                )}
              </td>
            </tr>
            <tr>
              <td className="label">City:</td>
              <td className="value">
                {editingSection.location ? (
                  <input value={city} onChange={(e) => setCity(e.target.value)} />
                ) : (
                  city
                )}
              </td>
            </tr>
            <tr>
              <td className="label">Postcode:</td>
              <td className="value">
                {editingSection.location ? (
                  <input value={postcode} onChange={(e) => setPostcode(e.target.value)} />
                ) : (
                  postcode
                )}
              </td>
            </tr>
            <tr>
              <td className="label">Country:</td>
              <td className="value">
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
          <button className="edit-btn" onClick={() => toggleEdit("hours")}>
            {editingSection.hours ? "Save" : "Edit"}
          </button>
        </div>
        <table className="info-table">
          <tbody>
            {Object.entries(hours).map(([day, time]) => (
              <tr key={day}>
                <td className="label">{day}:</td>
                <td className="value">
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

      {/* Services Offered */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Services Offered</h2>
          <button className="edit-btn" onClick={() => toggleEdit("services")}>
            {editingSection.services ? "Save" : "Edit"}
          </button>
        </div>
        <ul>
          {editingSection.services ? (
            services.map((service, i) => (
              <li key={i}>
                <input
                  value={service}
                  onChange={(e) =>
                    setServices((prev) => {
                      const updated = [...prev];
                      updated[i] = e.target.value;
                      return updated;
                    })
                  }
                />
              </li>
            ))
          ) : (
            services.map((service, i) => <li key={i}>{service}</li>)
          )}
        </ul>
      </div>

      {/* Social Media */}
      <div className="clinic-card">
        <div className="card-header">
          <h2>Online Presence</h2>
          <button className="edit-btn" onClick={() => toggleEdit("social")}>
            {editingSection.social ? "Save" : "Edit"}
          </button>
        </div>
        <table className="info-table">
          <tbody>
            {Object.entries(social).map(([platform, handle]) => (
              <tr key={platform}>
                <td className="label">{platform}:</td>
                <td className="value">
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
    </div>
  );
}

export default ClinicDetails;