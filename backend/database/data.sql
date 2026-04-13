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
) VALUES 

-- 🟢 Cardiff Central Clinic (already working, included for completeness)
(
    gen_random_uuid(),
    'c0000000-0000-0000-0000-000000000001',
    '029 1234 5678',
    'info@cardiffspine.co.uk',
    'www.cardiffspine.co.uk',
    '123 Queen Street',
    'Cardiff',
    'CF10 1AA',
    'United Kingdom',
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
),

-- 🔵 Swansea Bay Clinic
(
    gen_random_uuid(),
    'c0000000-0000-0000-0000-000000000002',
    '01792 123456',
    'info@swanseabayclinic.co.uk',
    'www.swanseabayclinic.co.uk',
    '45 Marina Road',
    'Swansea',
    'SA1 1AB',
    'United Kingdom',
    '{
        "Monday": "8:30 AM - 5:30 PM",
        "Tuesday": "8:30 AM - 5:30 PM",
        "Wednesday": "8:30 AM - 5:30 PM",
        "Thursday": "8:30 AM - 5:30 PM",
        "Friday": "8:30 AM - 4:00 PM",
        "Saturday": "Closed",
        "Sunday": "Closed"
    }'::jsonb,
    '[
        "Physiotherapy",
        "Sports Massage",
        "Rehabilitation"
    ]'::jsonb,
    '{
        "Facebook": "facebook.com/SwanseaBayClinic",
        "Instagram": "@swanseabayclinic"
    }'::jsonb
),

-- 🟣 Newport Health Clinic
(
    gen_random_uuid(),
    'c0000000-0000-0000-0000-000000000003',
    '01633 654321',
    'contact@newporthealthclinic.co.uk',
    'www.newporthealthclinic.co.uk',
    '78 High Street',
    'Newport',
    'NP20 1GH',
    'United Kingdom',
    '{
        "Monday": "9:00 AM - 6:00 PM",
        "Tuesday": "9:00 AM - 6:00 PM",
        "Wednesday": "9:00 AM - 6:00 PM",
        "Thursday": "9:00 AM - 6:00 PM",
        "Friday": "9:00 AM - 5:00 PM",
        "Saturday": "10:00 AM - 2:00 PM",
        "Sunday": "Closed"
    }'::jsonb,
    '[
        "General Practice",
        "Health Screening",
        "Vaccinations"
    ]'::jsonb,
    '{
        "Facebook": "facebook.com/NewportHealthClinic",
        "Twitter": "@NewportHealth"
    }'::jsonb
);

INSERT INTO appointment_types (appointment_type_id, service_name, appointment_length, appointment_price, cancellation_fee_percentage) VALUES
    ('d0000000-0000-0000-0000-000000000001', 'Initial Consultation', '40 minutes', 120.00, 100.00),
    ('d0000000-0000-0000-0000-000000000002', 'Follow Up Treatment',  '20 minutes',  60.00,  50.00);


