// Nearly all wording on the site lives here; a few section headings are in src/components and src/layouts.

export const person = {
  name: 'Nitesh Kumar Kabi',
  role: 'Unity / XR Engineer',
  location: 'Bengaluru, India',
  email: 'niteshkabi1997@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nitesh-kumar-kabi-399533173',
  github: 'https://github.com/nitesh-97',
};

export const hero = {
  headline: 'I build machines you can take apart in VR.',
  intro:
    "I'm Nitesh Kumar Kabi, a Unity and XR engineer in Bengaluru. I lead industrial VR training projects from first requirements to finished headset build, and I write the systems underneath them.",
};

export const utr = {
  name: 'Universal Text Renderer',
  headline: 'TextMeshPro breaks this word. I wrote a Unity text engine that gets it right.',
  intro:
    'The word is “shakti”, power, in Hindi and Odia. In both scripts letters join, and in Hindi the vowel sign typed last is drawn second. Drawing one character after another breaks the word. Universal Text Renderer shapes text with HarfBuzz first, then draws it as vector mesh, distance-field or bitmap glyphs.',
  lead: 'A text engine for Unity UI that draws Hindi, Odia and other complex scripts correctly. It works out how letters join and reorder before anything is drawn.',
  status: 'Preparing for Unity Asset Store release.',
  demo: 'https://nitesh-97.github.io/UTR-Demo/',
  results: [
    { what: 'First render of a 3,000-character paragraph', before: '158 ms', after: '79 ms', how: 'Unity editor benchmark' },
    { what: 'Font asset size', before: '70 MB', after: '2.1 MB', how: 'Test scene, six font faces, English and Hindi' },
    { what: 'Glyph atlas GPU memory', before: '33 MB', after: '7 MB', how: 'Same test scene' },
  ],
  resultsNote: 'Sizes are approximate. These are my own before-and-after tests, not a speed comparison with TextMeshPro.',
  // Case study page
  how: [
    { title: 'Shape once, draw three ways', text: 'One layout pass handles shaping, text direction and line breaking on top of HarfBuzz. Its result feeds three renderers: vector mesh for large text, a distance-field atlas for small and world-space text, and bitmaps for emoji. An automatic mode picks one for each label.' },
    { title: 'An atlas that does not care about size', text: 'I wrote the distance-field renderer from scratch. It computes fields from glyph outlines, shares one glyph cache across font sizes, and draws with its own UI shader, including outline, shadow and masking.' },
    { title: 'A way in for existing projects', text: 'A converter moves TextMeshPro text across scenes and prefabs in place, maps the styling, relinks references, keeps a backup and can revert.' },
  ],
  tested: 'Hindi and English have had the most testing. Right-to-left scripts such as Arabic are supported but less tested.',
  caseStudy: [
    { title: 'The bold Hindi that vanished', text: 'Bold Hindi text was invisible, yet every counter said nothing had been dropped. The material bindings were correct and the pixels were in the atlas. When I moved that font face to an earlier atlas page, it appeared. Unity was drawing only eight materials per UI element and silently dropping the rest. I split the mesh by atlas page and added child renderers that share one vertex buffer, which removed the limit.' },
    { title: 'Tests passed and the GPU crashed', text: 'My tests checked glyph counts, not cost. Each new glyph was re-uploading a whole atlas page, about 171 MB in one frame. I batched the uploads by page. The lesson was that performance bugs need tests that measure cost.' },
    { title: 'The change I did not make', text: 'I planned to split Hindi clusters into separate glyphs to save cache space. Measuring first showed clusters level off at about 10% of cache entries, so I dropped a risky change.' },
  ],
  aiNote: 'I used AI assistants for implementation speed. The design decisions, debugging and measurements are mine.',
};

