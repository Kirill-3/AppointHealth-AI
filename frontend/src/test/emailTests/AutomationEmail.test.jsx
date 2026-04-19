import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AutomationEmail from "../../pages/clinic-info/AutomationEmail";

const mockTemplates = [
  {
    email_id: "1",
    template_name: "1 Hour Appointment Reminder",
    template_key: "reminder_1h",
    subject: "Reminder: appointment in 1 hour",
    body: "Hi {patient_name}",
    trigger_type: "before_appointment",
    trigger_offset_minutes: 60,
    is_active: true,
  },
  {
    email_id: "2",
    template_name: "Cancelled Appointment Email",
    template_key: "cancelled_appointment",
    subject: "Appointment cancelled",
    body: "Your appointment has been cancelled.",
    trigger_type: "immediate",
    trigger_offset_minutes: 0,
    is_active: true,
  },
];

describe("AutomationEmail", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading state first", () => {

    // This checks the initial user experience before any templates are returned.
    // A visible loading message makes the page feel responsive instead of broken.
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));

    render(<AutomationEmail />);

    expect(screen.getByText(/loading templates/i)).toBeInTheDocument();
  });

  it("renders templates after fetch", async () => {
    // This test confirms that template data returned from the API is actually shown in the interface once loading finishes.
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTemplates),
        })
      )
    );

    render(<AutomationEmail />);

    expect(await screen.findByRole( "button", { name: "1 Hour Appointment Reminder"})).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancelled Appointment Email" })).toBeInTheDocument();
  });

  it("switches active template when sidebar button clicked", async () => {
    // This makes sure an admin can move between different templates and that the correct subject/body appears for the selected one.
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTemplates),
        })
      )
    );

    const user = userEvent.setup();
    render(<AutomationEmail />);

    await screen.findByRole("button", { name: "1 Hour Appointment Reminder" });

    await user.click(screen.getByRole("button", { name: "Cancelled Appointment Email" }));

    expect(screen.getByDisplayValue("Appointment cancelled")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("Your appointment has been cancelled.")
    ).toBeInTheDocument();
  });

  it("updates the body textarea when edited", async () => {
    // This checks that the form is genuinely editable, which is one of the main purposes of the page.
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockTemplates),
        })
      )
    );

    const user = userEvent.setup();
    render(<AutomationEmail />);

    const textarea = await screen.findByDisplayValue("Hi {patient_name}");
    await user.clear(textarea);
    await user.type(textarea, "Updated body");

    expect(screen.getByDisplayValue("Updated body")).toBeInTheDocument();
  });

  it("saves the active template", async () => {
    // This test covers the most important user action on the page: making a change and saving it back to the backend successfully.
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockTemplates),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            ...mockTemplates[0],
            body: "Updated body",
          }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const user = userEvent.setup();
    render(<AutomationEmail />);

    const textarea = await screen.findByDisplayValue("Hi {patient_name}");
    await user.clear(textarea);
    await user.type(textarea, "Updated body");

    await user.click(screen.getByRole("button", { name: /save email/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    expect(await screen.findByText(/email saved/i)).toBeInTheDocument();
  });
});