INSERT INTO staff (staff_id, staff_name, clinic_id, role_id, staff_email, google_calendar_link, password_hash) VALUES
    -- Cardiff Central Clinic
    ('e0000000-0000-0000-0000-000000000001', 'Dr. Helen Davies',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003',
        'helen.davies@cardiffclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforHelenDavies000000000000000000000000000000000'),

    ('e0000000-0000-0000-0000-000000000002', 'Rachel Thomas',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001',
        'rachel.thomas@cardiffclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$fXWSadFnlPuqkoStLS7T.OEqjRVt66FWc0.eGdxWBDcxszVl7kPUK'),

    ('e0000000-0000-0000-0000-000000000003', 'Dr. James Morgan',
        'c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003',
        'james.morgan@cardiffclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforJamesMorgan000000000000000000000000000000000'),

    -- Swansea Bay Clinic
    ('e0000000-0000-0000-0000-000000000004', 'Dr. Sian Evans',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
        'sian.evans@swanseaclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforSianEvans0000000000000000000000000000000000'),

    ('e0000000-0000-0000-0000-000000000005', 'Mark Williams',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001',
        'mark.williams@swanseaclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforMarkWilliams00000000000000000000000000000000'),

    ('e0000000-0000-0000-0000-000000000006', 'Dr. Owen Phillips',
        'c0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000003',
        'owen.phillips@swanseaclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforOwenPhillips00000000000000000000000000000000'),

    -- Newport Health Clinic
    ('e0000000-0000-0000-0000-000000000007', 'Dr. Cerys Jones',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003',
        'cerys.jones@newportclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforCerysJones000000000000000000000000000000000'),

    ('e0000000-0000-0000-0000-000000000008', 'Lisa Bennett',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001',
        'lisa.bennett@newportclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforLisaBennett000000000000000000000000000000000'),

    ('e0000000-0000-0000-0000-000000000009', 'Dr. Rhys Carter',
        'c0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003',
        'rhys.carter@newportclinic.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$dummyhashforRhysCarter000000000000000000000000000000000'),

    -- Admin (Lunax Digital)
    ('e0000000-0000-0000-0000-000000000010', 'Lunax Digital',
        NULL, 'a0000000-0000-0000-0000-000000000002',
        'lunax.digital@email.com',
        'https://calendar.google.com/calendar/u/0/r',
        '$2b$12$ZGRca8ctp7Rk7w2LlLScT.3P5kGJ6v.04u.IoMZxGCgAveay.t1PK');


INSERT INTO customers (customer_id, customer_name, phone_number, customer_email, address, priority, contact_platform_id, lead_converted, do_not_contact, last_contacted, chased_up) VALUES
    ('f0000000-0000-0000-0000-000000000001', 'James Smith',     '07700900001', 'james.smith@email.com', '14 Willow Close, Cardiff, CF14 2AB', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '1 day',   FALSE),
    ('f0000000-0000-0000-0000-000000000002', 'Emily Brown',     '07700900002', 'emily.brown@email.com', '22 Green Lane, Cardiff, CF10 8TR', 'Urgent!',
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '3 days',  TRUE),
    ('f0000000-0000-0000-0000-000000000003', 'Tom Davies',      '07700900003', 'tom.davies@email.com', '65 Cross Road, Cardiff, CF34 1PT', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '5 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000004', 'Sophie Taylor',   '07700900004', 'sophie.taylor@email.com', '73 Big Avenue, Cardiff, CF5 6YH', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '2 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000005', 'David Hughes',    '07700900005', 'david.hughes@email.com', '8 Heathfield Road, Cardiff, CF14 3LN', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '6 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000006', 'Megan Lewis',     '07700900006', 'megan.lewis@email.com', '31 Elm Street, Cardiff, CF24 4HJ', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '7 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000007', 'Ryan Griffiths',  '07700900007', 'ryan.griffiths@email.com', '5 Castle Crescent, Cardiff, CF11 9DP', 'High',
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '1 day',   FALSE),
    ('f0000000-0000-0000-0000-000000000008', 'Hannah Rees',     '07700900008', 'hannah.rees@email.com', '47 Birch Grove, Cardiff, CF23 7NE', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '8 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000009', 'Liam Patel',      '07700900009', 'liam.patel@email.com', '19 Oakwood Drive, Cardiff, CF5 2QR', 'Urgent!',
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '4 days',  TRUE),
    ('f0000000-0000-0000-0000-000000000010', 'Chloe Jenkins',   '07700900010', 'chloe.jenkins@email.com', '56 Riverside Terrace, Cardiff, CF11 6BW', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '10 days', FALSE),
    ('f0000000-0000-0000-0000-000000000011', 'Oliver Price',    '07700900011', 'oliver.price@email.com', '3 Maple Court, Cardiff, CF3 5TG', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '9 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000012', 'Lucy Morgan',     '07700900012', 'lucy.morgan@email.com', '88 Station Road, Cardiff, CF15 7UX', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '2 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000013', 'Ethan Williams',  '07700900013', 'ethan.williams@email.com', '12 Hawthorn Way, Cardiff, CF14 1KS', 'High',
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '12 days', FALSE),
    ('f0000000-0000-0000-0000-000000000014', 'Isla Roberts',    '07700900014', 'isla.roberts@email.com', '29 Pembroke Place, Cardiff, CF10 3MF', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '3 days',  FALSE),
    ('f0000000-0000-0000-0000-000000000015', 'Jack Edwards',    '07700900015', 'jack.edwards@email.com', '41 Linden Avenue, Cardiff, CF23 8RE', NULL,
        'b0000000-0000-0000-0000-000000000001', FALSE, FALSE, NOW() - INTERVAL '6 days',  TRUE),
    ('f0000000-0000-0000-0000-000000000016', 'Amelia Thomas',   '07700900016', 'amelia.thomas@email.com', '7 Ash Lane, Cardiff, CF24 2WP', NULL,
        'b0000000-0000-0000-0000-000000000001', TRUE,  FALSE, NOW() - INTERVAL '1 day',   FALSE);


