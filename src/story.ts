import { imageVariants, type ImageVariant } from './imageVariants'
export type { ImageVariant } from './imageVariants'

// Chapter order is independent of the theme IDs used by art, sound and mascot lines.
export const worlds = [
  { id: 'about', soil: '#a2c69e', navLabel: 'About', title: 'About Me', theme: 'Space Meadow', themeIndex: 0, tint: '#9bcab5' },
  { id: 'projects', soil: '#a18bce', navLabel: 'Projects', title: 'Projects', theme: 'Rainbow Hollow', themeIndex: 1, tint: '#c6b6e8' },
  { id: 'experience', soil: '#d89f67', navLabel: 'Experience', title: 'Work Experience', theme: 'Creative Sandbox', themeIndex: 2, tint: '#f2c69a' },
  { id: 'contact', soil: '#284353', navLabel: 'Contact', title: 'Contact', theme: 'Final Signal', themeIndex: 3, tint: '#a9cfc9' },
] as const

export const profile = {
  name: 'Aslan Promjit',
  title: 'Junior Full-Stack Developer',
  subtitle: 'Customer service & technical support',
  intro: 'At Tofu Skincare, I worked the service counter and built five apps my teammates and I used on the job.',
  detail: [
    'At iCare, I helped customers troubleshoot their iPhones, iPads and MacBooks. I checked for software issues and passed repairs on to a technician.',
    'At Tofu Skincare, we shared one iPad. I wanted to be able to tell a customer, right there at the counter, whether their receipt was still valid for a gift. I built that check with Google Apps Script and Google Sheets.',
    'I’m looking for a junior developer role where I can work on both the interface and the API behind it.',
  ],
} as const

export const skills = [
  { id: 'languages', label: 'Languages & markup', items: ['JavaScript', 'TypeScript', 'SQL', 'HTML', 'CSS'] },
  { id: 'frontend', label: 'Front end', items: ['React', 'Next.js', 'Tailwind CSS'] },
  { id: 'backend', label: 'Back end', items: ['Node.js', 'Express.js', 'REST APIs'] },
  { id: 'databases', label: 'Databases', items: ['MongoDB', 'PostgreSQL'] },
  { id: 'internal', label: 'Store tools', items: ['Google Apps Script', 'Google Sheets'] },
  { id: 'workflow', label: 'Design & workflow', items: ['Figma', 'Git', 'GitHub'] },
  { id: 'service', label: 'Customer support', items: ['Troubleshooting', 'Complaint handling', 'Thai and English'] },
  { id: 'ai', label: 'AI tools', items: ['ChatGPT', 'Codex CLI', 'Figma Make'] },
] as const

export const contact = {
  title: 'Contact Aslan',
  body: 'I’m looking for a junior developer role. If your team is hiring, I’d love to hear what you’re building.',
  email: 'oassalam2108@gmail.com',
  phone: '+66 61 621 3960',
  phoneHref: 'tel:+66616213960',
  links: [
    { label: 'GitHub', href: 'https://github.com/Among2108' },
    { label: 'LINE', href: 'https://line.me/ti/p/~lokikilo' },
    { label: 'Instagram', href: 'https://www.instagram.com/amonguszq?dmpr=YTFseXk0dThlbG1u&utm_source=qr' },
    { label: 'Facebook', href: 'https://www.facebook.com/share/18kyZLcN1h/?mibextid=wwXIfr' },
  ],
} as const

