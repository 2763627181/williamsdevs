import type { BookCfg, DemoCfg, StoreCfg } from "./demos12";

/**
 * Inglés de las 12 demos por tipo de negocio. Los números (precios, cantidades) salen de lib/demos12.ts;
 * aquí solo van los textos, en el mismo orden que allá. Los montos que van dentro de un texto ya están en US$.
 */

type StoreEn = {
  hours: string; place?: string; want: string;
  cats: string[]; products: [string, string, string?][];
  delivery: [string, string]; pickup: string; pay: string[];
  note?: string; b2b?: { buyer: string; terms: string }; address?: string;
  orders: [string, string][]; low: [string, string][]; top: string[];
  feat: [string, string, string];
};
type BookEn = {
  hours: string; place?: string; want: string;
  q1: string; items: [string, string, string?][]; q2: string; extras: string[];
  extraLabel: string; extra: string; done: string; wa: string; qr?: string;
  kpis: [string, string][]; listTitle: string; rows: [string, string, string, string][];
  sideTitle: string; side: [string, string][];
  feat: [string, string, string];
};

const EN: Record<string, StoreEn | BookEn> = {
  ferreteria: {
    hours: "Open until 6:00 PM", want: "I want this for my hardware store",
    cats: ["Building", "Plumbing", "Electrical", "Paint"],
    products: [["Gray cement", "bag"], ["Rebar 3/8\"", "piece"], ["6\" blocks", "piece", "Bulk price"], ["PVC pipe 1/2\"", "pipe"], ["Shut-off valve", "piece"], ["#12 wire (roll)", "roll"], ["20A breaker", "piece"], ["White paint", "gallon"]],
    delivery: ["Delivery to the job site", "today before 3:00 PM"], pickup: "Pick up at the store", pay: ["Cash on delivery", "Bank transfer", "Account credit"],
    orders: [["Peña Construction", "On the way"], ["José Martínez", "Delivered"], ["Eng. Carmen R.", "Delivered"]],
    low: [["Gray cement", "14 bags"], ["White paint", "9 gallons"], ["20A breaker", "6 pieces"]], top: ["Gray cement", "6\" blocks", "Rebar 3/8\""],
    feat: ["Customers see your catalog with prices", "They order with delivery to the job site", "You see orders and stock instantly"],
  },
  "tienda-de-ropa": {
    hours: "Open until 8:00 PM", want: "I want this for my store",
    cats: ["New", "Dresses", "Jeans", "Accessories"],
    products: [["Sand linen dress", "Size M", "New"], ["Blue mom jeans", "Size 28"], ["Satin blouse", "Size S", "New"], ["Black midi dress", "Size M"], ["Black straight jeans", "Size 30"], ["Woven handbag", "One size"], ["Gold earrings", "One size"], ["Strappy top", "Size S"]],
    delivery: ["Home delivery", "tomorrow before 12:00 PM"], pickup: "Pick up at the store", pay: ["Bank transfer", "Card on delivery", "Cash on delivery"],
    orders: [["Leidy M.", "Preparing"], ["Anyelina R.", "Shipped"], ["Karla P.", "Delivered"]],
    low: [["Sand linen dress · M", "2 left"], ["Blue mom jeans · 28", "1 left"], ["Strappy top · S", "3 left"]], top: ["Sand linen dress", "Blue mom jeans", "Woven handbag"],
    feat: ["Customers see the clothes with their sizes", "They order and pay without texting you", "You see orders and what's left by size"],
  },
  colmado: {
    hours: "Open until 10:00 PM", want: "I want this for my store",
    cats: ["Pantry", "Drinks", "Fresh", "Cleaning"],
    products: [["Premium rice", "pound"], ["Red beans", "can"], ["Cooking oil", "bottle"], ["Soda 2 liters", "unit"], ["Water (jug)", "jug"], ["Eggs", "each", "Sold by unit"], ["Fresh bread", "each"], ["Bleach", "gallon"]],
    delivery: ["Motorbike delivery", "in 20 minutes"], pickup: "I'll pick it up", pay: ["Cash on delivery", "Bank transfer", "Put it on my tab"],
    address: "12th Street, house 8",
    orders: [["Yesenia, 3rd St.", "On the way"], ["Luis, 10th St.", "Delivered"], ["Carmen, 12th St.", "Delivered"]],
    low: [["Water (jug)", "4"], ["Eggs", "1 tray"], ["Fresh bread", "12"]], top: ["Soda 2 liters", "Premium rice", "Fresh bread"],
    feat: ["Neighbors see what's in stock and the price", "They order and the motorbike heads out", "You see sales, orders and who owes on credit"],
  },
  supermercado: {
    hours: "Open until 9:00 PM", want: "I want this for my supermarket",
    cats: ["Deals", "Pantry", "Meat", "Fruits & veggies"],
    products: [["Whole chicken", "each", "Deal"], ["Rice (10 lb)", "bag"], ["Milk (gallon)", "gallon"], ["Bananas", "each"], ["Avocado", "each", "Deal"], ["Coffee (1 lb)", "pack"], ["Ground beef", "pound"], ["Laundry detergent", "pack", "2 for 1"]],
    delivery: ["Delivery today 4:00–6:00 PM", "today between 4:00 and 6:00 PM"], pickup: "Pick up at the store", pay: ["Card on delivery", "Bank transfer", "Cash on delivery"],
    orders: [["Rosa A.", "Preparing"], ["Gómez family", "On the way"], ["Pedro V.", "Delivered"]],
    low: [["Avocado", "18 left"], ["Milk (gallon)", "11"], ["Whole chicken", "9"]], top: ["Whole chicken", "Rice (10 lb)", "Milk (gallon)"],
    feat: ["Shoppers fill the cart with deals", "They pick a delivery time", "You see the orders to prepare"],
  },
  farmacia: {
    hours: "Open 24 hours", want: "I want this for my pharmacy",
    cats: ["Medicine", "Personal care", "Baby", "Vitamins"],
    products: [["Acetaminophen 500 mg", "box"], ["Amoxicillin 500 mg", "box", "Prescription"], ["Oral rehydration", "bottle"], ["Vitamin C", "jar"], ["Diapers size 3", "pack"], ["Sunscreen", "tube"], ["Alcohol 70%", "bottle"], ["Digital thermometer", "unit"]],
    delivery: ["Delivery in 30 minutes", "in about 30 minutes"], pickup: "Pick up at the pharmacy", pay: ["Cash on delivery", "Card on delivery", "Bank transfer"],
    note: "For prescription items, the pharmacist checks the photo before sending.",
    orders: [["Milagros T.", "On the way"], ["Héctor S.", "Delivered"], ["Yarisa P.", "Delivered"]],
    low: [["Oral rehydration", "6 bottles"], ["Amoxicillin 500 mg", "4 boxes"], ["Diapers size 3", "5 packs"]], top: ["Acetaminophen 500 mg", "Oral rehydration", "Vitamin C"],
    feat: ["Customers search the medicine and see the price", "They send the prescription and order delivery", "You see orders, prescriptions and stock"],
  },
  perfumeria: {
    hours: "Open until 9:00 PM", want: "I want this for my perfume store",
    cats: ["For him", "For her", "Gift sets", "Body splash"],
    products: [["Bleu Intense 100 ml", "Original"], ["Rose Noir 90 ml", "Original"], ["Oud Royal 100 ml", "Original", "Best seller"], ["Fleur de Soie 50 ml", "Original"], ["Citrus set (3 pieces)", "Set"], ["Vanilla body splash", "250 ml"], ["Night set (2 pieces)", "Set", "Gift"], ["Coconut splash", "250 ml"]],
    delivery: ["Delivery with gift wrap", "this afternoon"], pickup: "Pick up at the store", pay: ["Card", "Bank transfer", "Layaway with 30%"],
    orders: [["Melissa V.", "Wrapping"], ["Jean C.", "Shipped"], ["Laura F.", "Layaway"]],
    low: [["Oud Royal 100 ml", "2 left"], ["Rose Noir 90 ml", "3 left"], ["Night set", "4 sets"]], top: ["Oud Royal 100 ml", "Bleu Intense 100 ml", "Citrus set"],
    feat: ["Customers see every perfume with its price", "They order gift-wrapped or put it on layaway", "You see orders, layaways and stock"],
  },
  repuestos: {
    hours: "Open until 6:00 PM", want: "I want this for my parts store",
    cats: ["Toyota Corolla 2015", "Brakes", "Engine", "Suspension"],
    products: [["Front brake pads", "set", "Fits"], ["Oil filter", "unit", "Fits"], ["5W-30 oil (4 qt)", "gallon"], ["Spark plugs (set of 4)", "set", "Fits"], ["Front shock absorber", "unit"], ["Brake rotors", "pair"], ["Alternator belt", "unit"], ["Ball joint", "unit"]],
    delivery: ["Courier to the shop", "in 1 hour"], pickup: "Pick up at the counter", pay: ["Cash on delivery", "Bank transfer", "Shop credit"],
    orders: [["El Rápido Auto Shop", "On the way"], ["Francis D.", "Delivered"], ["Luz Auto Service", "Delivered"]],
    low: [["Brake pads (Corolla)", "3 sets"], ["Oil filter", "8 units"], ["Spark plugs", "5 sets"]], top: ["Oil filter", "Brake pads", "5W-30 oil"],
    feat: ["They search the part by car", "They order with a courier to the shop", "You see orders and stock by part"],
  },
  distribuidora: {
    hours: "Routes Monday to Saturday", place: "Herrera industrial area", want: "I want this for my distribution business",
    cats: ["Drinks", "Snacks", "Pantry", "Cleaning"],
    products: [["Soda 2 L (case of 8)", "case"], ["Water 500 ml (24-pack)", "pack"], ["Malt drink (case of 24)", "case"], ["Cookies (case of 30)", "case"], ["Chips (case of 40)", "case", "Deal"], ["Rice (125 lb sack)", "sack"], ["Cooking oil (case of 12)", "case"], ["Detergent (case of 20)", "case"]],
    delivery: ["Delivered on tomorrow's route", "tomorrow on the morning route"], pickup: "Picks up at the warehouse", pay: ["15-day credit", "Cash on delivery", "Bank transfer"],
    b2b: { buyer: "Díaz Brothers Store", terms: "15-day credit · limit $1,200" },
    orders: [["Luz Mini Market (route 2)", "To dispatch"], ["El Primo Store (route 1)", "To dispatch"], ["Ana Mini Market (route 3)", "Dispatched"]],
    low: [["Malt drink (case of 24)", "12 cases"], ["Chips (case of 40)", "8 cases"], ["Cooking oil (case of 12)", "15 cases"]], top: ["Soda 2 L", "Water 500 ml", "Malt drink"],
    feat: ["The rep takes the order at the store", "With each customer's credit and limit", "The warehouse sees it and ships it on the route"],
  },
  "tienda-de-celulares": {
    hours: "Open until 8:00 PM", want: "I want this for my store",
    cats: ["Phones", "Accessories", "Repairs", "Used"],
    products: [["iPhone 15 128 GB", "New", "1-year warranty"], ["Galaxy A55", "New"], ["Redmi Note 13", "New", "Deal"], ["iPhone 13 (used)", "Battery 89%"], ["20W fast charger", "unit"], ["Wireless earbuds", "unit"], ["Screen replacement", "from"], ["Battery replacement", "from"]],
    delivery: ["Home delivery", "today before 7:00 PM"], pickup: "Pick up at the store", pay: ["Card in 6 installments", "Bank transfer", "Cash on delivery"],
    orders: [["Johanna P.", "Preparing"], ["Repair · Luis T.", "In the shop"], ["Diego M.", "Delivered"]],
    low: [["iPhone 15 128 GB", "2 left"], ["20W fast charger", "6 left"], ["Galaxy A55", "3 left"]], top: ["Redmi Note 13", "20W fast charger", "Galaxy A55"],
    feat: ["Customers see every phone with its warranty", "They pay in installments or on delivery", "You see sales, repairs and stock"],
  },
  "taller-mecanico": {
    hours: "Open until 6:00 PM", want: "I want this for my shop",
    q1: "What does your vehicle need?",
    items: [["Oil and filter change", "45 min"], ["Brakes (inspection and pads)", "1 h 30 min"], ["Scanner diagnostics", "40 min", "Recommended"], ["Alignment and balancing", "1 h"], ["Air conditioning", "2 h"]],
    q2: "Your vehicle", extras: ["Courtesy car wash", "Pick up and drop off the car"],
    extraLabel: "Vehicle", extra: "Toyota Corolla 2015 · A123456",
    done: "Your appointment is set!", wa: "Hi {n}, your appointment at Taller Autofix is set for {d} at {t}: {i}. We'll message you here when your vehicle is ready.",
    kpis: [["Vehicles in the shop", "7"], ["Ready for pickup", "2"], ["Appointments today", "9"], ["Billed today", "$768"]],
    listTitle: "Work orders", rows: [["8:00 AM", "Honda Civic 2018", "Brakes", "In progress"], ["9:00 AM", "Hyundai Tucson 2020", "Diagnostics", "Waiting for part"], ["10:00 AM", "Kia Picanto 2019", "Oil change", "Ready"]],
    sideTitle: "Automatic WhatsApp", side: [["\"Your Kia Picanto is ready\" sent", "5 min ago"], ["Brake estimate approved by the customer", "20 min ago"], ["Maintenance reminder to 14 customers", "today"]],
    feat: ["They book the service and the time", "The work order reaches the shop", "WhatsApp lets them know when it's ready"],
  },
  gimnasio: {
    hours: "Open 5:00 AM to 11:00 PM", want: "I want this for my gym",
    q1: "Pick your plan",
    items: [["Monthly plan", "Open gym + 8 classes"], ["Quarterly plan", "Save $18", "Most popular"], ["Yearly plan", "Unlimited classes"], ["Day pass", "To try it out"]],
    q2: "Book your first class", extras: ["Assessment with a trainer", "Towel and locker"],
    extraLabel: "Goal", extra: "Lose weight and tone up",
    done: "Welcome to Iron Fit!", wa: "Hi {n}, your {i} at Iron Fit Gym is active. Your class is set for {d} at {t}. Show your QR at the door.",
    qr: "Member card",
    kpis: [["Active members", "412"], ["Check-ins today", "138"], ["Expiring this week", "23"], ["Collected this month", "$13,680"]],
    listTitle: "Today's classes", rows: [["6:00 AM", "Spinning", "18/20 spots", "Almost full"], ["7:00 AM", "Functional", "12/16 spots", "Open"], ["6:00 PM", "Crossfit", "16/16 spots", "Full"]],
    sideTitle: "Memberships expiring", side: [["Luis M. · monthly", "expires tomorrow"], ["Carolina S. · quarterly", "renewed automatically"], ["Payment reminder to 23 members", "sent today"]],
    feat: ["They pick a plan and pay online", "They book classes with limited spots", "They check in with a QR and you track renewals"],
  },
  "rent-a-car": {
    hours: "Open 24 hours", place: "Across from Punta Cana airport", want: "I want this for my car rental",
    q1: "Pick your vehicle",
    items: [["Kia Picanto", "Economy · 4 passengers · automatic"], ["Hyundai Accent", "Sedan · 5 passengers · automatic", "Most rented"], ["Toyota RAV4", "SUV · 5 passengers · automatic"], ["Hyundai H1", "Van · 12 passengers"]],
    q2: "Extras", extras: ["Full insurance", "Baby seat", "Airport delivery"],
    extraLabel: "Flight", extra: "JetBlue B6 1234 · 2:15 PM",
    done: "Your car is booked!", wa: "Hi {n}, your {i} is booked from {d}. We'll meet you at the airport with the car ready. Deposit received.",
    kpis: [["Fleet available", "9 of 24"], ["Pickups today", "6"], ["Returns today", "4"], ["Booked this month", "$10,240"]],
    listTitle: "Today's pickups and returns", rows: [["9:00 AM", "Hyundai Accent · A452318", "Pickup · airport", "Ready"], ["11:30 AM", "Toyota RAV4 · G210993", "Return", "On the way"], ["2:15 PM", "Kia Picanto · A118276", "Pickup · airport", "Washing"]],
    sideTitle: "Fleet status", side: [["Hyundai Accent", "3 available"], ["Toyota RAV4", "1 available"], ["Maintenance: Kia Picanto A099812", "oil change"]],
    feat: ["They pick the car and the days", "They add extras and leave the deposit", "You see the fleet, pickups and returns"],
  },
};