INSERT INTO leads (lead_id, customer_id, qualifying_detail, clinic_id) VALUES
    ('a1000000-0000-0000-0000-000000000001', 'f0000000-0000-0000-0000-000000000002',
        'Interested in initial consultation, mentioned chronic back pain. Budget flexible.', 'c0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000002', 'f0000000-0000-0000-0000-000000000003',
        'Asked about follow up treatment pricing. Previously treated elsewhere.', 'c0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000003', 'f0000000-0000-0000-0000-000000000009',
        'Enquired about physiotherapy for knee injury. Wants evening appointments.', 'c0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000004', 'f0000000-0000-0000-0000-000000000012',
        'Interested in massage therapy. Asked about Saturday availability.', 'c0000000-0000-0000-0000-000000000001'),
    ('a1000000-0000-0000-0000-000000000005', 'f0000000-0000-0000-0000-000000000015',
        'Recurring neck pain, looking for chiropractic adjustment options.', 'c0000000-0000-0000-0000-000000000001');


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
    ),
    (   -- David: Cardiff, booked directly, closed
        'b1000000-0000-0000-0000-000000000005',
        'f0000000-0000-0000-0000-000000000005', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '6 days', NOW() - INTERVAL '5 days', NOW() - INTERVAL '5 days', 'closed'
    ),
    (   -- Megan: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000006',
        'f0000000-0000-0000-0000-000000000006', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '7 days', NOW() - INTERVAL '6 days', NOW() - INTERVAL '6 days', 'closed'
    ),
    (   -- Ryan: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000007',
        'f0000000-0000-0000-0000-000000000007', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '1 day', NULL, NOW() - INTERVAL '1 day', 'closed'
    ),
    (   -- Hannah: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000008',
        'f0000000-0000-0000-0000-000000000008', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '8 days', NOW() - INTERVAL '7 days', NOW() - INTERVAL '7 days', 'closed'
    ),
    (   -- Liam: Cardiff, lead, still active
        'b1000000-0000-0000-0000-000000000009',
        'f0000000-0000-0000-0000-000000000009', 'a1000000-0000-0000-0000-000000000003',
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        TRUE, NOW() - INTERVAL '4 days', NULL, NOW() - INTERVAL '3 days', 'active'
    ),
    (   -- Chloe: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000010',
        'f0000000-0000-0000-0000-000000000010', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '10 days', NOW() - INTERVAL '9 days', NOW() - INTERVAL '9 days', 'closed'
    ),
    (   -- Oliver: Swansea, booked, closed
        'b1000000-0000-0000-0000-000000000011',
        'f0000000-0000-0000-0000-000000000011', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002',
        FALSE, NOW() - INTERVAL '9 days', NOW() - INTERVAL '8 days', NOW() - INTERVAL '8 days', 'closed'
    ),
    (   -- Lucy: Cardiff, lead, active
        'b1000000-0000-0000-0000-000000000012',
        'f0000000-0000-0000-0000-000000000012', 'a1000000-0000-0000-0000-000000000004',
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '2 days', NULL, NOW() - INTERVAL '1 day', 'active'
    ),
    (   -- Ethan: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000013',
        'f0000000-0000-0000-0000-000000000013', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '12 days', NOW() - INTERVAL '11 days', NOW() - INTERVAL '11 days', 'closed'
    ),
    (   -- Isla: Newport, booked, closed
        'b1000000-0000-0000-0000-000000000014',
        'f0000000-0000-0000-0000-000000000014', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003',
        FALSE, NOW() - INTERVAL '3 days', NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days', 'closed'
    ),
    (   -- Jack: Cardiff, lead, active
        'b1000000-0000-0000-0000-000000000015',
        'f0000000-0000-0000-0000-000000000015', 'a1000000-0000-0000-0000-000000000005',
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        TRUE, NOW() - INTERVAL '6 days', NULL, NOW() - INTERVAL '5 days', 'active'
    ),
    (   -- Amelia: Cardiff, booked, closed
        'b1000000-0000-0000-0000-000000000016',
        'f0000000-0000-0000-0000-000000000016', NULL,
        'b0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        FALSE, NOW() - INTERVAL '1 day', NULL, NOW() - INTERVAL '1 day', 'closed'
    );