// Every card has its own scroll position. App and training cards supply their own detailed copy.
export const beats = [
  { id: 'profile', at: 0, world: 0, label: 'JUNIOR FULL-STACK DEVELOPER', title: 'HI, I’M|ASLAN.', copy: profile.intro },
  { id: 'skills', at: .88, world: 0, label: 'MY TOOLKIT', title: 'WHAT|I USE.', copy: 'At the store, I used Apps Script and Sheets. For my web projects, I use React and build APIs with Node.js.' },
  { id: 'tofu-systems', at: 2.14, world: 1, label: 'TOFU SKINCARE', title: '5 APPS|I BUILT.', copy: 'We shared one iPad at the counter. I used it to give the team a way to check a receipt before handing out a gift.' },
  { id: 'gift', at: 3.10, world: 1, label: 'TOFU SKINCARE', title: 'GIFT &|STOCK POS.', copy: '' },
  { id: 'delivery', at: 4.06, world: 1, label: 'TOFU SKINCARE', title: 'DELIVERY|TRACKER.', copy: '' },
  { id: 'lostfound', at: 5.02, world: 1, label: 'TOFU SKINCARE', title: 'LOST &|FOUND.', copy: '' },
  { id: 'lostcash', at: 5.98, world: 1, label: 'TOFU SKINCARE', title: 'LOST|CASH LOG.', copy: '' },
  { id: 'tour', at: 6.94, world: 1, label: 'TOFU SKINCARE', title: 'TOUR|OPERATIONS.', copy: '' },
  { id: 'pick-us', at: 7.90, world: 1, label: 'PERSONAL PROJECT', title: 'PICK US.', copy: 'How can someone overseas order a product from Thailand?' },
  { id: 'deck-forge', at: 8.86, world: 1, label: 'PERSONAL PROJECT', title: 'DECK|FORGE.', copy: 'How much will a table cost for four players on Friday night?' },
  { id: 'maipaws', at: 9.82, world: 1, label: 'TEAM PROJECT', title: 'MAIPAWS.', copy: 'A pet shop built for practice.' },
  { id: 'icare', at: 10.89, world: 2, label: 'FRONT DESK & TECHNICAL SUPPORT', title: 'ICARE.', copy: '' },
  { id: 'tofu', at: 11.85, world: 2, label: 'CUSTOMER SERVICE', title: 'TOFU|SKINCARE.', copy: '' },
  { id: 'training', at: 12.81, world: 2, label: 'SOFTWARE DEVELOPMENT BOOTCAMP', title: 'GENERATION|THAILAND.', copy: '' },
  { id: 'contact', at: 13.91, world: 3, label: 'END OF THE TRAIL', title: 'SAY|HELLO.', copy: contact.body },
] as const

export const worldStops = worlds.map((_, world) => beats.findIndex(beat => beat.world === world))
export const routeEnd = beats[beats.length - 1].at
export const portals = [
  { start: 1.38, end: 2.12, name: 'SPACE WARP' },
  { start: 10.32, end: 10.87, name: 'SANDBOX GATE' },
  { start: 13.31, end: 13.89, name: 'SIGNAL UPLINK' },
] as const

export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))
export const code = (n: number) => String(n).padStart(2, '0')

export function readRoute(position: number) {
  const world = portals.filter(({ start, end }) => position >= (start + end) / 2).length
  const portal = portals.findIndex(({ start, end }) => position > start && position < end)
  const phase = portal < 0 ? 0 : clamp((position - portals[portal].start) / (portals[portal].end - portals[portal].start))
  const cover = portal < 0 ? 0 : clamp(Math.min(phase / .43, (1 - phase) / .37))
  return { world, portal, phase, cover }
}

export type PortfolioImage = {
  id: string
  src?: string
  preview?: ImageVariant
  detail?: ImageVariant
  full?: ImageVariant
  caption: string
  alt: string
  expectedFilename: string
  kind?: 'photo' | 'screenshot'
}

const availableResumes: Record<string, string> = {
  'resume-en': 'Aslan_Promjit_Resume_EN.pdf',
  'resume-th': 'Aslan_Promjit_Resume_TH.pdf',
}

