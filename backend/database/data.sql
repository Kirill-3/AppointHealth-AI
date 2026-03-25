-- AI was used in the generation of this dummy data

INSERT INTO roles (role_id, role_name) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'owner'),
    ('a0000000-0000-0000-0000-000000000002', 'admin'),
    ('a0000000-0000-0000-0000-000000000003', 'doctor');

INSERT INTO contact_platforms (contact_platform_id, platform_name) VALUES
    ('b0000000-0000-0000-0000-000000000001', 'WhatsApp');

INSERT INTO clinics (clinic_id, clinic_name) VALUES
    ('c0000000-0000-0000-0000-000000000001', 'Cardiff Central Clinic'),
    ('c0000000-0000-0000-0000-000000000002', 'Swansea Bay Clinic'),
    ('c0000000-0000-0000-0000-000000000003', 'Newport Health Clinic');


INSERT INTO clinic_details (
    detail_id,
    clinic_id,
    phone,
    email,
    website,
    street,
    city,
    postcode,
    country,
    operating_hours,
    services,
    social_media
) VALUES (
    gen_random_uuid(),
    'c0000000-0000-0000-0000-000000000001',  -- Cardiff Central Clinic
    '029 1234 5678',
    'info@cardiffspine.co.uk',
    'www.cardiffspine.co.uk',
    '123 Queen Street',
    'Cardiff',
    'CF10 1AA',
    'United Kingdom',  -- <- this is fine now
    '{
        "Monday": "9:00 AM - 5:00 PM",
        "Tuesday": "9:00 AM - 5:00 PM",
        "Wednesday": "9:00 AM - 5:00 PM",
        "Thursday": "9:00 AM - 5:00 PM",
        "Friday": "9:00 AM - 5:00 PM",
        "Saturday": "10:00 AM - 2:00 PM",
        "Sunday": "Closed"
    }'::jsonb,
    '[
        "Chiropractic Adjustment",
        "Massage Therapy",
        "Physiotherapy",
        "Acupuncture"
    ]'::jsonb,
    '{
        "Facebook": "facebook.com/CardiffSpine",
        "Instagram": "@cardiffspine",
        "Twitter": "@CardiffSpineChiro"
    }'::jsonb
);

INSERT INTO appointment_types (appointment_type_id, service_name, appointment_length, appointment_price, cancellation_fee_percentage) VALUES
    ('d0000000-0000-0000-0000-000000000001', 'Initial Consultation', '40 minutes', 120.00, 100.00),
    ('d0000000-0000-0000-0000-000000000002', 'Follow Up Treatment',  '20 minutes',  60.00,  50.00);


INSERT INTO staff (staff_id, staff_name, clinic_id, role_id, staff_email, outlook_calendar_link, password_hash) VALUES
    -- Cardiff Central Clinic
    ('e0000000-0000-0000-0000-000000000001', 'Dr. Helen Davies',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003',
        'helen.davies@cardiffclinic.com',
        NULL, '$2b$12$dummyhashforHelenDavies000000000000000000000000000000000'),
    ('e0000000-0000-0000-0000-000000000002', 'Rachel Thomas',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
        'rachel.thomas@cardiffclinic.com',
        NULL, '$2b$12$fXWSadFnlPuqkoStLS7T.OEqjRVt66FWc0.eGdxWBDcxszVl7kPUK'), -- Cardiffclinic123
    ('e0000000-0000-0000-0000-000000000003', 'Dr. James Morgan',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003',
        'james.morgan@cardiffclinic.com',
        'https://outlook.office365.com/owa/calendar/james.morgan@cardiffclinic.com/calendar.ics',
        '$2b$12$dummyhashforJamesMorgan000000000000000000000000000000000'),
    -- Swansea Bay Clinic
    ('e0000000-0000-0000-0000-000000000004', 'Dr. Sian Evans',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
        'sian.evans@swanseaclinic.com',
        NULL, '$2b$12$dummyhashforSianEvans0000000000000000000000000000000000'),
    ('e0000000-0000-0000-0000-000000000005', 'Mark Williams',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
        'mark.williams@swanseaclinic.com',
        NULL, '$2b$12$dummyhashforMarkWilliams00000000000000000000000000000000'),
    ('e0000000-0000-0000-0000-000000000006', 'Dr. Owen Phillips',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
        'owen.phillips@swanseaclinic.com',
        'https://outlook.office365.com/owa/calendar/owen.phillips@swanseaclinic.com/calendar.ics',
        '$2b$12$dummyhashforOwenPhillips00000000000000000000000000000000'),
    -- Newport Health Clinic
    ('e0000000-0000-0000-0000-000000000007', 'Dr. Cerys Jones',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003',
        'cerys.jones@newportclinic.com',
        NULL, '$2b$12$dummyhashforCerysJones000000000000000000000000000000000'),
    ('e0000000-0000-0000-0000-000000000008', 'Lisa Bennett',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001',
        'lisa.bennett@newportclinic.com',
        NULL, '$2b$12$dummyhashforLisaBennett000000000000000000000000000000000'),
    ('e0000000-0000-0000-0000-000000000009', 'Dr. Rhys Carter',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003',
        'rhys.carter@newportclinic.com',
        'https://outlook.office365.com/owa/calendar/rhys.carter@newportclinic.com/calendar.ics',
        '$2b$12$dummyhashforRhysCarter000000000000000000000000000000000'),  
    -- Admin (Lunax Digital)
    ('e0000000-0000-0000-0000-000000000010', 'Lunax Digital',
        NULL, 'a0000000-0000-0000-0000-000000000002',
        'lunax.digital@email.com',
        NULL, '$2b$12$ZGRca8ctp7Rk7w2LlLScT.3P5kGJ6v.04u.IoMZxGCgAveay.t1PK');