/** "10:42 a. m." → "10:42 AM" */
const time12 = (s: string) => s.replace(/\s*a\.\s*m\./, " AM").replace(/\s*p\.\s*m\./, " PM");

/** La configuración de la demo en el idioma pedido (en español queda tal cual). */
export function demoIn(cfg: DemoCfg, lang: "es" | "en"): DemoCfg {
  const e = EN[cfg.slug];
  if (lang === "es" || !e) return cfg;
  const base = { ...cfg, hours: e.hours, place: e.place ?? cfg.place, want: e.want, kind_es: cfg.kind_en };
  if (cfg.type === "store") {
    const s = e as StoreEn;
    const out: StoreCfg = {
      ...(base as StoreCfg),
      cats: s.cats,
      products: cfg.products.map((p, i) => ({ ...p, n: s.products[i]?.[0] ?? p.n, u: s.products[i]?.[1] ?? p.u, tag: p.tag ? (s.products[i]?.[2] ?? p.tag) : undefined, c: s.cats[cfg.cats.indexOf(p.c)] ?? p.c })),
      delivery: { ...cfg.delivery, label: s.delivery[0], eta: s.delivery[1] }, pickup: s.pickup, pay: s.pay,
      note: cfg.note ? s.note : undefined, b2b: cfg.b2b ? s.b2b : undefined,
      customer: { ...cfg.customer, name: s.b2b && cfg.b2b ? s.b2b.buyer : cfg.customer.name, address: s.address ?? cfg.customer.address },
      owner: { ...cfg.owner,
        orders: cfg.owner.orders.map((o, i) => [time12(o[0]), s.orders[i]?.[0] ?? o[1], o[2], s.orders[i]?.[1] ?? o[3]]),
        low: s.low, top: cfg.owner.top.map((t, i) => [s.top[i] ?? t[0], t[1]]) },
      feat: s.feat,
    };
    return out;
  }
  const b = e as BookEn;
  const out: BookCfg = {
    ...(base as BookCfg),
    q1: b.q1, items: cfg.items.map((it, i) => ({ ...it, n: b.items[i]?.[0] ?? it.n, meta: b.items[i]?.[1] ?? it.meta, tag: it.tag ? (b.items[i]?.[2] ?? it.tag) : undefined })),
    q2: b.q2, extras: cfg.extras.map((x, i) => ({ ...x, n: b.extras[i] ?? x.n })),
    customer: { ...cfg.customer, extraLabel: b.extraLabel, extra: b.extra },
    done: b.done, wa: b.wa, qr: cfg.qr ? b.qr : undefined,
    owner: { kpis: b.kpis, listTitle: b.listTitle, rows: b.rows, sideTitle: b.sideTitle, side: cfg.owner.side.map((x, i) => [b.side[i]?.[0] ?? x[0], b.side[i]?.[1] ?? x[1], x[2]]) },
    feat: b.feat,
  };
  return out;
}