function image(id: string, caption: string, alt: string, kind: PortfolioImage['kind'] = 'screenshot'): PortfolioImage {
  const variants = imageVariants[id]
  return {
    id,
    caption,
    alt,
    kind,
    expectedFilename: variants?.full.src.split('/').pop() ?? `${id}.webp`,
    src: variants?.preview.src,
    preview: variants?.preview,
    detail: variants?.detail,
    full: variants?.full,
  }
}

export const portraitImage = image('aslan', 'Portrait of Aslan Promjit.', 'Portrait of Aslan Promjit.', 'photo')
export const portraitSrc = portraitImage.preview?.src
export const resumeFiles = [
  { id: 'resume-en', label: 'English CV', expectedFilename: 'Aslan_Promjit_Resume_EN.pdf' },
  { id: 'resume-th', label: 'เรซูเม่ภาษาไทย', expectedFilename: 'Aslan_Promjit_Resume_TH.pdf' },
].map(file => ({
  ...file,
  src: availableResumes[file.id] ? `/resume/${availableResumes[file.id]}` : undefined,
}))

export type Entry = {
  id: (typeof beats)[number]["id"]
  parentId?: string
  name: string
  category: string
  copy: string
  detail: readonly string[]
  tags: readonly string[]
  art: string
  badge?: string
  images?: readonly PortfolioImage[]
  demoUrl?: string
}

export type TofuSystem = {
  id: (typeof beats)[number]['id']
  parentId: 'tofu'
  name: string
  summary: string
  problem: string
  detail: readonly string[]
  improvement?: string
  badge: string
  images: readonly PortfolioImage[]
}

const internalStatus = 'Used in store'