INSERT INTO customers (customer_id, customer_name, phone_number, customer_email, address, priority, contact_platform_id, lead_converted, do_not_contact, last_contacted, chased_up) VALUES
    ('f0000000-0000-0000-0000-000000000001', 'James Smith',   '07700900001', 'james.smith@email.com', '14 Willow Close, Cardiff, CF14 2AB', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '1 day',  FALSE),
    ('f0000000-0000-0000-0000-000000000002', 'Emily Brown',   '07700900002', 'emily.brown@email.com', '22 Green Lane, Cardiff, CF10 8TR', 'Urgent!',
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '3 days', TRUE),
    ('f0000000-0000-0000-0000-000000000003', 'Tom Davies',    '07700900003', 'tom.davies@email.com', '65 Cross Road, Cardiff, CF34 1PT', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '5 days', FALSE),
    ('f0000000-0000-0000-0000-000000000004', 'Sophie Taylor', '07700900004', 'sophie.taylor@email.com', '73 Big Avenue, Cardiff, CF5 6YH', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '2 days', FALSE);


INSERT INTO leads (lead_id, customer_id, qualifying_detail) VALUES
    ('a1000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000002',
        'Interested in initial consultation, mentioned chronic back pain. Budget flexible.'),
    ('a1000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000003',
        'Asked about follow up treatment pricing. Previously treated elsewhere.');


INSERT INTO conversations (conversation_id, customer_id, lead_id, contact_platform_id, clinic_id, follow_up_message_sent, start_datetime, end_datetime, last_message_datetime, status) VALUES
    (   -- James: no lead, converted directly, closed
        'b1000000-0000-0000-0000-000000000001',
        'f0000000-0000-0000-0000-000000000001', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '2 days', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day', 'closed'
    ),
    (   -- Emily: linked to lead, follow up sent, active
        'b1000000-0000-0000-0000-000000000002',
        'f0000000-0000-0000-0000-000000000002', 'a1000000-0000-0000-0000-000000000001',
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        TRUE, NOW() - INTERVAL '4 days', NULL, NOW() - INTERVAL '3 days', 'active'
    ),
    (   -- Tom: linked to lead, short, active
        'b1000000-0000-0000-0000-000000000003',
        'f0000000-0000-0000-0000-000000000003', 'a1000000-0000-0000-0000-000000000002',
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002',
        FALSE, NOW() - INTERVAL '5 days', NULL, NOW() - INTERVAL '5 days', 'active'
    ),
    (   -- Sophie: no lead, general enquiry, closed
        'b1000000-0000-0000-0000-000000000004',
        'f0000000-0000-0000-0000-000000000004', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003',
        FALSE, NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', 'closed'
    );


INSERT INTO appointments (customer_id, clinic_id, appointment_type_id, staff_id, appointment_datetime, reminder_sent, appointment_status, notes, conversation_id) VALUES
    (
        'f0000000-0000-0000-0000-000000000001', -- James Smith
        'c0000000-0000-0000-0000-000000000001', -- Cardiff Central Clinic
        'd0000000-0000-0000-0000-000000000001', -- Initial Consultation
        'e0000000-0000-0000-0000-000000000003', -- Dr. James Morgan
        NOW() + INTERVAL '4 days',
        FALSE, 'going ahead',
        'Patient mentioned lower back pain. First visit to clinic.',
        'b1000000-0000-0000-0000-000000000001'  -- James conversation
    );


