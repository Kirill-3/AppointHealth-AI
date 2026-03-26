import { useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/InterestForm.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";


const FIELDS = [
  { name: "name",              label: "Full Name",          type: "text",     placeholder: "Full Name",                        required: true  },
  { name: "email",             label: "Email Address",      type: "email",    placeholder: "Email",                            required: true  },
  { name: "phone_number",             label: "Phone Number",       type: "tel",      placeholder: "07",                   required: true  },
  { name: "qualifying_detail", label: "What brings you to us? (e.g. back pain, neck pain)", type: "textarea", placeholder: "Describe what you need help with", required: false },
];

// Calculate next hour for default time selection
const today = new Date();
const nextHourNum = today.getHours() + 1; // Auto selects the next hour 
const nextHour = nextHourNum > 23 ? "00:00" : `${String(nextHourNum).padStart(2, "0")}:00`;
const HOURS = Array.from({ length: 25 }, (_, i) => `${String(i).padStart(2, "0")}:00`);


export default function SignupForm() {
  const [values, setValues] = useState({ 
    name: "", email: "", phone_number: "", qualifying_detail: "", preferred_contact_day: today,preferred_contact_hour: nextHour,});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");


  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: "" }));
  };

    const handleDateChange = (date) => {
    setValues((v) => ({ ...v, preferred_contact_day: date }));
    setErrors((e) => ({ ...e, preferred_contact_day: "" }));
  };

  const validate = () => {
    const errs = {};

    // Check name has first and last name, and only contains letters and spaces
    if (values.name.trim().split(" ").length < 2 || !/^[a-zA-Z\s'-]+$/.test(values.name.trim())) {
      errs.name = "Please enter your full name (First and Last)";
    }

    // Check email is valid format
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!values.email.trim()) {
      errs.email = "Email is required.";
    } else if (!emailRegex.test(values.email)) {
      errs.email = "Enter a valid email address";
    }

    // Check phone number is 07 followed by 9 digits
    const phoneClean = values.phone_number.replace(/\s/g, ""); // Remove spaces
    if (!phoneClean) {
      errs.phone_number = "Phone number is required.";
    } else if (!/^07\d{9}$/.test(phoneClean)) {
      errs.phone_number = "Must start with 07 and be 11 digits long";
    }

    // Check there is a qualifying detail
    if (!values.qualifying_detail.trim()) {
      errs.qualifying_detail = "Please provide details about your condition";
    }

    // Check preferred contact time is in the future
    // Create Date object from selected time
    const selected_date = new Date(values.preferred_contact_day);
    const hour = parseInt(values.preferred_contact_hour);
    selected_date.setHours(hour, 0, 0, 0);
    const now = new Date();
    // Check it's in the future
    if (selected_date < now) {
      errs.preferred_contact_day = "Please select a time in the future";
    }

    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    setServerError("");

  try {
    const preferred_contact_datetime = values.preferred_contact_day && values.preferred_contact_hour
      ? `${values.preferred_contact_day.toISOString().split("T")[0]}T${values.preferred_contact_hour}:00`
      : null;

    const res = await fetch(`${API_BASE}/leads/signup/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        preferred_contact_datetime,
        preferred_contact_day:  undefined,
        preferred_contact_hour: undefined,
      }),
    });
    const data = await res.json();

      if (res.ok) {
        setSuccess(true);
      } else {
        // Map DRF field errors back onto the form
        const fieldErrors = {};
        let generic = "";
        Object.entries(data).forEach(([key, msgs]) => {
          if (FIELDS.find((f) => f.name === key)) fieldErrors[key] = Array.isArray(msgs) ? msgs[0] : msgs;
          else generic += (Array.isArray(msgs) ? msgs[0] : msgs) + " ";
        });
        setErrors(fieldErrors);
        if (generic) setServerError(generic.trim());
      }
    } catch {
      setServerError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  };


  if (success) {
    return (
      <div className="signup-wrap">
        <div className="success-card">
          <div className="success-icon">✓</div>
          <h2>You're on the list.</h2>
          <p>We've received your details and will be in touch shortly to start the booking process.</p>
        </div>
      </div>
    );
  }


  return (
    <div className="signup-wrap">
      <div className="signup-card">
        <header className="signup-header">
          <p className="signup-eyebrow">Get Started</p>
          <h1 className="signup-title">Book your consultation</h1>
          <p className="signup-sub">Fill in your details below and we'll be in touch to arrange your appointment.</p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="signup-form">
          {FIELDS.map(({ name, label, type, placeholder, required }) => (
            <div key={name} className={`field-group ${errors[name] ? "has-error" : ""}`}>
              <label htmlFor={name} className="field-label">
                {label}
                {required && <span className="required">*</span>}
              </label>

              {type === "textarea" ? (
                <textarea
                  id={name}
                  name={name}
                  value={values[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  rows={4}
                  className="field-input field-textarea"
                />
              ) : (
                <input
                  id={name}
                  name={name}
                  type={type}
                  value={values[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  className="field-input"
                  autoComplete={name === "email" ? "email" : name === "name" ? "name" : undefined}
                />
              )}

              {errors[name] && <p className="field-error">{errors[name]}</p>}
            </div>
          ))}

          <div className="field-row">
            <div className={`field-group ${errors.preferred_contact_day ? "has-error" : ""}`}>
              <label className="field-label">Preferred date</label>
              <DatePicker
                selected={values.preferred_contact_day}
                onChange={handleDateChange}
                minDate={new Date()}
                dateFormat="dd MMM yyyy"
                className="field-input"
                placeholderText="Select a day"
              />
              {errors.preferred_contact_day && <p className="field-error">{errors.preferred_contact_day}</p>}
            </div>

            <div className={`field-group ${errors.preferred_contact_hour ? "has-error" : ""}`}>
              <label htmlFor="preferred_contact_hour" className="field-label">Preferred time</label>
              <select name="preferred_contact_hour" id="preferred_contact_hour"
                value={values.preferred_contact_hour} onChange={handleChange} className="field-input">
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
              {errors.preferred_contact_hour && <p className="field-error">{errors.preferred_contact_hour}</p>}
            </div>
          </div>

          {serverError && <div className="server-error">{serverError}</div>}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? <span className="spinner" /> : "Submit details"}
          </button>
        </form>
      </div>
    </div>
  );
}

