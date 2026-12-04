// Content for /teaching-publications, copied from the Squarespace page on 4 Dec 2026.
// Obvious typos fixed (e.g. year “2102” → 2012). Publication links stay on Mendeley for now.

export const courses: { institution: string; items: string[] }[] = [
  {
    institution: "University of Washington, Human Centered Design & Engineering",
    items: [
      "HCDE 308 Visual Communication",
      "HCDE 310 Interactive Systems Design & Engineering",
      "HCDE 318 Introduction to User-Centered Design",
      "HCDE 410 Human Data Interaction",
      "HCDE 411 Information Visualization",
      "HCDE 438 Web Technologies",
      "HCDE 439 Physical Computing",
      "HCDE 440 Advanced Physical Computing",
      "HCDE 451 User Experience Prototyping",
      "HCDE 493 Senior Capstone",
      "HCDE 511 Information Visualization",
      "HCDE 524 Introduction to Programming",
      "HCDE 530 Computational Concepts in HCDE",
      "HCDE 598 Engineering Methods (PhD)",
      "HCDE 598 Special Topics: Internet of Things",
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
    institution: "University College London, Institute of Education",
    items: ["Representing Ideas & Pedagogies (MSc in Learning Technology)", "Computational HCI"],
  },
  {
    institution: "Royal College of Art, Department of Communication",
    items: ["MA Information Experience Design (IED)"],
  },
  {
    institution: "DePaul University, School of CTI",
    items: [
      "HCI 471 Digital Page Formatting II (Information Architecture and Web Design)",
      "ECT 441/HCI 441 Usability Issues for Electronic Commerce",
    ],
  },
];

const M = "http://www.mendeley.com/c/";

export const publications: { title: string; authors: string; venue: string; year: string; url: string }[] = [
  {
    title: "From kinetic energy to climate change: Design of technology to link school science to personal energy consumption",
    authors: "K. Avramides, B. Craft, R. Luckin",
    venue: "WWW 2012, Emerging Web Technologies, Facing the Future of Education Workshop",
    year: "2012",
    url: `${M}4632232963/p/490441/avramides-2012-from-kinetic-energy-to-climate-change-design-of-technology-to-link-school-science-to-personal-energy-consumption/`,
  },
  {
    title: "Sketch-ins: a method for participatory design in Technology Enhanced Learning",
    authors: "B. Craft",
    venue: "Handbook of Design in Educational Technology",
    year: "2012",
    url: `${M}4631910543/p/490441/craft-2012-sketch-ins-a-method-for-participatory-design-in-technology-enhanced-learning/`,
  },
  {
    title: "Software Supported Teacher-led Inquiry: Enhancing Innovation Through ‘Backoffice’ ICT",
    authors: "B. Craft, K. Avramides, R. Luckin, P. Reimann",
    venue: "Association for Teacher Education in Europe Winter Conference",
    year: "2012",
    url: `${M}4632233433/p/490441/craft-software-supported-teacher-led-inquiry-enhancing-innovation-through-backoffice-ict/`,
  },
  {
    title: "Supporting teachers in capturing and analyzing learning data in the technology-rich classroom",
    authors: "P. Reimann, F. Hesse, P. Freebody, G. Cierniak, B. Wasson, C. Hansen, et al.",
    venue: "Proc. ICLS 2012",
    year: "2012",
    url: `${M}4763854961/p/490441/peter-reimann-2102-supporting-teachers-in-capturing-and-analyzing-learning-data-in-the-technology-rich-classroom/`,
  },
  {
    title: "Working with teenagers to design technology that supports learning about energy in informal contexts",
    authors: "K. Avramides, B. Craft, R. Luckin, J. C. Read",
    venue: "Proceedings of the International Conference of the Learning Sciences",
    year: "2012",
    url: `${M}4632236013/p/490441/avramides-2012-working-with-teenagers-to-design-technology-that-supports-learning-about-energy-in-informal-contexts/`,
  },
  {
    title: "A constructionist learning environment for teachers to model learning designs",
    authors: "D. Laurillard, P. Charlton, B. Craft, D. Dimakopoulos, D. Ljubojevic, G. Magoulas, et al.",
    venue: "Journal of Computer Assisted Learning",
    year: "2011",
    url: `${M}4631838383/p/490441/laurillard-2011-a-constructionist-learning-environment-for-teachers-to-model-learning-designs/`,
  },
  {
    title: "Using the Learning Designer to develop a conceptual framework for linking learning design tools and systems",
    authors: "M. Bower, B. Craft, D. Laurillard, L. Masterman",
    venue: "Proceedings of the 6th International LAMS & Learning Design Conference",
    year: "2011",
    url: `${M}4632234523/p/490441/bower-2011-using-the-learning-designer-to-develop-a-conceptual-framework-for-linking-learning-design-tools-and-systems/`,
  },
  {
    title: "Sketching Interviews: A Method to Elicit Internal Representations for the Design of Learning Support Systems",
    authors: "B. Craft",
    venue: "16th International Conference of the Association for Learning Technology",
    year: "2009",
    url: `${M}1779927991/p/490441/craft-2009-sketching-interviews-a-method-to-elicit-internal-representations-for-the-design-of-learning-support-systems/`,
  },
  {
    title: "Sketching Sketching: Outlines of a Collaborative Design Method",
    authors: "B. Craft, P. Cairns",
    venue: "People and Computers",
    year: "2009",
    url: `${M}4631843413/p/490441/craft-2009-sketching-sketching--outlines-of-a-collaborative-design-method/`,
  },
  {
    title: "Directions for Methodological Research in Information Visualization",
    authors: "B. Craft, P. Cairns",
    venue: "12th International Conference Information Visualisation (IV08), London",
    year: "2008",
    url: `${M}4631843503/p/490441/craft-2008-directions-for-methodological-research-in-information-visualization/`,
  },
  {
    title: "Internalization, qualitative methods, and evaluation",
    authors: "S. Faisal, B. Craft, P. Cairns, A. Blandford",
    venue: "BELIV 2008: Beyond Time and Errors, Novel Evaluation Methods for Information Visualization",
    year: "2008",
    url: `${M}4631843383/p/490441/faisal-2008-internalization-qualitative-methods-and-evaluation/`,
  },
  {
    title: "Using Sketching to Support Visualisation Design",
    authors: "B. Craft, P. Cairns",
    venue: "",
    year: "2006",
    url: `${M}1779928601/p/490441/craft-2006-using-sketching-to-support-visualisation-design/`,
  },
  {
    title: "Do attractive things work better? An exploration of search tool visualisations",
    authors: "B. Chawda, B. Craft, P. Cairns, D. Heesch, S. Rüger",
    venue: "Proceedings of the 19th BCS Conference on Human Computer Interaction, Vol. 2, pp. 46–51, BCS Press",
    year: "2005",
    url: `${M}4631843373/p/490441/chawda-2005-do-attractive-things-work-better-an-exploration-of-search-tool-visualisations/`,
  },
  {
    title: "Image Presentation in Space and Time: Errors, Preferences and Eye-gaze Activity",
    authors: "B. Spence, M. Witkowski, C. Fawcett, B. Craft",
    venue: "",
    year: "2004",
    url: `${M}4631839373/p/490441/spence-2004-image-presentation-in-space-and-time--errors--preferences-and-eye-gaze-activity/`,
  },
  {
    title: "Security needs and usability in grid e-science projects",
    authors: "B. Craft, A. Sasse",
    venue: "",
    year: "2004",
    url: `${M}4632237213/p/490441/craft-2004-security-needs-and-usability-in-grid-e-science-projects/`,
  },
  {
    title: "Task embedded visualisation: the design for an interactive IR results display for journalists",
    authors: "S. Attfield, A. Blandford, B. Craft",
    venue: "Eighth International Conference on Information Visualisation (IV 2004)",
    year: "2004",
    url: `${M}4631839733/p/490441/attfield-2004-task-embedded-visualisation-the-design-for-an-interactive-ir-results-display-for-journalists/`,
  },
  {
    // Year shows as 1999 on the old site; needs checking.
    title: "We must encourage designers of interactive visualizations to explore design problems through sketching",
    authors: "B. Craft, P. Cairns",
    venue: "International Conference on Computer Graphics Theory and Applications",
    year: "",
    url: `${M}1779929171/p/490441/craft-1999-we-must-encourage-designers-of-interactive-visualizations-to-explore-design-problems-through-sketching/`,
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