INSERT INTO messages (conversation_id, message_timestamp, message_text, sender) VALUES
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days',                        'Hi, I would like to book an appointment please',                                                        'customer'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '1 minute',  'Hi James! I am the booking assistant. What type of appointment are you looking for?',                   'ai'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '3 minutes', 'I think I need an initial consultation, I have been having back pain',                                  'customer'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '4 minutes', 'Sorry to hear that. An initial consultation is 40 minutes and costs £120. Does that work for you?',    'ai'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '6 minutes', 'Yes that sounds good, what dates are available?',                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '7 minutes', 'Dr. James Morgan has availability in 4 days. Shall I book you in?',                                    'ai'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '9 minutes', 'Yes please',                                                                                            'customer'),
    ('b1000000-0000-0000-0000-000000000001', NOW() - INTERVAL '2 days' + INTERVAL '10 minutes','Perfect! You are booked in with Dr. James Morgan at Cardiff Central Clinic. See you soon!',             'ai'),

    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days',                        'Hello, how much does a consultation cost?',                                                             'customer'),
    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days' + INTERVAL '2 minutes', 'Hi Emily! An initial consultation is £120 for 40 minutes. Would you like to book?',                    'ai'),
    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days' + INTERVAL '5 minutes', 'That seems a bit expensive, do you offer any discounts?',                                               'customer'),
    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days' + INTERVAL '6 minutes', 'We do not currently offer discounts but the consultation includes a full assessment and treatment plan.','ai'),
    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '4 days' + INTERVAL '8 minutes', 'Ok let me think about it',                                                                              'customer'),
    ('b1000000-0000-0000-0000-000000000002', NOW() - INTERVAL '3 days',                        'Hi Emily, just following up — are you still interested in booking? We have availability this week.',    'ai'),

    ('b1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '5 days',                        'Hi, I was treated elsewhere and wanted to ask about follow up treatment',                               'customer'),
    ('b1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '5 days' + INTERVAL '3 minutes', 'Hi Tom! A follow up session is 20 minutes and costs £60. Would you like to know more or book?',        'ai'),
    ('b1000000-0000-0000-0000-000000000003', NOW() - INTERVAL '5 days' + INTERVAL '10 minutes','I will have a think and get back to you',                                                               'customer'),

    ('b1000000-0000-0000-0000-000000000004', NOW() - INTERVAL '3 days',                        'Hi, can you tell me what services you offer?',                                                          'customer'),
    ('b1000000-0000-0000-0000-000000000004', NOW() - INTERVAL '3 days' + INTERVAL '1 minute',  'Hi Sophie! We offer an initial consultation (40 mins, £120) and follow up treatment (20 mins, £60).',  'ai'),
    ('b1000000-0000-0000-0000-000000000004', NOW() - INTERVAL '3 days' + INTERVAL '4 minutes', 'Where are you located?',                                                                                'customer'),
    ('b1000000-0000-0000-0000-000000000004', NOW() - INTERVAL '3 days' + INTERVAL '5 minutes', 'We are at 8 Castle Road, Newport, NP20 4BX. Easy to reach by bus or car!',                             'ai'),
    ('b1000000-0000-0000-0000-000000000004', NOW() - INTERVAL '3 days' + INTERVAL '8 minutes', 'Great thanks for the info',                                                                             'customer');

INSERT INTO automation_emails (
    clinic_id,
    template_key,
    template_name,
    subject,
    body,
    trigger_type,
    trigger_offset_minutes,
    is_active
) VALUES
(
    'c0000000-0000-0000-0000-000000000001',
    'booked_appointment',
    'Booked Appointment Email',
    'Appointment confirmed for {{appointment_date}}',
    'Hi {{patient_name}},

Your appointment is booked for {{appointment_date}} at {{appointment_time}}.

Our address is:
{{clinic_street}}, {{clinic_city}}, {{clinic_postcode}}, {{clinic_country}}

If you have any questions, call us on {{clinic_phone}}.

Thanks,
{{clinic_name}}',
    'appointment_booked',
    NULL,
    TRUE
),
(
    'c0000000-0000-0000-0000-000000000001',
    'rescheduled_appointment',
    'Rescheduled Appointment Email',
    'Appointment rescheduled',
    'Hi {{patient_name}},

Your appointment has been rescheduled to {{appointment_date}} at {{appointment_time}}.

Our address is:
{{clinic_street}}, {{clinic_city}}, {{clinic_postcode}}, {{clinic_country}}

If you have any questions, call us on {{clinic_phone}}.

Thanks,
{{clinic_name}}',
    'appointment_rescheduled',
    NULL,
    TRUE
),
(
    'c0000000-0000-0000-0000-000000000001',
    'cancelled_appointment',
    'Cancelled Appointment Email',
    'Appointment cancelled',
    'Hi {{patient_name}},

Your appointment has been cancelled.

Please contact us if you need to rebook.

Thanks,
{{clinic_name}}',
    'appointment_cancelled',
    NULL,
    TRUE
),
(
    'c0000000-0000-0000-0000-000000000001',
    'reminder_24h',
    '24 Hour Appointment Reminder',
    'Reminder: appointment tomorrow',
    'Hi {{patient_name}},

This is a reminder that you have an appointment on {{appointment_date}} at {{appointment_time}}.

Our address is:
{{clinic_street}}, {{clinic_city}}, {{clinic_postcode}}, {{clinic_country}}

If you have any questions, call us on {{clinic_phone}}.

Thanks,
{{clinic_name}}',
    'before_appointment',
    1440,
    TRUE
),
(
    'c0000000-0000-0000-0000-000000000001',
    'reminder_1h',
    '1 Hour Appointment Reminder',
    'Reminder: appointment in 1 hour',
    'Hi {{patient_name}},

This is a reminder that your appointment is at {{appointment_time}} in 1 hour.

Our address is:
{{clinic_street}}, {{clinic_city}}, {{clinic_postcode}}, {{clinic_country}}

If you have any questions, call us on {{clinic_phone}}.

Thanks,
{{clinic_name}}',
    'before_appointment',
    60,
    TRUE
);