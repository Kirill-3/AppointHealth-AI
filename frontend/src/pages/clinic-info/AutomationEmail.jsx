import { useEffect, useMemo, useState } from "react";
import "../../styles/AutomationEmail.css";
import useActiveClinicId from "../../hooks/useActiveClinicId";

function AutomationEmail() {
  const activeClinicId = useActiveClinicId()
  const [templates, setTemplates] = useState([]);
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('')

  const baseUrl = useMemo(() => {
    const qs = new URLSearchParams()
    if (activeClinicId) {
      qs.set('clinic_id', activeClinicId)
    }
    const query = qs.toString()
    return `http://127.0.0.1:8000/api/clinic-info/automation-emails/${query ? `?${query}` : ''}`
  }, [activeClinicId])

  useEffect(() => {
    let cancelled = false

    async function loadTemplates() {
      try {
        setLoading(true)
        setError('')

        const res = await fetch(baseUrl, {
          credentials: 'include',
        })

        if (!res.ok) {
          const text = await res.text()
          throw new Error(`Failed to fetch templates: ${res.status}${text ? ` - ${text}` : ''}`)
        }

        const data = await res.json()

        if (cancelled) return

        setTemplates(Array.isArray(data) ? data : [])
        if (Array.isArray(data) && data.length > 0) {
          setActiveTemplateId(data[0].email_id)
        } else {
          setActiveTemplateId(null)
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Error fetching automation emails:', err)
          setError(err.message || 'Failed to load templates.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadTemplates()

    return () => {
      cancelled = true
    }
  }, [baseUrl])

  const activeTemplate = templates.find(
    (template) => template.email_id === activeTemplateId
  );

  const updateActiveTemplateField = (field, value) => {
    setTemplates((prevTemplates) =>
      prevTemplates.map((template) =>
        template.email_id === activeTemplateId
          ? { ...template, [field]: value }
          : template
      )
    )
  }

const handleSave = async () => {
if (!activeTemplate) return;

    try {
      setError('')

      const qs = new URLSearchParams()
      if (activeClinicId) {
        qs.set('clinic_id', activeClinicId)
      }

      const res = await fetch(
        `http://127.0.0.1:8000/api/clinic-info/automation-emails/${activeTemplate.email_id}/${qs.toString() ? `?${qs.toString()}` : ''}`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            clinic_id: activeClinicId,
            template_name: activeTemplate.template_name,
            template_key: activeTemplate.template_key,
            subject: activeTemplate.subject,
            body: activeTemplate.body,
            trigger_type: activeTemplate.trigger_type,
            trigger_offset_minutes: activeTemplate.trigger_offset_minutes,
            is_active: activeTemplate.is_active,
          }),
        }
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(`Failed to save template: ${res.status}${text ? ` - ${text}` : ''}`)
      }

      const data = await res.json()

      setTemplates((prevTemplates) =>
        prevTemplates.map((template) =>
          template.email_id === data.email_id ? data : template
        )
      )

      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Error saving automation email:', err)
      setError(err.message || 'Failed to save template.')
    }
  }

  if (loading) return <p>Loading templates...</p>;
  if (error) return <p className="automation-error">{error}</p>
  if (!activeTemplate) return <p>No templates found.</p>;

  return (
    <section className="automation-section">
      <div className="automation-card">
        <h2 className="automation-card-title">Automation Emails</h2>

        <div className="automation-layout">
          {/* Left side menu for choosing which email template to edit */}
          <div className="automation-sidebar">
            {templates.map((template) => (
              <button
                key={template.email_id}
                type="button"
                className={
                  activeTemplateId === template.email_id
                    ? "side-btn active"
                    : "side-btn"
                }
                onClick={() => setActiveTemplateId(template.email_id)}
              >
                {template.template_name}
              </button>
            ))}
          </div>

          {/* Right side editor */}
          <div className="automation-editor">
            <h3 className="automation-editor-title">{activeTemplate.template_name}</h3>

            <label className="automation-label">Subject</label>
              <input
              className="automation-input"
              value={activeTemplate.subject || ''}
              onChange={(e) => updateActiveTemplateField('subject', e.target.value)}
            />

            <label className="automation-label">Email Template</label>
            <textarea
              className="automation-textarea"
              value={activeTemplate.body || ''}
              onChange={(e) => updateActiveTemplateField('body', e.target.value)}
              rows="12"
            />

            <button type="button" className="automation-button" onClick={handleSave}>
              Save Email
            </button>

            {saved && <p className="automation-saved">Email saved.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AutomationEmail;