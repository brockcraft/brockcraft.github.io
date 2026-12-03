-- Real alt text for the 26 HCDE 530 MP2 images (written 3 Dec 2026 from the images).
update public.showcase_entries e
   set image_alt = v.alt,
       extra = e.extra || '{"alt_is_placeholder": false}'::jsonb
  from (values
    ('4572531', 'CritLens landing page: a magnifying glass over a sample shopping site highlights heuristic issues, next to an audit report scoring the site 7 out of 10.'),
    ('4581218', 'It''s Showtime title above three phone screens for picking a group movie, showing movie posters and an 86.7% match score.'),
    ('4132623', 'UX Interview Prep screen with a form for role title, job description, and company context, linked to a stack of cards labeled Tailored Prep Package.'),
    ('4575282', 'SafeWalk landing page reading Know your route, own your night, beside a phone showing a University District street map with color-coded safety routes.'),
    ('4577509', 'UsabilityKit landing page with the headline One place to generate every doc your study needs, above a screenshot of the app''s document library.'),
    ('4585576', 'Rescue Ready title above five phone screens: emergency mode, CPR steps, a map of nearby AEDs, a CPR quick guide, and a rescue summary.'),
    ('4578561', 'Mobility Insight Kit dashboard reading Micromobility demand, made readable, with weekday and weekend averages and a bar chart of peak hours.'),
    ('4573395', 'AccessiPair app with a sidebar workflow and three cards: Palette Audit, Pair Builder, and Component Lab, for accessible UI color pairs.'),
    ('4586677', 'Fontface title in large serif and script type, beside sample type pairings such as The Art of Pairing and Form Meets Function.'),
    ('4577276', 'Brain Bank page reading Pin Brain Bank to every page in Chrome, with a floating widget of round folder buttons.'),
    ('4587891', 'AffinityLens page reading Turn messy research notes into evidence-backed themes, above a board of color-coded sticky notes grouped into theme columns.'),
    ('4581406', 'ResearchFlow screens: a start page with Generate Questions, Run Your Interview, and Map Your Themes, and a theme analysis board of grouped interview notes.'),
    ('4476680', 'Coaching Class Survey Dashboard showing horizontal bar charts and average ratings of 4.54 and 4.61 out of 5 stars.'),
    ('4574807', 'Black line drawing of a round robot face above the text Find projects you can actually contribute to.'),
    ('2139063', 'Research Bridge page reading Insights that are built for the person in the room, with three feature cards about stakeholder synthesis.'),
    ('4588555', 'DocketSignal title over a photo of a law library desk with scales of justice, describing a Reddit discourse analysis tool for qualitative research.'),
    ('4575649', 'TraceQual title on a dark background, reading Making AI involvement in qualitative analysis legible, beside a decision matrix table.'),
    ('4532864', 'Check your Work! screen with a screenshot upload box, evaluation voice options, and a list of recent analyses with finding counts.'),
    ('4596194', 'Design Buddy dialog over a Figma canvas, asking What stayed with you today? with a selected frame and a session name field.'),
    ('4591881', 'A single bright four-pointed star on a black background above the word Twinkle.'),
    ('4581191', 'BatchForge editor with a layers panel, a conference badge design for Helix Relay Summit, and variable bindings for name and role.'),
    ('4572683', 'Accessibility Report and Navigation Report panels with scores for color contrast, heading hierarchy, image accessibility, and link counts.'),
    ('4161310', 'Story Companion page reading Turn any picture book page into playful shared-reading moments, beside a sample book card with a blue tree.'),
    ('4585640', 'Cleathead page reading Your boots, curated, beside a My Locker screen of soccer boots with a weather card and a recommended pair.'),
    ('4600951', 'Affinity board screen with colored sticky notes grouped into columns and a side panel for choosing groups, themes, or research questions.'),
    ('LATE001', 'Wallflower logo: a pencil growing flowers inside a browser window, above the words Usability Testing Tool.')
  ) v(legacy_id, alt)
 where e.course = 'hcde530' and e.term = 'sp26' and e.collection = 'mp2' and e.legacy_id = v.legacy_id
returning e.legacy_id;
