export const DEPOTS = [
  { id: "leeds", name: "Leeds", area: "Stourton", hours: "Mon to Fri 06:30 to 17:00, Sat 07:00 to 12:00" },
  { id: "manchester", name: "Manchester", area: "Trafford Park", hours: "Mon to Fri 06:30 to 17:00, Sat 07:00 to 12:00" },
  { id: "birmingham", name: "Birmingham", area: "Tyseley", hours: "Mon to Fri 06:30 to 17:00" },
  { id: "bristol", name: "Bristol", area: "Avonmouth", hours: "Mon to Fri 07:00 to 16:30" },
] as const;

export type DepotId = (typeof DEPOTS)[number]["id"];

export const CATEGORIES = [
  { id: "excavators", name: "Excavators", blurb: "Trenches, footings and drainage runs" },
  { id: "access", name: "Access platforms", blurb: "Cladding, glazing and high-level fit out" },
  { id: "site", name: "Dumpers and compaction", blurb: "Moving and finishing ground" },
  { id: "power", name: "Power and lighting", blurb: "Off-grid power and winter working" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type ArtKind =
  | "excavator"
  | "dumper"
  | "roller"
  | "compactor"
  | "telehandler"
  | "scissor"
  | "boom"
  | "generator"
  | "tower";

export type Power = "Diesel" | "Electric" | "Hybrid";

export interface Machine {
  slug: string;
  code: string;
  name: string;
  category: CategoryId;
  art: ArtKind;
  /** Drawing scale so larger machines read larger on the tile. */
  artScale: number;
  headline: string;
  summary: string;
  power: Power;
  /** Hire rates in pence, excluding VAT. */
  dayRate: number;
  weekRate: number;
  transport: "light" | "heavy";
  /** Units held at each depot. */
  units: Partial<Record<DepotId, number>>;
  /** Overall transport size, drawn as dimension lines on the machine page. */
  size: { length: string; height: string };
  specs: { label: string; value: string }[];
  goodFor: string[];
}

export const FLEET: Machine[] = [
  {
    slug: "mini-excavator-1-8t",
    code: "EX18",
    name: "1.8 t mini excavator",
    category: "excavators",
    art: "excavator",
    artScale: 0.8,
    headline: "Fits through a garden gate",
    summary: "Zero tail swing and an expanding undercarriage for tight plots and domestic groundworks.",
    power: "Diesel",
    dayRate: 9500,
    weekRate: 34000,
    transport: "light",
    units: { leeds: 3, manchester: 2, birmingham: 2, bristol: 1 },
    size: { length: "3.6 m", height: "2.3 m" },
    specs: [
      { label: "Operating weight", value: "1,840 kg" },
      { label: "Dig depth", value: "2.4 m" },
      { label: "Width, tracks in", value: "0.99 m" },
      { label: "Buckets supplied", value: "300, 450 and 1,000 mm" },
      { label: "Tow weight with trailer", value: "2,600 kg" },
    ],
    goodFor: ["Footings", "Drainage runs", "Landscaping"],
  },
  {
    slug: "mini-excavator-3t",
    code: "EX30",
    name: "3 t mini excavator",
    category: "excavators",
    art: "excavator",
    artScale: 0.9,
    headline: "The everyday groundworks digger",
    summary: "Enclosed cab, quick hitch and enough reach to load a three tonne dumper from one position.",
    power: "Diesel",
    dayRate: 12500,
    weekRate: 45000,
    transport: "heavy",
    units: { leeds: 2, manchester: 2, birmingham: 1, bristol: 1 },
    size: { length: "4.6 m", height: "2.5 m" },
    specs: [
      { label: "Operating weight", value: "2,950 kg" },
      { label: "Dig depth", value: "3.1 m" },
      { label: "Dump height", value: "3.2 m" },
      { label: "Hitch", value: "Hydraulic quick hitch" },
      { label: "Buckets supplied", value: "300, 600 and 1,200 mm" },
    ],
    goodFor: ["House plots", "Service trenches", "Loading dumpers"],
  },
  {
    slug: "tracked-excavator-8t",
    code: "EX80",
    name: "8 t tracked excavator",
    category: "excavators",
    art: "excavator",
    artScale: 1,
    headline: "Bulk dig without a low loader escort",
    summary: "Reduced tail swing midi with rubber pads, piped for breakers and tilt buckets.",
    power: "Diesel",
    dayRate: 21000,
    weekRate: 78000,
    transport: "heavy",
    units: { leeds: 1, manchester: 1, birmingham: 1 },
    size: { length: "6.3 m", height: "2.7 m" },
    specs: [
      { label: "Operating weight", value: "8,300 kg" },
      { label: "Dig depth", value: "4.2 m" },
      { label: "Reach at ground", value: "7.1 m" },
      { label: "Auxiliary lines", value: "Hammer and rotation circuits" },
      { label: "Buckets supplied", value: "450, 900 and 1,500 mm" },
    ],
    goodFor: ["Basements", "Attenuation tanks", "Site strip"],
  },
  {
    slug: "site-dumper-3t",
    code: "DU30",
    name: "3 t swivel dumper",
    category: "site",
    art: "dumper",
    artScale: 0.92,
    headline: "Tips to either side of the trench",
    summary: "Swivel skip, folding ROPS frame and green seat belt beacon as standard.",
    power: "Diesel",
    dayRate: 8500,
    weekRate: 30000,
    transport: "heavy",
    units: { leeds: 2, manchester: 2, birmingham: 2, bristol: 1 },
    size: { length: "3.9 m", height: "2.6 m" },
    specs: [
      { label: "Payload", value: "3,000 kg" },
      { label: "Skip", value: "180 degree swivel" },
      { label: "Heaped capacity", value: "1.8 cubic metres" },
      { label: "Drive", value: "Hydrostatic four wheel drive" },
      { label: "Width", value: "1.85 m" },
    ],
    goodFor: ["Muck away", "Backfilling", "Stone delivery"],
  },
  {
    slug: "tandem-roller-120",
    code: "RO12",
    name: "120 cm tandem roller",
    category: "site",
    art: "roller",
    artScale: 0.9,
    headline: "Finishes a driveway in one shift",
    summary: "Twin vibrating drums with pressurised water spray for sub-base and asphalt.",
    power: "Diesel",
    dayRate: 9800,
    weekRate: 35000,
    transport: "heavy",
    units: { leeds: 1, manchester: 1, birmingham: 1, bristol: 1 },
    size: { length: "2.4 m", height: "2.5 m" },
    specs: [
      { label: "Operating weight", value: "2,700 kg" },
      { label: "Drum width", value: "1,200 mm" },
      { label: "Centrifugal force", value: "28 kN per drum" },
      { label: "Water tank", value: "180 litres" },
      { label: "Kerb clearance", value: "520 mm" },
    ],
    goodFor: ["Driveways", "Car parks", "Trench reinstatement"],
  },
  {
    slug: "plate-compactor-500",
    code: "PC50",
    name: "500 kg reversible plate",
    category: "site",
    art: "compactor",
    artScale: 0.82,
    headline: "Trench compaction without a roller",
    summary: "Forward and reverse travel with a low vibration handle for longer trigger times.",
    power: "Diesel",
    dayRate: 4800,
    weekRate: 16500,
    transport: "light",
    units: { leeds: 3, manchester: 3, birmingham: 2, bristol: 2 },
    size: { length: "1.6 m", height: "1.0 m" },
    specs: [
      { label: "Operating weight", value: "498 kg" },
      { label: "Plate width", value: "650 mm" },
      { label: "Compaction depth", value: "Up to 700 mm" },
      { label: "Hand arm vibration", value: "Under 2.5 m/s²" },
      { label: "Lifting point", value: "Central, single leg" },
    ],
    goodFor: ["Trenches", "Sub-base", "Block paving beds"],
  },
  {
    slug: "telehandler-7m",
    code: "TH70",
    name: "7 m telehandler",
    category: "access",
    art: "telehandler",
    artScale: 1,
    headline: "Packs of blocks to first lift and above",
    summary: "Compact chassis, four wheel steer and pallet forks, with a bucket on request.",
    power: "Diesel",
    dayRate: 15000,
    weekRate: 54000,
    transport: "heavy",
    units: { leeds: 2, manchester: 1, birmingham: 1, bristol: 1 },
    size: { length: "4.6 m", height: "2.0 m" },
    specs: [
      { label: "Lift height", value: "7.0 m" },
      { label: "Lift capacity", value: "2,500 kg" },
      { label: "Capacity at full height", value: "2,000 kg" },
      { label: "Steering", value: "Two wheel, four wheel and crab" },
      { label: "Height", value: "2.0 m" },
    ],
    goodFor: ["Block and brick packs", "Roof trusses", "Unloading wagons"],
  },
  {
    slug: "scissor-lift-8m-electric",
    code: "SL08",
    name: "8 m electric scissor lift",
    category: "access",
    art: "scissor",
    artScale: 0.86,
    headline: "Through a single doorway, silent indoors",
    summary: "Non-marking tyres and a slide-out deck for ceilings, services and racking.",
    power: "Electric",
    dayRate: 8000,
    weekRate: 27000,
    transport: "light",
    units: { leeds: 3, manchester: 3, birmingham: 2, bristol: 2 },
    size: { length: "2.4 m", height: "2.1 m stowed" },
    specs: [
      { label: "Working height", value: "7.8 m" },
      { label: "Platform capacity", value: "230 kg, two people" },
      { label: "Width", value: "0.81 m" },
      { label: "Charge", value: "Overnight from a 13 A socket" },
      { label: "Weight", value: "1,500 kg" },
    ],
    goodFor: ["M&E first fix", "Ceilings", "Warehouse racking"],
  },
  {
    slug: "scissor-lift-12m-rough-terrain",
    code: "SL12",
    name: "12 m rough terrain scissor",
    category: "access",
    art: "scissor",
    artScale: 1,
    headline: "A wide deck on unmade ground",
    summary: "Four wheel drive with auto-levelling outriggers and a deck that takes four people.",
    power: "Diesel",
    dayRate: 13500,
    weekRate: 47000,
    transport: "heavy",
    units: { leeds: 1, manchester: 2, birmingham: 1 },
    size: { length: "3.1 m", height: "2.6 m stowed" },
    specs: [
      { label: "Working height", value: "12.0 m" },
      { label: "Platform capacity", value: "565 kg, four people" },
      { label: "Deck length, extended", value: "4.0 m" },
      { label: "Gradeability", value: "40 percent" },
      { label: "Weight", value: "4,300 kg" },
    ],
    goodFor: ["Cladding", "Steel erection", "Soffits"],
  },
  {
    slug: "boom-lift-16m-hybrid",
    code: "BL16",
    name: "16 m hybrid boom lift",
    category: "access",
    art: "boom",
    artScale: 1,
    headline: "Up, over and silent when it needs to be",
    summary: "Articulating boom that runs on battery indoors and recharges from its own engine outside.",
    power: "Hybrid",
    dayRate: 19000,
    weekRate: 69000,
    transport: "heavy",
    units: { leeds: 1, manchester: 1, bristol: 1 },
    size: { length: "6.2 m", height: "2.2 m stowed" },
    specs: [
      { label: "Working height", value: "16.0 m" },
      { label: "Outreach", value: "8.3 m" },
      { label: "Up and over clearance", value: "7.6 m" },
      { label: "Basket capacity", value: "230 kg, two people" },
      { label: "Weight", value: "6,700 kg" },
    ],
    goodFor: ["Facades", "Gutters and roofs", "Atrium fit out"],
  },
  {
    slug: "generator-60kva",
    code: "GN60",
    name: "60 kVA towable generator",
    category: "power",
    art: "generator",
    artScale: 0.92,
    headline: "Site cabins and a tower crane feed",
    summary: "Super silent canopy, bunded base tank and a fast-tow chassis with lighting board.",
    power: "Diesel",
    dayRate: 8800,
    weekRate: 31000,
    transport: "light",
    units: { leeds: 2, manchester: 2, birmingham: 1, bristol: 1 },
    size: { length: "3.4 m", height: "1.9 m" },
    specs: [
      { label: "Prime power", value: "60 kVA, 48 kW" },
      { label: "Outputs", value: "400 V three phase, 230 V single phase" },
      { label: "Noise", value: "62 dB(A) at 7 m" },
      { label: "Run time at 75 percent load", value: "22 hours" },
      { label: "Tow weight", value: "1,650 kg" },
    ],
    goodFor: ["Welfare cabins", "Temporary works", "Events"],
  },
  {
    slug: "led-lighting-tower",
    code: "LT09",
    name: "9 m LED lighting tower",
    category: "power",
    art: "tower",
    artScale: 0.95,
    headline: "A working area lit for a week on one tank",
    summary: "Four LED heads on a hydraulic mast, with a light sensor for automatic dusk start.",
    power: "Diesel",
    dayRate: 5500,
    weekRate: 19000,
    transport: "light",
    units: { leeds: 3, manchester: 2, birmingham: 2, bristol: 2 },
    size: { length: "2.9 m", height: "9.0 m raised" },
    specs: [
      { label: "Mast height", value: "9.0 m" },
      { label: "Lamps", value: "4 x 320 W LED" },
      { label: "Lit area", value: "4,000 square metres at 20 lux" },
      { label: "Run time", value: "185 hours" },
      { label: "Wind stability", value: "Up to 80 km/h" },
    ],
    goodFor: ["Winter shifts", "Night pours", "Compound security"],
  },
];

export function getMachine(slug: string): Machine | undefined {
  return FLEET.find((machine) => machine.slug === slug);
}

export function getDepot(id: DepotId) {
  const depot = DEPOTS.find((item) => item.id === id);
  if (!depot) throw new Error(`Unknown depot: ${id}`);
  return depot;
}

export function isDepotId(value: unknown): value is DepotId {
  return DEPOTS.some((depot) => depot.id === value);
}

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}

export function unitCount(machine: Machine, depot?: DepotId): number {
  if (depot) return machine.units[depot] ?? 0;
  return Object.values(machine.units).reduce((sum, count) => sum + count, 0);
}