export const tofuSkincare = {
  id: 'tofu',
  name: 'Tofu Skincare',
  category: 'Customer Service',
  copy: 'I helped Thai and international customers track orders, find lost items and claim gifts. I also wrote the apps our team used to check those records.',
  detail: ['One question kept coming up at the counter. Had a customer already collected a gift with this receipt? I made the receipt number the lookup key so my colleagues could check on the spot.'],
  tags: ['Customer service', 'Operational coordination', 'Internal web applications'],
  art: 'tofu',
  images: [image('tofu-workplace-01', 'Tofu Skincare Megamart during a busy shift.', 'Customers stand beside shopping carts near the entrance, with more shoppers visible in the cosmetics aisles. Faces are obscured.', 'photo')],
  internalApplications: {
    id: 'tofu-systems',
    name: 'Tofu Skincare · Store tools',
    copy: 'I built these with Google Apps Script and Google Sheets for the team I worked with at the counter.',
    detail: ['I worked in customer service at Tofu Skincare and built the tools our team used to issue gifts, track orders, return lost property and check in tour groups.'],
    badge: internalStatus,
    art: 'systems',
    systems: [
      {
        id: 'gift',
        parentId: 'tofu',
        name: 'Gift & Stock POS',
        problem: "Had this receipt already been used?",
        summary: "I built an iPad form that blocks a second claim on the same receipt and deducts each gift from stock.",
        detail: ["We had no stock count or redemption history to check. After we started using the form, we saw fewer repeat claims and could look up the remaining stock."],
        improvement: "I designed this for our one shared iPad. If we added another, I’d lock the receipt check and stock update together so two staff members couldn’t approve the same claim at once.",
        badge: internalStatus,
        images: [
          image('tofu-gift-01', 'Gift-redemption eligibility and receipt-check form, with sensitive information hidden.', 'Gift & Stock POS gift-redemption eligibility and receipt-check form'),
          image('tofu-gift-02', 'Stock records show incoming items, gifts issued, and remaining quantities.', 'Gift & Stock POS stock balances and history'),
        ],
      },
      {
        id: 'delivery',
        parentId: 'tofu',
        name: 'Delivery Management',
        problem: "“Has my order left the store yet?”",
        summary: "I linked order intake, packing and delivery updates so staff could check the latest status while helping a customer.",
        detail: ["We can look up an order, check the last step recorded and open the delivery photo from the same record."],
        badge: internalStatus,
        images: [
          image('tofu-delivery-01', 'Shipment tracking shows delivery status and the evidence area, with sensitive information hidden.', 'Delivery Management shipment tracking and delivery evidence view'),
          image('tofu-delivery-02', 'Status updates and photos provide a record of each delivery.', 'Delivery Management tracking and delivery evidence'),
        ],
      },
      {
        id: 'lostfound',
        parentId: 'tofu',
        name: 'Lost & Found',
        problem: "Which item belongs to this customer?",
        summary: "I built a searchable photo log. When someone collects an item, the team records their name, signature and collection date.",
        detail: ["A photo helps us compare similar items. The return record lets a colleague on another shift check who collected one and when."],
        badge: internalStatus,
        images: [
          image('tofu-lostfound-01', 'The dashboard and search filters help staff find lost-property records. Record values are hidden.', 'Lost & Found dashboard, search filters and record list'),
          image('tofu-lostfound-02', 'Recipient details, signatures, and evidence document the return of an item.', 'Lost & Found return and handover record'),
        ],
      },
      {
        id: 'lostcash',
        parentId: 'tofu',
        name: 'Lost Cash Log',
        problem: "How do we check the amount at handover?",
        summary: "Staff enter how many notes and coins they found by denomination. My form adds them up and saves the breakdown.",
        detail: ["Keeping the breakdown alongside a photo lets a colleague check the actual notes and coins as well as the total."],
        badge: internalStatus,
        images: [
          image('tofu-lostcash-01', 'The cash-entry form includes a denomination-calculator control and total field, with record information hidden.', 'Lost Cash Log cash-entry form and denomination-calculator control'),
          image('tofu-lostcash-02', 'Photos and handover information support later checks of found-cash records.', 'Lost Cash Log handover record'),
        ],
      },
      {
        id: 'tour',
        parentId: 'tofu',
        name: 'Tour Management & Operations Hub',
        problem: "How many people actually arrived?",
        summary: "I built a check-in queue for tour groups and a sales dashboard that keeps guide and company payouts separate.",
        detail: ["Guides submit an expected headcount. Staff confirm the number of arrivals with a photo, then use the sales record to prepare separate vouchers for the guide and tour company."],
        badge: internalStatus,
        images: [
          image('tofu-tour-01', 'Guide registration and check-in form for preparing incoming tour groups, with sensitive information hidden.', 'Tour Management & Operations Hub guide registration and tour check-in form'),
          image('tofu-tour-02', 'Sales and payout views help staff review tour activity and prepare supporting documents.', 'Tour Management & Operations Hub sales and payout records'),
        ],
      },
    ] satisfies readonly TofuSystem[],
  },
} as const

export const tofuSystems = tofuSkincare.internalApplications.systems