INSERT INTO appointments (
    customer_id, clinic_id, appointment_type_id, staff_id, appointment_datetime, 
    reminder_sent, appointment_status, notes, conversation_id, pushed_to_calendar
) VALUES
    (   -- James: Cardiff, Wednesday (future)
        'f0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003',
        NOW() + INTERVAL '4 days',
        FALSE, 'going ahead',
        'Patient mentioned lower back pain. First visit to clinic.',
        'b1000000-0000-0000-0000-000000000001',
        FALSE
    ),
    (   -- David: Cardiff, Monday (past, completed)
        'f0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001',
        (DATE_TRUNC('week', NOW()) + INTERVAL '0 days' + INTERVAL '10 hours'),
        TRUE, 'completed',
        'Full assessment completed. Recommended follow up in 2 weeks.',
        'b1000000-0000-0000-0000-000000000005',
        FALSE
    ),
    (   -- Megan: Cardiff, Tuesday (past, completed)
        'f0000000-0000-0000-0000-000000000006', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000003',
        (DATE_TRUNC('week', NOW()) + INTERVAL '1 day' + INTERVAL '14 hours'),
        TRUE, 'completed',
        'Follow up treatment. Patient reports improvement.',
        'b1000000-0000-0000-0000-000000000006',
        FALSE
    ),
    (   -- Ryan: Cardiff, Tuesday (past, completed)
        'f0000000-0000-0000-0000-000000000007', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001',
        (DATE_TRUNC('week', NOW()) + INTERVAL '1 day' + INTERVAL '11 hours'),
        TRUE, 'completed',
        'New patient. Shoulder pain from sports injury.',
        'b1000000-0000-0000-0000-000000000007',
        FALSE
    ),
    (   -- Hannah: Cardiff, Wednesday (past, completed)
        'f0000000-0000-0000-0000-000000000008', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003',
        (DATE_TRUNC('week', NOW()) - INTERVAL '4 days' + INTERVAL '9 hours'),
        TRUE, 'completed',
        'Initial consultation. Chronic headaches, referred for follow up.',
        'b1000000-0000-0000-0000-000000000008',
        FALSE
    ),
    (   -- Chloe: Cardiff, Thursday (past, completed)
        'f0000000-0000-0000-0000-000000000010', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000001',
        (DATE_TRUNC('week', NOW()) - INTERVAL '3 days' + INTERVAL '15 hours'),
        TRUE, 'completed',
        'Follow up. Responding well to treatment plan.',
        'b1000000-0000-0000-0000-000000000010',
        FALSE
    ),
    (   -- Ethan: Cardiff, Friday (past, completed)
        'f0000000-0000-0000-0000-000000000013', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000003',
        (DATE_TRUNC('week', NOW()) - INTERVAL '2 days' + INTERVAL '10 hours'),
        TRUE, 'completed',
        'Initial consultation for hip pain. Long-standing issue.',
        'b1000000-0000-0000-0000-000000000013',
        FALSE
    ),
    (   -- Amelia: Cardiff, Friday (future, going ahead)
        'f0000000-0000-0000-0000-000000000016', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001',
        (DATE_TRUNC('week', NOW()) + INTERVAL '4 days' + INTERVAL '11 hours'),
        FALSE, 'going ahead',
        'New patient referral. Lower back and sciatica.',
        'b1000000-0000-0000-0000-000000000016',
        FALSE
    ),
    (   -- David: Cardiff, Saturday follow up (past, completed)
        'f0000000-0000-0000-0000-000000000005', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000002', 'e0000000-0000-0000-0000-000000000003',
        (DATE_TRUNC('week', NOW()) - INTERVAL '1 day' + INTERVAL '10 hours'),
        TRUE, 'completed',
        'Follow up from Monday consultation. Good progress.',
        NULL,
        FALSE
    ),
    (   -- Emily: Cardiff, cancelled
        'f0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000001',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000001',
        (DATE_TRUNC('week', NOW()) + INTERVAL '2 days' + INTERVAL '14 hours'),
        FALSE, 'cancelled',
        'Patient cancelled due to scheduling conflict.',
        'b1000000-0000-0000-0000-000000000002',
        FALSE
    ),
    (   -- Oliver: Swansea, Thursday (past, completed)
        'f0000000-0000-0000-0000-000000000011', 'c0000000-0000-0000-0000-000000000002',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000004',
        (DATE_TRUNC('week', NOW()) - INTERVAL '3 days' + INTERVAL '11 hours'),
        TRUE, 'completed',
        'Initial assessment. Referred from GP for chronic back pain.',
        'b1000000-0000-0000-0000-000000000011',
        FALSE
    ),
    (   -- Isla: Newport, Wednesday (past, completed)
        'f0000000-0000-0000-0000-000000000014', 'c0000000-0000-0000-0000-000000000003',
        'd0000000-0000-0000-0000-000000000001', 'e0000000-0000-0000-0000-000000000007',
        (DATE_TRUNC('week', NOW()) - INTERVAL '4 days' + INTERVAL '13 hours'),
        TRUE, 'completed',
        'First visit. Knee pain after running.',
        'b1000000-0000-0000-0000-000000000014',
        FALSE
    );

