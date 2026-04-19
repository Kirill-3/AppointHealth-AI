import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AutomationEmail from "./AutomationEmail";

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
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));

    render(<AutomationEmail />);

    expect(screen.getByText(/loading templates/i)).toBeInTheDocument();
  });

  it("renders templates after fetch", async () => {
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

    expect(await screen.findByText("1 Hour Appointment Reminder")).toBeInTheDocument();
    expect(screen.getByText("Cancelled Appointment Email")).toBeInTheDocument();
  });

  it("switches active template when sidebar button clicked", async () => {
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

    await screen.findByText("1 Hour Appointment Reminder");

    await user.click(screen.getByText("Cancelled Appointment Email"));

    expect(screen.getByDisplayValue("Appointment cancelled")).toBeInTheDocument();
    expect(
      screen.getByDisplayValue("Your appointment has been cancelled.")
    ).toBeInTheDocument();
  });

  it("updates the body textarea when edited", async () => {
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