export const clientWork = {
  headline: 'Industrial VR training, mostly as lead developer',
  intro:
    'I have led or contributed to more than 50 modules across 10+ enterprise projects at AutoVRse. Client work is under NDA, so this list shows only the company, the area and my role.',
  // The single line of names under the hero
  featuredTitle: "Companies whose VR training I've worked on at AutoVRse",
  featured: ['JSW', 'UltraTech', 'USV', 'ADNOC', 'Panasonic', 'Thriveni'],
  projects: [
    { company: 'JSW', field: 'Industrial safety', role: 'Lead developer' },
    { company: 'UltraTech', field: 'Process training', role: 'Lead developer' },
    { company: 'Thriveni', field: 'Fire safety', role: 'Lead developer' },
    { company: 'USV', field: 'Pharmaceutical machinery', role: 'Lead developer' },
    { company: 'ADNOC', field: 'Assembly and disassembly', role: 'Lead developer' },
    { company: 'NGSL', field: 'Safety', role: 'Lead developer' },
    { company: 'ReNew Power', field: 'Safety', role: 'Lead developer' },
    { company: 'Panasonic', field: 'Safety', role: 'Lead developer' },
    { company: 'ABG', field: 'Safety', role: 'Lead developer' },
    { company: 'Bolt Earth', field: 'EV charging', role: 'Solo developer' },
    { company: 'Transfr', field: 'VR training', role: 'Developer' },
    { company: 'UltraTech', field: 'Safety', role: 'Developer' },
    { company: 'Bosch', field: 'Safety', role: 'Developer' },
    { company: 'Grasim', field: 'Safety', role: 'Developer' },
  ],
};

export const engineering = {
  headline: 'Systems I built to make the next project easier',
  items: [
    { title: 'Machines driven by maths', text: 'Machine parts move through scripts and formulas instead of baked animation, across assembly, disassembly and operation.' },
    { title: 'One localization framework, seven languages', text: 'English and six Indian languages, with text, voice-over and language switching shared across projects.' },
    { title: 'AI-assisted feature rollout', text: 'I wrote the feature as a reusable specification, used AI to study several older codebases, then planned and implemented it in each. It saved weeks of repeated work.' },
    { title: 'Builds that fit on a headset', text: 'An Addressables build tool, app size and load-time optimisation, and release validation for Meta Quest.' },
    { title: 'A process new developers can join midway', text: 'I led a cross-functional team of eight, set naming and workflow standards, and ran an internal hackathon where six developers took ten modules to alpha in three days.' },
  ],
};

export const personalProjects: { title: string; status: string; text: string; media: null | { video?: string; image?: string; alt: string }; link?: { href: string; text: string } }[] = [
  { title: 'VR Drone Simulator', status: 'In development', text: 'Fly a drone in VR using the Meta Quest controller sticks and buttons.', media: null },
  { title: 'VR Mini-Arcade', status: 'In testing', text: 'A set of small arcade games built for VR.', media: null },
  { title: 'NK Dimensions', status: 'Small 3D printing brand, more products planned', text: 'My 3D printing side project. I have printed and sold moon lamps, keychains, bookmarks and phone stands.', media: null, link: { href: 'https://www.instagram.com/nk_dimensions', text: 'NK Dimensions on Instagram' } },
];

export const experience = [
  { company: 'AutoVRse', role: 'Software Development Engineer II, VR/AR', dates: 'October 2025 – Present' },
  { company: 'AutoVRse', role: 'Software Development Engineer I, VR/AR', dates: 'April 2022 – September 2025' },
  { company: 'Jio Tesseract', role: 'Unity / XR Developer (freelance)', dates: 'July 2021 – February 2022', text: 'Worked on the XR application “Burn and Run”.' },
];

export const skills = [
  { group: 'Unity', items: ['C#', 'UGUI', 'ScriptableObjects', 'Custom editor tools', 'Addressables'] },
  { group: 'XR', items: ['Meta Quest', 'Interaction systems', 'Machinery simulation', 'Android builds'] },
  { group: 'Text and graphics', items: ['HarfBuzz', 'SkiaSharp', 'HLSL / ShaderLab', 'Distance-field rendering', 'Localization'] },
  { group: 'Delivery', items: ['Technical planning', 'Requirements gathering', 'Team leadership', 'Release validation'] },
  { group: 'Mechanical', items: ['SolidWorks', 'Fusion 360', '3D printing'] },
];

export const background = [
  { title: 'B.Tech, Mechanical Engineering', text: 'Veer Surendra Sai University of Technology, Odisha, 2021.' },
  { title: 'VSLV student rocketry team', text: 'Core member, structure and design. The team designed, built and launched a sounding rocket and was recognised by the Limca Book of Records.' },
  { title: 'A Smart Automatic Tap and Indicator', text: 'Co-developed with a team. Published Indian patent application no. 202231003134, February 2022.' },
];