INSERT INTO messages (conversation_id, message_timestamp, message_text, sender) VALUES
    -- James (Cardiff, 9am conversation)
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours',       'Hi, I would like to book an appointment please',                                                        'customer'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 1 min', 'Hi James! I am the booking assistant. What type of appointment are you looking for?',                   'ai'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 3 min', 'I think I need an initial consultation, I have been having back pain',                                  'customer'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 4 min', 'Sorry to hear that. An initial consultation is 40 minutes and costs £120. Does that work for you?',    'ai'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 6 min', 'Yes that sounds good, what dates are available?',                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 7 min', 'Dr. James Morgan has availability in 4 days. Shall I book you in?',                                    'ai'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 9 min', 'Yes please',                                                                                            'customer'),
    ('b1000000-0000-0000-0000-000000000001', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '9 hours 10 min','Perfect! You are booked in with Dr. James Morgan at Cardiff Central Clinic. See you soon!',             'ai'),

    -- Emily (Cardiff, 11am conversation)
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '11 hours',       'Hello, how much does a consultation cost?',                                                            'customer'),
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '11 hours 2 min', 'Hi Emily! An initial consultation is £120 for 40 minutes. Would you like to book?',                   'ai'),
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '11 hours 5 min', 'That seems a bit expensive, do you offer any discounts?',                                              'customer'),
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '11 hours 6 min', 'We do not currently offer discounts but the consultation includes a full assessment and treatment plan.','ai'),
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '11 hours 8 min', 'Ok let me think about it',                                                                             'customer'),
    ('b1000000-0000-0000-0000-000000000002', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '10 hours',       'Hi Emily, just following up. Are you still interested in booking? We have availability this week.',     'ai'),

    -- Tom (Swansea, 2pm conversation)
    ('b1000000-0000-0000-0000-000000000003', DATE_TRUNC('day', NOW()) - INTERVAL '5 days' + INTERVAL '14 hours',       'Hi, I was treated elsewhere and wanted to ask about follow up treatment',                               'customer'),
    ('b1000000-0000-0000-0000-000000000003', DATE_TRUNC('day', NOW()) - INTERVAL '5 days' + INTERVAL '14 hours 3 min', 'Hi Tom! A follow up session is 20 minutes and costs £60. Would you like to know more or book?',       'ai'),
    ('b1000000-0000-0000-0000-000000000003', DATE_TRUNC('day', NOW()) - INTERVAL '5 days' + INTERVAL '14 hours 10 min','I will have a think and get back to you',                                                              'customer'),

    -- Sophie (Newport, 4pm conversation)
    ('b1000000-0000-0000-0000-000000000004', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '16 hours',       'Hi, can you tell me what services you offer?',                                                         'customer'),
    ('b1000000-0000-0000-0000-000000000004', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '16 hours 1 min', 'Hi Sophie! We offer an initial consultation (40 mins, £120) and follow up treatment (20 mins, £60).', 'ai'),
    ('b1000000-0000-0000-0000-000000000004', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '16 hours 4 min', 'Where are you located?',                                                                               'customer'),
    ('b1000000-0000-0000-0000-000000000004', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '16 hours 5 min', 'We are at 8 Castle Road, Newport, NP20 4BX. Easy to reach by bus or car!',                            'ai'),
    ('b1000000-0000-0000-0000-000000000004', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '16 hours 8 min', 'Great thanks for the info',                                                                            'customer'),

    -- David (Cardiff, 10am conversation)
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours',       'Hi there, I have been having really bad back pain for weeks now',                                       'customer'),
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours 1 min', 'Hi David! Sorry to hear that. We can help. Would you like to book an initial consultation?',            'ai'),
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours 3 min', 'Yes please, what availability do you have?',                                                             'customer'),
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours 4 min', 'Dr. Helen Davies has a slot on Monday at 10am. Shall I book you in?',                                   'ai'),
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours 6 min', 'That works perfectly, thank you',                                                                        'customer'),
    ('b1000000-0000-0000-0000-000000000005', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '10 hours 7 min', 'You are booked in for Monday at 10am with Dr. Helen Davies. See you then!',                             'ai'),

    -- Megan (Cardiff, 1pm conversation)
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours',       'Hello, I had treatment at another clinic and want to continue here',                                    'customer'),
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours 2 min', 'Hi Megan! We can arrange a follow up treatment for you. It is 20 minutes and costs £60.',              'ai'),
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours 4 min', 'That sounds great. Do you have anything on Tuesday afternoon?',                                          'customer'),
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours 5 min', 'Yes! Dr. James Morgan has a slot at 2pm on Tuesday. Shall I confirm?',                                  'ai'),
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours 7 min', 'Yes please',                                                                                             'customer'),
    ('b1000000-0000-0000-0000-000000000006', DATE_TRUNC('day', NOW()) - INTERVAL '7 days' + INTERVAL '13 hours 8 min', 'All confirmed! Tuesday at 2pm with Dr. James Morgan.',                                                   'ai'),

    -- Ryan (Cardiff, 8am early conversation)
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours',       'Hi, I injured my shoulder playing rugby and need to see someone',                                        'customer'),
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours 1 min', 'Hi Ryan! An initial consultation would be best. It is 40 minutes at £120. Would you like to book?',    'ai'),
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours 3 min', 'Yes, as soon as possible please',                                                                        'customer'),
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours 4 min', 'We have a slot on Tuesday at 11am with Dr. Helen Davies. Does that work?',                               'ai'),
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours 5 min', 'Perfect, book me in',                                                                                    'customer'),
    ('b1000000-0000-0000-0000-000000000007', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '8 hours 6 min', 'Done! Tuesday at 11am. Hope you feel better soon!',                                                      'ai'),

    -- Hannah (Cardiff, 3pm conversation)
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours',       'I keep getting headaches and my GP suggested chiropractic care',                                        'customer'),
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours 2 min', 'Hi Hannah! We can definitely help with that. Would you like an initial consultation?',                  'ai'),
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours 5 min', 'Yes please, what times are free?',                                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours 6 min', 'Dr. James Morgan is free Wednesday at 9am. Shall I book?',                                              'ai'),
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours 8 min', 'Yes that is fine',                                                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000008', DATE_TRUNC('day', NOW()) - INTERVAL '8 days' + INTERVAL '15 hours 9 min', 'Booked! Wednesday 9am with Dr. James Morgan.',                                                           'ai'),

    -- Liam (Cardiff, 12pm lunchtime conversation)
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '12 hours',       'Hi, I have a knee injury and was wondering about physiotherapy',                                        'customer'),
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '12 hours 2 min', 'Hi Liam! We offer physiotherapy sessions. An initial consultation is 40 minutes at £120.',              'ai'),
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '12 hours 5 min', 'Do you have any evening appointments available?',                                                        'customer'),
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '12 hours 6 min', 'Our last appointments are at 4pm on weekdays. Would that work?',                                        'ai'),
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '4 days' + INTERVAL '12 hours 9 min', 'Let me check my schedule and get back to you',                                                           'customer'),
    ('b1000000-0000-0000-0000-000000000009', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '10 hours',       'Hi Liam, just checking in. Would you like to book that consultation?',                                 'ai'),

    -- Chloe (Cardiff, 4pm conversation)
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours',       'Hi, I need a follow up appointment. I was seen a few weeks ago',                                       'customer'),
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours 1 min', 'Hi Chloe! A follow up is 20 minutes at £60. When would suit you?',                                    'ai'),
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours 3 min', 'Thursday afternoon ideally',                                                                            'customer'),
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours 4 min', 'Dr. Helen Davies has 3pm on Thursday. Shall I confirm?',                                                'ai'),
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours 5 min', 'Yes please!',                                                                                           'customer'),
    ('b1000000-0000-0000-0000-000000000010', DATE_TRUNC('day', NOW()) - INTERVAL '10 days' + INTERVAL '16 hours 6 min', 'Confirmed! Thursday at 3pm.',                                                                           'ai'),

    -- Oliver (Swansea, 11am conversation)
    ('b1000000-0000-0000-0000-000000000011', DATE_TRUNC('day', NOW()) - INTERVAL '9 days' + INTERVAL '11 hours',       'Hello, my GP referred me for back pain treatment',                                                     'customer'),
    ('b1000000-0000-0000-0000-000000000011', DATE_TRUNC('day', NOW()) - INTERVAL '9 days' + INTERVAL '11 hours 2 min', 'Hi Oliver! We can help. An initial consultation is £120 for 40 minutes. Shall we book you in?',        'ai'),
    ('b1000000-0000-0000-0000-000000000011', DATE_TRUNC('day', NOW()) - INTERVAL '9 days' + INTERVAL '11 hours 4 min', 'Yes, Thursday morning if possible',                                                                      'customer'),
    ('b1000000-0000-0000-0000-000000000011', DATE_TRUNC('day', NOW()) - INTERVAL '9 days' + INTERVAL '11 hours 5 min', 'Dr. Sian Evans has 11am on Thursday. I will book that for you!',                                         'ai'),

    -- Lucy (Cardiff, 5pm evening conversation)
    ('b1000000-0000-0000-0000-000000000012', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '17 hours',       'Hi, do you offer massage therapy on Saturdays?',                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000012', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '17 hours 2 min', 'Hi Lucy! Yes, we are open Saturdays 10am-2pm. Would you like to book?',                                 'ai'),
    ('b1000000-0000-0000-0000-000000000012', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '17 hours 5 min', 'Maybe, what does it cost?',                                                                              'customer'),
    ('b1000000-0000-0000-0000-000000000012', DATE_TRUNC('day', NOW()) - INTERVAL '2 days' + INTERVAL '17 hours 6 min', 'An initial consultation is £120 for 40 minutes. We also do follow ups at £60 for 20 minutes.',          'ai'),
    ('b1000000-0000-0000-0000-000000000012', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '19 hours',        'I will think about it, thanks',                                                                          'customer'),

    -- Ethan (Cardiff, 9am morning conversation)
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours',       'Hi, I have had hip pain for months. Can you help?',                                                    'customer'),
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours 1 min', 'Hi Ethan! Absolutely. An initial consultation will help us assess. It is 40 mins at £120.',             'ai'),
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours 3 min', 'Okay, what is available on Friday?',                                                                     'customer'),
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours 4 min', 'Dr. James Morgan has 10am on Friday. Shall I book?',                                                    'ai'),
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours 6 min', 'Yes, go ahead',                                                                                          'customer'),
    ('b1000000-0000-0000-0000-000000000013', DATE_TRUNC('day', NOW()) - INTERVAL '12 days' + INTERVAL '9 hours 7 min', 'You are all set! Friday 10am with Dr. James Morgan.',                                                    'ai'),

    -- Isla (Newport, 2pm conversation)
    ('b1000000-0000-0000-0000-000000000014', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '14 hours',       'I need to see someone about my knee, I have been running a lot',                                       'customer'),
    ('b1000000-0000-0000-0000-000000000014', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '14 hours 1 min', 'Hi Isla! We can help with that. An initial consultation is £120. When suits you?',                      'ai'),
    ('b1000000-0000-0000-0000-000000000014', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '14 hours 4 min', 'Wednesday afternoon?',                                                                                    'customer'),
    ('b1000000-0000-0000-0000-000000000014', DATE_TRUNC('day', NOW()) - INTERVAL '3 days' + INTERVAL '14 hours 5 min', 'Dr. Cerys Jones has 1pm on Wednesday. Booked!',                                                          'ai'),

    -- Jack (Cardiff, 6pm evening conversation)
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '18 hours',        'Hi, I get recurring neck pain, is chiropractic adjustment right for me?',                              'customer'),
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '18 hours 3 min',  'Hi Jack! Chiropractic adjustments can really help with neck pain. I would recommend starting with an initial consultation so we can assess properly.', 'ai'),
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '18 hours 6 min',  'How much is it?',                                                                                       'customer'),
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '18 hours 7 min',  'An initial consultation is £120 for 40 minutes.',                                                      'ai'),
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '6 days' + INTERVAL '18 hours 10 min', 'Hmm that is a bit steep. Let me think',                                                                  'customer'),
    ('b1000000-0000-0000-0000-000000000015', DATE_TRUNC('day', NOW()) - INTERVAL '5 days' + INTERVAL '9 hours',         'Hi Jack, just following up. We have availability this week if you would like to book.',                 'ai'),

    -- Amelia (Cardiff, 11am conversation)
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours',       'Hello, I was referred by my doctor for sciatica. Can I book an appointment?',                           'customer'),
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours 1 min', 'Hi Amelia! Of course. An initial consultation is 40 minutes at £120. When would suit you?',            'ai'),
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours 3 min', 'Friday morning would be ideal',                                                                          'customer'),
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours 4 min', 'Dr. Helen Davies has 11am on Friday. Shall I confirm?',                                                  'ai'),
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours 5 min', 'Yes please, thank you!',                                                                                 'customer'),
    ('b1000000-0000-0000-0000-000000000016', DATE_TRUNC('day', NOW()) - INTERVAL '1 day' + INTERVAL '11 hours 6 min', 'Confirmed! Friday at 11am with Dr. Helen Davies. See you then!',                                        'ai');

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