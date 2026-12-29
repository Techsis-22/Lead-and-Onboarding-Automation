// Made-up customers at different points. day = days since sign-up, steps_done = setup steps finished.
const C = (name, email, company, plan, day, steps_done) => ({ json: { name, email, company, plan, day, steps_done } });
return [
  C('Grace Hill', 'grace@hillside.example.com', 'Hillside Clinic', 'Standard', 0, 0),
  C('Hugo Park', 'hugo@parkline.example.com', 'Parkline', 'Standard', 1, 1),
  C('Ines Moor', 'ines@moorgate.example.com', 'Moorgate Foods', 'Standard', 3, 1),
  C('Jonah Webb', 'jonah@webbworks.example.com', 'Webbworks', 'Standard', 8, 2),
  C('Kira Snow', 'kira@snowfield.example.com', 'Snowfield Group', 'Premium', 3, 0),
  C('Leo Marsh', 'leo@marshmedia.example.com', 'Marsh Media', 'Standard', 5, 4),
];