// Entry identity stays independent of presentation order on the trail.
export const entries: readonly Entry[] = [
  {
    id: 'icare',
    name: 'iCare',
    category: 'Customer Service, Front Desk & Basic Technical Support',
    copy: 'I checked iPhones, iPads and MacBooks at the service counter, explained the next steps and passed repair cases to technicians.',
    detail: ['I handled front-desk paperwork and asked customers to show me what was going wrong. I checked for software issues first and helped with some hands-on repairs.'],
    tags: ['Customer service', 'Front desk', 'Basic troubleshooting'],
    art: 'care',
    images: [image('icare-workplace-01', 'iCare reception and service-counter area.', 'iCare front desk and service-counter interior', 'photo')],
  },
  tofuSkincare,
  {
    id: tofuSkincare.internalApplications.id,
    parentId: tofuSkincare.id,
    name: tofuSkincare.internalApplications.name,
    category: tofuSkincare.name,
    copy: tofuSkincare.internalApplications.copy,
    detail: tofuSkincare.internalApplications.detail,
    tags: ['Google Apps Script', 'Google Sheets'],
    badge: tofuSkincare.internalApplications.badge,
    art: tofuSkincare.internalApplications.art,
  },
  {
    id: 'pick-us',
    name: 'PICK US',
    demoUrl: 'https://pick-us-v2-pilot-ce0a1f.netlify.app/',
    category: 'Thai–English shopping assistant',
    badge: 'Prototype',
    copy: 'I built a Thai–English shopping assistant and its API. Customers request a quote, while staff review requests and payment details separately.',
    detail: [
      'A customer describes the product they want, receives a quotation and can follow the order after reporting a payment.',
      'I separated the customer and admin API permissions so shoppers can track their own requests while staff review the payment information. The public catalogue is a preview and isn’t accepting new requests.',
    ],
    tags: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL'],
    art: 'package',
    images: [image('pick-us-01', 'Customer-facing catalogue preview. Requests and photo enquiries are not open yet.', 'PICK US catalogue homepage with language selection and shopping navigation')],
  },
  {
    id: 'deck-forge',
    name: 'DECK FORGE',
    demoUrl: 'https://toykan-merchant-review-production.up.railway.app/',
    category: 'Board game table booking',
    badge: 'Prototype',
    copy: 'I designed a board game booking flow that checks table availability and shows the price and deposit before checkout.',
    detail: [
      'Players choose a time and group size. The server checks availability and table capacity, then calculates the price and deposit. Each checkout covers one booking.',
      'The prototype uses LINE for customers and Google for staff. Payments run in Omise Test Mode. I’m also trying out LINE booking notifications.',
    ],
    tags: ['Next.js', 'React', 'TypeScript', 'Auth.js', 'Prisma', 'PostgreSQL', 'Omise', 'Railway'],
    art: 'cards',
    images: [image('deck-forge-01', 'Table-service information and entry points for price and deposit estimates.', 'DECK FORGE table-service homepage with service details, price information and booking estimate actions')],
  },
  {
    id: 'maipaws',
    name: 'MaiPaws',
    demoUrl: 'https://jsd-project-group-2.vercel.app/',
    category: 'Pet shop simulation',
    badge: 'Team demo',
    copy: 'My teammates and I grouped products by pet so shoppers could go straight to supplies for their dog, cat, bird or fish.',
    detail: [
      'Our team used React for the storefront and a Node.js and Express API backed by MongoDB. We used Git to work on the same codebase.',
      'Shoppers browse products and try the checkout. Admins manage listings and upload product photos. We kept those two roles separate using JWT authentication and role checks.',
    ],
    tags: ['React', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'JWT'],
    art: 'pet',
    images: [image('maipaws-01', 'Simulated storefront showing categories for dogs, cats, fish and birds.', 'MaiPaws simulated storefront with four pet-product category links')],
  },
]

export const training = {
  id: 'training',
  name: 'Generation Thailand — Software Development Bootcamp',
  category: 'Training',
  copy: 'I learned JavaScript and React by building web apps with classmates. We used Git to bring our changes together.',
  detail: ['Working on a shared project meant agreeing on what each part of the app needed to do and explaining my changes to teammates.'],
  images: [image('generation-bootcamp', 'A group activity at the Generation Thailand bootcamp.', 'Bootcamp participants in blue Generation Thailand shirts smile as a seated teammate holds a crumpled paper ball.', 'photo')],
} as const

// Only variants rendered by journey cards are required before the journey begins.
// Details, full-size originals, PDFs and optional missing images load separately.
const journeyImages = [
  portraitImage,
  ...entries.flatMap(entry => entry.images?.slice(0, 1) ?? []),
  ...tofuSystems.flatMap(system => system.images.slice(0, 1)),
  ...training.images.slice(0, 1),
]
export const journeyImageManifest: readonly ImageVariant[] = [
  ...new Map(journeyImages.flatMap(image => image.preview ? [[image.preview.src, image.preview] as const] : [])).values(),
]
