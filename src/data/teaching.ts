// Content for /teaching-publications.
// Courses and publications follow “Brock Craft - CV 2026” (Google Drive, Admin/Awards and Reviews/Current CV).
// Courses are listed once each, even when taught many times or renumbered.
// Links: DOI or publisher page where the CV gives one, otherwise the old Mendeley entry where there was one.

export const courses: { institution: string; items: string[] }[] = [
  {
    institution: "University of Washington, Human Centered Design & Engineering",
    items: [
      "HCDE 308 Visual Communication",
      "HCDE 310 Interactive Systems Design & Engineering",
      "HCDE 318 Introduction to User-Centered Design",
      "HCDE 351/451 UX Prototyping",
      "HCDE 410 Human Data Interaction",
      "HCDE 411 Information Visualization",
      "HCDE 438 Web Technologies",
      "HCDE 439 Physical Computing",
      "HCDE 440 Advanced Physical Computing",
      "HCDE 493 Senior Capstone",
      "HCDE 511 Information Visualization",
      "HCDE 530 Computational Concepts in HCDE",
      "HCDE 539 Physical Computing",
      "HCDE 548 Engineering Methods",
      "HCDE 554 Engineering as Research and Enquiry",
      "HCDE 598 Special Topics: Internet of Things",
      "HCDE 598 Introduction to Programming",
      "INFX 562 Interactive Information Visualization",
      "TECHIN 511 Physical Fabrication & Prototyping",
    ],
  },
  {
    institution: "Goldsmiths, University of London, Department of Computing",
    items: [
      "IS 51016 Audio Visual Computing",
      "IS 52032 Data Journalism and Visualization",
      "IS 52057 Databases, Networks & the Web",
      "IS 53048 Information Visualization",
      "IS 71013 Physical Computing",
    ],
  },
  {
    institution: "Royal College of Art, School of Communication",
    items: ["MA Information Experience Design (IED)"],
  },
  {
    institution: "University of London, Institute of Education",
    items: ["Representing Ideas & Pedagogies (MSc Learning Technologies)"],
  },
  {
    institution: "University College London",
    items: ["Computational HCI", "Web Design (Department of Psychology)"],
  },
  {
    institution: "DePaul University, School of Computing",
    items: [
      "HCI 471 Digital Page Formatting II (Information Architecture and Web Design)",
      "ECT 441/HCI 441 Usability Issues for Electronic Commerce",
    ],
  },
];

export interface Publication {
  authors: string;
  year: string;
  title: string;
  venue: string;
  url?: string;
}

const M = "http://www.mendeley.com/c/";
const RLT = "https://doi.org/10.3402/rlt.";

export const publicationGroups: { heading: string; items: Publication[] }[] = [
  {
    heading: "Conference papers",
    items: [
      { authors: "Craft, B., Lande, M.", year: "2026", title: "Deal Me In: A Card Game for Aligning Assessments in Project-Based Learning and Human-Centered Engineering Courses", venue: "ASEE Annual Conference & Exposition, Charlotte, NC (in press)" },
      { authors: "Ali, H., Craft, B., Hargrove-Leak, S. C., Korsunskiy, E., Lande, M., Pagano, A., Parks, T., Shehab, S., Vargas-Ordóñez, C.", year: "2026", title: "Positioning Human-Centered Engineering Within Engineering Education: Presenting a Picture of an Emerging Discipline", venue: "ASEE Annual Conference & Exposition, Charlotte, NC (in press)" },
      { authors: "Craft, B., Pagano, A., Shehab, S., Vargas, C., Ali, H., Lande, M., Ayoub, G., Dziallas, S., Parks, T.", year: "2025", title: "Advancing Human-Centered Engineering (HCE): A Framework for Defining and Building the Emerging Discipline", venue: "ASEE Annual Conference & Exposition, Montreal" },
      { authors: "Parks, T., Pagano, A., Shehab, S., Craft, B.", year: "2025", title: "Using a human-centered engineering design mapping tool to inform ABET accreditation for an existing engineering design program", venue: "ASEE Annual Conference & Exposition, Montreal" },
      { authors: "Olson, W., Desjardins, A., Craft, B.", year: "2025", title: "Inner Ear Shorts: Collecting and Living with Data", venue: "CHI 2025, Yokohama" },
      { authors: "Desjardins, A., Olson, W., Craft, B.", year: "2023", title: "The Inner Ear: Capturing and Physicalizing Home Vibrations", venue: "DIS 2023, Pittsburgh" },
      { authors: "Olson, W., Desjardins, A., Craft, B.", year: "2023", title: "Exposing Tensions in Documentary Filmmaking for Design Research: The Inner Ear Shorts", venue: "DIS 2023, Pittsburgh" },
      { authors: "Fass, J., Craft, B., Fox, T.", year: "2020", title: "Making as Pedagogical Practice in HCI: From Artefacts to Theory Building", venue: "CHI 2020, Honolulu" },
      { authors: "Rosner, D. K., Shorey, S., Craft, B., Remick, H.", year: "2018", title: "Making Core Memory: Design Inquiry into Gendered Legacies of Engineering and Craftwork", venue: "CHI 2018, Montréal", url: "https://doi.org/10.1145/3173574.3174105" },
      { authors: "Craft, B., Emerson, R., Scott, T.", year: "2016", title: "Using Pedagogic Design Patterns for Teaching and Learning Information Visualization", venue: "IEEE VIS 2016, Baltimore" },
      { authors: "Avramides, K., Craft, B., Luckin, R., Read, J. C.", year: "2012", title: "Working with teenagers to design technology that supports learning about energy in informal contexts", venue: "International Conference of the Learning Sciences, Sydney", url: `${M}4632236013/p/490441/avramides-2012-working-with-teenagers-to-design-technology-that-supports-learning-about-energy-in-informal-contexts/` },
      { authors: "Craft, B., Avramides, K., Luckin, R., Reimann, P.", year: "2012", title: "Software Supported Teacher-led Inquiry: Enhancing Innovation Through ‘Backoffice’ ICT", venue: "Association for Teacher Education in Europe Winter Conference, Coimbra", url: `${M}4632233433/p/490441/craft-software-supported-teacher-led-inquiry-enhancing-innovation-through-backoffice-ict/` },
      { authors: "Avramides, K., Craft, B., Luckin, R.", year: "2012", title: "From kinetic energy to climate change: Design of technology to link school science to personal energy consumption", venue: "WWW 2012 Workshop: Emerging Web Technologies, Facing the Future of Education, Lyon", url: `${M}4632232963/p/490441/avramides-2012-from-kinetic-energy-to-climate-change-design-of-technology-to-link-school-science-to-personal-energy-consumption/` },
      { authors: "Bower, M., Craft, B., Laurillard, D., Masterman, L.", year: "2011", title: "Using the Learning Designer to develop a conceptual framework for linking learning design tools and systems", venue: "6th International LAMS & Learning Design Conference, Sydney", url: `${M}4632234523/p/490441/bower-2011-using-the-learning-designer-to-develop-a-conceptual-framework-for-linking-learning-design-tools-and-systems/` },
      { authors: "Laurillard, D., Masterman, L., Magoulas, G., Charlton, P., Manton, M., Ljubojevic, D., Craft, B., Pujadas, R.", year: "2010", title: "Supporting innovative teaching with an intelligent collaborative design environment", venue: "Workshop at ALT-C 2010, Nottingham" },
      { authors: "Craft, B.", year: "2009", title: "Sketching Interviews: A Method to Elicit Internal Representations for the Design of Learning Support Systems", venue: "ALT-C 2009, Manchester", url: `${M}1779927991/p/490441/craft-2009-sketching-interviews-a-method-to-elicit-internal-representations-for-the-design-of-learning-support-systems/` },
      { authors: "Craft, B., Cairns, P.", year: "2009", title: "Sketching Sketching: Outlines of a Collaborative Design Method", venue: "British HCI 2009, Cambridge", url: `${M}4631843413/p/490441/craft-2009-sketching-sketching--outlines-of-a-collaborative-design-method/` },
      { authors: "Craft, B., Cairns, P.", year: "2008", title: "Directions for Methodological Research in Information Visualization", venue: "12th International Conference on Information Visualisation, London", url: `${M}4631843503/p/490441/craft-2008-directions-for-methodological-research-in-information-visualization/` },
      { authors: "Faisal, S., Craft, B., Cairns, P., Blandford, A.", year: "2008", title: "Internalization, Qualitative Methods, and Evaluation", venue: "BELIV ’08, CHI 2008 Workshop, Florence", url: `${M}4631843383/p/490441/faisal-2008-internalization-qualitative-methods-and-evaluation/` },
      { authors: "Craft, B., Cairns, P.", year: "2006", title: "Using Sketching to Aid the Collaborative Design of Information Visualisation Software: A Case Study", venue: "HWID ’06: Human Work Interaction Design, Madeira" },
      { authors: "Craft, B., Cairns, P.", year: "2005", title: "Beyond Guidelines: What Can We Learn from the Visual Information-Seeking Mantra?", venue: "Information Visualisation 2005, London" },
      { authors: "Attfield, S., Blandford, A., Craft, B.", year: "2004", title: "Task Embedded Visualisation: The Design for an Interactive IR Results Display for Journalists", venue: "Information Visualisation 2004, London", url: `${M}4631839733/p/490441/attfield-2004-task-embedded-visualisation-the-design-for-an-interactive-ir-results-display-for-journalists/` },
      { authors: "Spence, R., Witkowski, M., Fawcett, C., Craft, B.", year: "2004", title: "Image Presentation in Space and Time: Errors, Preferences and Eye-gaze Activity", venue: "Advanced Visual Interfaces (AVI 2004), Gallipoli", url: `${M}4631839373/p/490441/spence-2004-image-presentation-in-space-and-time--errors--preferences-and-eye-gaze-activity/` },
    ],
  },
  {
    heading: "Journal articles",
    items: [
      { authors: "Jensen, W., Craft, B., Löchtefeld, M., Bjørn, P.", year: "2022", title: "Learning through interactive artifacts: Personal fabrication using electrochromic displays to remember Atari women programmers", venue: "Entertainment Computing", url: "https://www.sciencedirect.com/science/article/pii/S1875952121000616" },
      { authors: "Avramides, K., Craft, B., Luckin, R.", year: "2013", title: "Understanding teenage personal contexts to support technology enhanced enquiry into personal energy consumption", venue: "Computers & Education, 69, 377–386" },
      { authors: "Mor, Y., Craft, B., Hernández-Leo, D. (eds.)", year: "2013", title: "Editorial: The Art & Science of Learning Design", venue: "Research in Learning Technology, 21", url: `${RLT}v21i0.22513` },
      { authors: "Masterman, E., Craft, B.", year: "2013", title: "Designing and evaluating representations to model pedagogy", venue: "Research in Learning Technology, 21", url: `${RLT}v21i0.20205` },
      { authors: "Persico, D., Pozzi, F., Anastopoulou, S., Conole, G., Craft, B., Dimitriadis, Y., Hernández-Leo, D., Kali, Y., Mor, Y., Pérez-Sanagustín, M., Walmsley, H.", year: "2013", title: "Learning Design Rashomon I: Supporting the design of one lesson through different approaches", venue: "Research in Learning Technology, 21", url: `${RLT}v21i0.20224` },
      { authors: "Prieto, L., Dimitriadis, Y., Craft, B., Derntl, M., Émin, V., Katsamani, M., Laurillard, D., Masterman, E., Retalis, Y., Villasclaras, E.", year: "2013", title: "Learning Design Rashomon II: Exploring one lesson through multiple tools", venue: "Research in Learning Technology, 21", url: `${RLT}v21i0.20057` },
      { authors: "Mor, Y., Craft, B.", year: "2012", title: "Learning Design: Reflections on a snapshot of the current landscape", venue: "Research in Learning Technology, 20", url: `${RLT}v20i0.19196` },
      { authors: "Roussos, G., Sin, G., Craft, B.", year: "2012", title: "The batphone", venue: "Mobile Computing and Communications Review, 16(1), 28–29" },
      { authors: "Laurillard, D., Charlton, P., Craft, B., Dimakopoulos, D., Ljubojevic, D., Magoulas, G., Masterman, E., Pujadas, R., Whitley, E. A., Whittlestone, K.", year: "2011", title: "A constructionist learning environment for teachers to model learning designs", venue: "Journal of Computer Assisted Learning, 29, 15–30", url: `${M}4631838383/p/490441/laurillard-2011-a-constructionist-learning-environment-for-teachers-to-model-learning-designs/` },
    ],
  },
  {
    heading: "Books and chapters",
    items: [
      { authors: "Craft, B., Mor, Y. (eds.)", year: "2015", title: "The Art and Science of Learning Design", venue: "Sense Publishers" },
      { authors: "Craft, B.", year: "2013", title: "Arduino Projects for Dummies", venue: "John Wiley & Sons" },
      { authors: "Cook, M., Evans, J., Craft, B.", year: "2013", title: "Raspberry Pi Projects for Dummies", venue: "John Wiley & Sons" },
      { authors: "Craft, B.", year: "2013", title: "Sketch-ins: A method for participatory design in TEL", venue: "In R. Luckin, P. Goodyear, B. Grabowski & N. Winters (Eds.), Handbook of Design in Educational Technology, Routledge", url: `${M}4631910543/p/490441/craft-2012-sketch-ins-a-method-for-participatory-design-in-technology-enhanced-learning/` },
      { authors: "Walker, K., Craft, B.", year: "2013", title: "Data, representation and aesthetics", venue: "In C. Zhou (Ed.), Information in Style, ADPP" },
    ],
  },
];

export const mendeleyProfile = "http://www.mendeley.com/profiles/brock-craft/";

export const clients: { name: string; url?: string }[] = [
  { name: "People’s Trust for Endangered Species", url: "https://ptes.org/" },
  { name: "Institute of Zoology", url: "https://www.zsl.org/science" },
  { name: "UCL Department of Epidemiology" },
  { name: "EMCOR Group", url: "https://www.emcorgroup.com/" },
  { name: "Johnson Controls", url: "https://www.johnsoncontrols.com/" },
  { name: "Honeywell", url: "https://www.honeywell.com/" },
  { name: "Method, LLC", url: "https://method.com/" },
  { name: "Exhibit Research, LLC" },
];
