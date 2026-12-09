/**
 * Las 12 demos "por tipo de negocio" (/demo/<slug>): las tiendas usan StoreDemo (catálogo → pedido → panel)
 * y los servicios usan BookDemo (servicio/plan/vehículo → reserva → panel). Todo es de ejemplo.
 */

export type Look = {
  bg: string; ink: string; soft: string; line: string; brand: string; brandInk: string; accent: string; tile: string;
  head: string;   // clases de letra para títulos
  body: string;   // clase de letra del texto
  upper?: boolean;
};

type Common = {
  slug: string; name: string; place: string; hours: string; look: Look;
  kind_es: string; kind_en: string;            // "Ferretería" / "Hardware store"
  title: [string, string]; sub: [string, string];
  meta: string;                                // descripción para Google
  want: string;                                // texto del botón de WhatsApp ("Quiero esto para mi ferretería")
  hook: string;                                // gancho de los posts y el video
  hookSub: string;
};

export type Prod = { n: string; p: number; c: string; i: string; u?: string; tag?: string };
export type StoreCfg = Common & {
  type: "store";
  cats: string[]; products: Prod[];
  delivery: { label: string; fee: number; eta: string }; pickup: string;
  pay: string[];
  b2b?: { buyer: string; terms: string };      // distribuidora: el vendedor toma el pedido de un negocio
  note?: string;                               // aviso en el carrito (p. ej. receta)
  customer: { name: string; phone: string; address: string };
  owner: { orders: [string, string, number, string][]; low: [string, string][]; top: [string, number][]; sales: number; count: number };
  feat: [string, string, string];              // frases del post: catálogo, pedido, panel
};

export type Item = { n: string; p: number; meta: string; i: string; tag?: string };
export type BookCfg = Common & {
  type: "book";
  q1: string; items: Item[];
  mode: "slots" | "days" | "classes";
  times: number[];                             // minutos del día con turnos
  q2: string; extras: { n: string; p: number }[];
  deposit?: number; perDay?: boolean;
  customer: { name: string; phone: string; extraLabel: string; extra: string };
  done: string; wa: string;                    // título de confirmación y mensaje de WhatsApp ({n} nombre, {i} item, {d} día, {t} hora)
  qr?: string;                                 // texto de la tarjeta con QR (gimnasio)
  owner: {
    kpis: [string, string][];
    listTitle: string; rows: [string, string, string, string][];   // hora, cliente, detalle, estado
    sideTitle: string; side: [string, string, "ok" | "warn" | "info"][];
  };
  feat: [string, string, string];
};

export type DemoCfg = StoreCfg | BookCfg;

const fig = "font-display font-bold tracking-tight";

export const DEMOS12: DemoCfg[] = [
  {
    type: "store", slug: "ferreteria", name: "Ferretería El Martillo", place: "Villa Mella, Santo Domingo Norte", hours: "Abierto hasta las 6:00 p. m.",
    kind_es: "Ferretería", kind_en: "Hardware store",
    look: { bg: "#F4F1EA", ink: "#1C1A17", soft: "#6B655B", line: "#E2DCCF", brand: "#E85D04", brandInk: "#fff", accent: "#1C1A17", tile: "#FFF1E6", head: "font-bb font-black uppercase", body: "font-barlow", upper: true },
    title: ["Tus clientes piden la ferretería desde el celular", "Your customers order hardware from their phone"],
    sub: ["Arma un pedido como si fueras un maestro de obra y mira cómo le llega a la ferretería con el inventario al día.", "Build an order like a contractor would and watch it reach the store with stock updated."],
    meta: "Demo: pedidos de ferretería por el celular con entrega a la obra, inventario y ventas al instante.",
    want: "Quiero esto para mi ferretería", hook: "Que tu ferretería venda aunque estés despachando", hookSub: "Pedidos desde el celular con entrega a la obra.",
    cats: ["Construcción", "Plomería", "Electricidad", "Pintura"],
    products: [
      { n: "Cemento gris", p: 520, c: "Construcción", i: "box", u: "funda" }, { n: "Varilla 3/8\"", p: 310, c: "Construcción", i: "tool", u: "unidad" },
      { n: "Bloques de 6\"", p: 38, c: "Construcción", i: "box", u: "unidad", tag: "Por cantidad" }, { n: "Tubo PVC 1/2\"", p: 185, c: "Plomería", i: "can", u: "tubo" },
      { n: "Llave de paso", p: 450, c: "Plomería", i: "wrench", u: "unidad" }, { n: "Cable #12 (rollo)", p: 2850, c: "Electricidad", i: "plug", u: "rollo" },
      { n: "Breaker 20A", p: 390, c: "Electricidad", i: "bolt", u: "unidad" }, { n: "Pintura blanca", p: 1450, c: "Pintura", i: "drop", u: "galón" },
    ],
    delivery: { label: "Entrega a la obra", fee: 300, eta: "hoy antes de las 3:00 p. m." }, pickup: "Recoger en la ferretería",
    pay: ["Efectivo al recibir", "Transferencia", "Crédito de la cuenta"],
    customer: { name: "Ramón", phone: "809-555-0144", address: "Calle 5, Res. Las Palmas" },
    owner: { orders: [["10:42 a. m.", "Constructora Peña", 18400, "En camino"], ["10:05 a. m.", "José Martínez", 3250, "Entregado"], ["9:31 a. m.", "Ing. Carmen R.", 7900, "Entregado"]],
      low: [["Cemento gris", "14 fundas"], ["Pintura blanca", "9 galones"], ["Breaker 20A", "6 unidades"]], top: [["Cemento gris", 92], ["Bloques de 6\"", 74], ["Varilla 3/8\"", 61]], sales: 48650, count: 11 },
    feat: ["Tus clientes ven tu catálogo con precios", "Piden con entrega a la obra", "Tú ves pedidos e inventario al instante"],
  },
  {
    type: "store", slug: "tienda-de-ropa", name: "Moda Bella", place: "Av. Duarte, Santiago", hours: "Abierto hasta las 8:00 p. m.",
    kind_es: "Tienda de ropa", kind_en: "Clothing store",
    look: { bg: "#FBF6F2", ink: "#231F20", soft: "#7A6E6A", line: "#EADFD8", brand: "#231F20", brandInk: "#fff", accent: "#C8553D", tile: "#F3E6DE", head: "font-isd", body: "font-jost" },
    title: ["Tu tienda abierta las 24 horas, sin pagar local", "Your store open 24/7, no extra rent"],
    sub: ["Escoge una pieza con su talla como si fueras una clienta y mira cómo le llega el pedido a la tienda.", "Pick an item and its size like a customer and see how the order reaches the store."],
    meta: "Demo: tienda de ropa en línea con tallas, pedidos por WhatsApp, entregas e inventario por talla.",
    want: "Quiero esto para mi tienda", hook: "Vende tu ropa también de noche", hookSub: "Catálogo con tallas, pedido y entrega a domicilio.",
    cats: ["Nuevo", "Vestidos", "Jeans", "Accesorios"],
    products: [
      { n: "Vestido lino arena", p: 2450, c: "Vestidos", i: "shirt", u: "Talla M", tag: "Nuevo" }, { n: "Jean mom azul", p: 1850, c: "Jeans", i: "shirt", u: "Talla 28" },
      { n: "Blusa satinada", p: 1290, c: "Nuevo", i: "shirt", u: "Talla S", tag: "Nuevo" }, { n: "Vestido negro midi", p: 2890, c: "Vestidos", i: "shirt", u: "Talla M" },
      { n: "Jean recto negro", p: 1990, c: "Jeans", i: "shirt", u: "Talla 30" }, { n: "Cartera tejida", p: 1650, c: "Accesorios", i: "bag", u: "Única" },
      { n: "Aretes dorados", p: 650, c: "Accesorios", i: "star", u: "Única" }, { n: "Top de tiras", p: 890, c: "Nuevo", i: "shirt", u: "Talla S" },
    ],
    delivery: { label: "Envío a domicilio", fee: 250, eta: "mañana antes de las 12:00 p. m." }, pickup: "Recoger en la tienda",
    pay: ["Transferencia", "Tarjeta al recibir", "Efectivo al recibir"],
    customer: { name: "Paola", phone: "829-555-0167", address: "Los Jardines, Santiago" },
    owner: { orders: [["11:15 a. m.", "Leidy M.", 4300, "Preparando"], ["10:40 a. m.", "Anyelina R.", 2450, "Enviado"], ["9:58 a. m.", "Karla P.", 3140, "Entregado"]],
      low: [["Vestido lino arena · M", "2 piezas"], ["Jean mom azul · 28", "1 pieza"], ["Top de tiras · S", "3 piezas"]], top: [["Vestido lino arena", 88], ["Jean mom azul", 71], ["Cartera tejida", 54]], sales: 27900, count: 9 },
    feat: ["Tus clientas ven la ropa con sus tallas", "Piden y pagan sin escribirte", "Tú ves pedidos y lo que queda por talla"],
  },
  {
    type: "store", slug: "colmado", name: "Colmado Don Pedro", place: "Los Mina, Santo Domingo Este", hours: "Abierto hasta las 10:00 p. m.",
    kind_es: "Colmado", kind_en: "Corner store",
    look: { bg: "#FFF8E7", ink: "#1E2A1E", soft: "#6A6450", line: "#F0E3BC", brand: "#D62828", brandInk: "#fff", accent: "#2A9D8F", tile: "#FFEFC2", head: `${fig}`, body: "font-sans" },
    title: ["El colmado del barrio, ahora con pedidos por el celular", "The corner store, now with phone orders"],
    sub: ["Haz un pedido como si fueras un vecino y mira cómo le llega al colmado para despacharlo en el motor.", "Place an order like a neighbor and see how the store gets it to send on the motorbike."],
    meta: "Demo: pedidos de colmado por el celular con delivery, cuenta del fiao y ventas del día.",
    want: "Quiero esto para mi colmado", hook: "Tu colmado recibiendo pedidos sin que suene el teléfono", hookSub: "El vecino pide en el celular y el delivery sale.",
    cats: ["Despensa", "Bebidas", "Frescos", "Limpieza"],
    products: [
      { n: "Arroz selecto", p: 45, c: "Despensa", i: "bag", u: "libra" }, { n: "Habichuelas rojas", p: 95, c: "Despensa", i: "can", u: "lata" },
      { n: "Aceite", p: 210, c: "Despensa", i: "bottle", u: "botella" }, { n: "Refresco 2 litros", p: 120, c: "Bebidas", i: "bottle", u: "unidad" },
      { n: "Agua (botellón)", p: 90, c: "Bebidas", i: "drop", u: "botellón" }, { n: "Huevos", p: 10, c: "Frescos", i: "egg", u: "unidad", tag: "Por unidad" },
      { n: "Pan de agua", p: 10, c: "Frescos", i: "bread", u: "unidad" }, { n: "Cloro", p: 65, c: "Limpieza", i: "drop", u: "galón" },
    ],
    delivery: { label: "Delivery en motor", fee: 0, eta: "en 20 minutos" }, pickup: "Paso a buscarlo",
    pay: ["Efectivo al recibir", "Transferencia", "Anotar en mi cuenta"],
    customer: { name: "Doña Carmen", phone: "809-555-0121", address: "Calle 12, casa 8" },
    owner: { orders: [["7:52 p. m.", "Yesenia, calle 3", 640, "En camino"], ["7:30 p. m.", "Luis, calle 10", 1180, "Entregado"], ["7:05 p. m.", "Carmen, calle 12", 395, "Entregado"]],
      low: [["Agua (botellón)", "4"], ["Huevos", "1 cartón"], ["Pan de agua", "12"]], top: [["Refresco 2 litros", 90], ["Arroz selecto", 82], ["Pan de agua", 77]], sales: 18320, count: 37 },
    feat: ["Los vecinos ven lo que hay y el precio", "Piden y el delivery sale en el motor", "Tú ves ventas, pedidos y la cuenta del fiao"],
  },
  {
    type: "store", slug: "supermercado", name: "Súper Familia", place: "Av. Independencia, Santo Domingo", hours: "Abierto hasta las 9:00 p. m.",
    kind_es: "Supermercado", kind_en: "Supermarket",
    look: { bg: "#F2F8F3", ink: "#12261A", soft: "#5B6E62", line: "#D6E8DB", brand: "#1B7F3B", brandInk: "#fff", accent: "#F2A007", tile: "#E3F2E7", head: `${fig}`, body: "font-sans" },
    title: ["Tu supermercado con compras en línea y entrega", "Your supermarket with online shopping and delivery"],
    sub: ["Llena el carrito como si fueras un cliente, escoge la hora de entrega y mira cómo lo prepara el súper.", "Fill the cart like a shopper, pick a delivery time and see how the store prepares it."],
    meta: "Demo: compras de supermercado en línea con horario de entrega, ofertas y panel de pedidos.",
    want: "Quiero esto para mi súper", hook: "La compra del súper sin hacer fila", hookSub: "Carrito en el celular y entrega a la hora que elijas.",
    cats: ["Ofertas", "Despensa", "Carnes", "Frutas y vegetales"],
    products: [
      { n: "Pollo entero", p: 390, c: "Carnes", i: "heart", u: "unidad", tag: "Oferta" }, { n: "Arroz (10 lb)", p: 420, c: "Despensa", i: "bag", u: "funda" },
      { n: "Leche (galón)", p: 285, c: "Despensa", i: "bottle", u: "galón" }, { n: "Guineos", p: 15, c: "Frutas y vegetales", i: "leaf", u: "unidad" },
      { n: "Aguacate", p: 60, c: "Frutas y vegetales", i: "leaf", u: "unidad", tag: "Oferta" }, { n: "Café (1 lb)", p: 340, c: "Despensa", i: "can", u: "paquete" },
      { n: "Carne molida", p: 245, c: "Carnes", i: "heart", u: "libra" }, { n: "Detergente", p: 310, c: "Ofertas", i: "box", u: "paquete", tag: "2x1" },
    ],
    delivery: { label: "Entrega hoy de 4:00 a 6:00 p. m.", fee: 150, eta: "hoy entre 4:00 y 6:00 p. m." }, pickup: "Recoger en el súper",
    pay: ["Tarjeta al recibir", "Transferencia", "Efectivo al recibir"],
    customer: { name: "Mariela", phone: "829-555-0190", address: "Gazcue, Santo Domingo" },
    owner: { orders: [["11:20 a. m.", "Rosa A.", 5120, "Preparando"], ["10:55 a. m.", "Familia Gómez", 8760, "En camino"], ["10:10 a. m.", "Pedro V.", 2390, "Entregado"]],
      low: [["Aguacate", "18 unidades"], ["Leche (galón)", "11"], ["Pollo entero", "9"]], top: [["Pollo entero", 95], ["Arroz (10 lb)", 80], ["Leche (galón)", 66]], sales: 112400, count: 26 },
    feat: ["Tus clientes llenan el carrito con ofertas", "Escogen la hora de entrega", "Tú ves los pedidos que hay que preparar"],
  },
  {
    type: "store", slug: "farmacia", name: "Farmacia Salud Total", place: "Ensanche Naco, Santo Domingo", hours: "Abierto 24 horas",
    kind_es: "Farmacia", kind_en: "Pharmacy",
    look: { bg: "#F1F7FB", ink: "#0E2A3B", soft: "#567080", line: "#D5E6F0", brand: "#0077B6", brandInk: "#fff", accent: "#00A896", tile: "#E1F0F8", head: `${fig}`, body: "font-sans" },
    title: ["Tu farmacia con pedidos y delivery a cualquier hora", "Your pharmacy with orders and delivery any time"],
    sub: ["Pide como si fueras un cliente, sube la receta si hace falta y mira cómo le llega a la farmacia.", "Order like a customer, add the prescription if needed and see how the pharmacy gets it."],
    meta: "Demo: pedidos de farmacia con foto de la receta, delivery y control de inventario.",
    want: "Quiero esto para mi farmacia", hook: "Tu farmacia despachando a las 2 de la mañana", hookSub: "Pedidos con receta y delivery desde el celular.",
    cats: ["Medicamentos", "Cuidado personal", "Bebés", "Vitaminas"],
    products: [
      { n: "Acetaminofén 500 mg", p: 95, c: "Medicamentos", i: "pill", u: "caja" }, { n: "Amoxicilina 500 mg", p: 380, c: "Medicamentos", i: "pill", u: "caja", tag: "Con receta" },
      { n: "Suero oral", p: 85, c: "Medicamentos", i: "bottle", u: "botella" }, { n: "Vitamina C", p: 450, c: "Vitaminas", i: "pill", u: "frasco" },
      { n: "Pañales talla 3", p: 890, c: "Bebés", i: "box", u: "paquete" }, { n: "Protector solar", p: 1150, c: "Cuidado personal", i: "drop", u: "tubo" },
      { n: "Alcohol 70%", p: 120, c: "Cuidado personal", i: "bottle", u: "botella" }, { n: "Termómetro digital", p: 650, c: "Bebés", i: "clock", u: "unidad" },
    ],
    delivery: { label: "Delivery en 30 minutos", fee: 100, eta: "en unos 30 minutos" }, pickup: "Recoger en la farmacia",
    pay: ["Efectivo al recibir", "Tarjeta al recibir", "Transferencia"],
    note: "Para los productos con receta, el farmacéutico revisa la foto antes de despachar.",
    customer: { name: "Andrés", phone: "809-555-0133", address: "Naco, calle Fantino Falco" },
    owner: { orders: [["2:14 a. m.", "Milagros T.", 1240, "En camino"], ["1:40 a. m.", "Héctor S.", 475, "Entregado"], ["12:55 a. m.", "Yarisa P.", 980, "Entregado"]],
      low: [["Suero oral", "6 botellas"], ["Amoxicilina 500 mg", "4 cajas"], ["Pañales talla 3", "5 paquetes"]], top: [["Acetaminofén 500 mg", 93], ["Suero oral", 70], ["Vitamina C", 58]], sales: 36780, count: 22 },
    feat: ["Tus clientes buscan el medicamento y ven el precio", "Mandan la receta y piden delivery", "Tú ves pedidos, recetas e inventario"],
  },
  {
    type: "store", slug: "perfumeria", name: "Aroma Perfumería", place: "Ágora Mall, Santo Domingo", hours: "Abierto hasta las 9:00 p. m.",
    kind_es: "Perfumería", kind_en: "Perfume store",
    look: { bg: "#14110F", ink: "#F5EDE3", soft: "#B9AC9C", line: "#2E2823", brand: "#C9A15A", brandInk: "#14110F", accent: "#C9A15A", tile: "#241F1B", head: "font-isd", body: "font-jost" },
    title: ["Tu perfumería vendiendo también por el celular", "Your perfume store selling on phones too"],
    sub: ["Escoge un perfume como si fueras un cliente, ponle envoltura de regalo y mira cómo le llega a la tienda.", "Pick a perfume like a customer, add gift wrap and see how the store gets it."],
    meta: "Demo: perfumería en línea con originales, envoltura de regalo, pedidos y apartados.",
    want: "Quiero esto para mi perfumería", hook: "Que tus perfumes se vendan solos", hookSub: "Catálogo elegante, regalo y entrega a domicilio.",
    cats: ["Para él", "Para ella", "Sets de regalo", "Splash"],
    products: [
      { n: "Bleu Intense 100 ml", p: 7900, c: "Para él", i: "bottle", u: "Original" }, { n: "Rose Noir 90 ml", p: 8450, c: "Para ella", i: "bottle", u: "Original" },
      { n: "Oud Royal 100 ml", p: 9900, c: "Para él", i: "bottle", u: "Original", tag: "Más vendido" }, { n: "Fleur de Soie 50 ml", p: 5600, c: "Para ella", i: "bottle", u: "Original" },
      { n: "Set Citrus (3 piezas)", p: 4800, c: "Sets de regalo", i: "bag", u: "Set" }, { n: "Body splash vainilla", p: 1250, c: "Splash", i: "drop", u: "250 ml" },
      { n: "Set Noche (2 piezas)", p: 6200, c: "Sets de regalo", i: "bag", u: "Set", tag: "Regalo" }, { n: "Splash coco", p: 1250, c: "Splash", i: "drop", u: "250 ml" },
    ],
    delivery: { label: "Entrega con envoltura de regalo", fee: 300, eta: "hoy en la tarde" }, pickup: "Recoger en la tienda",
    pay: ["Tarjeta", "Transferencia", "Apartar con el 30%"],
    customer: { name: "Gabriel", phone: "829-555-0158", address: "Piantini, Santo Domingo" },
    owner: { orders: [["12:10 p. m.", "Melissa V.", 9900, "Envolviendo"], ["11:30 a. m.", "Jean C.", 7900, "Enviado"], ["10:45 a. m.", "Laura F.", 6200, "Apartado"]],
      low: [["Oud Royal 100 ml", "2 unidades"], ["Rose Noir 90 ml", "3 unidades"], ["Set Noche", "4 sets"]], top: [["Oud Royal 100 ml", 90], ["Bleu Intense 100 ml", 76], ["Set Citrus", 52]], sales: 64300, count: 8 },
    feat: ["Tus clientes ven cada perfume con su precio", "Piden con envoltura de regalo o apartan", "Tú ves pedidos, apartados y el inventario"],
  },
  {
    type: "store", slug: "repuestos", name: "Repuestos El Pistón", place: "Av. Kennedy, Santo Domingo", hours: "Abierto hasta las 6:00 p. m.",
    kind_es: "Tienda de repuestos", kind_en: "Auto parts store",
    look: { bg: "#EEF0F3", ink: "#14181F", soft: "#5D6573", line: "#D5DAE1", brand: "#FFC300", brandInk: "#14181F", accent: "#14181F", tile: "#E1E5EB", head: "font-arch-wide font-extrabold uppercase", body: "font-arch", upper: true },
    title: ["Que tus clientes encuentren la pieza por su carro", "Let customers find the part for their car"],
    sub: ["Busca una pieza por el carro como si fueras un mecánico y mira cómo le llega el pedido a la tienda.", "Find a part by car like a mechanic would and see how the store gets the order."],
    meta: "Demo: tienda de repuestos con búsqueda por vehículo, pedidos con mensajero e inventario.",
    want: "Quiero esto para mi tienda de repuestos", hook: "La pieza correcta, sin llamar a preguntar", hookSub: "Busca por el carro y pide con mensajero.",
    cats: ["Toyota Corolla 2015", "Frenos", "Motor", "Suspensión"],
    products: [
      { n: "Pastillas de freno delanteras", p: 1850, c: "Frenos", i: "gear", u: "juego", tag: "Le sirve" }, { n: "Filtro de aceite", p: 350, c: "Motor", i: "can", u: "unidad", tag: "Le sirve" },
      { n: "Aceite 5W-30 (4 qt)", p: 1650, c: "Motor", i: "bottle", u: "galón" }, { n: "Bujías (juego de 4)", p: 1200, c: "Motor", i: "bolt", u: "juego", tag: "Le sirve" },
      { n: "Amortiguador delantero", p: 3900, c: "Suspensión", i: "wrench", u: "unidad" }, { n: "Discos de freno", p: 2950, c: "Frenos", i: "gear", u: "par" },
      { n: "Correa del alternador", p: 890, c: "Motor", i: "tool", u: "unidad" }, { n: "Rótula", p: 1350, c: "Suspensión", i: "wrench", u: "unidad" },
    ],
    delivery: { label: "Mensajero al taller", fee: 200, eta: "en 1 hora" }, pickup: "Recoger en mostrador",
    pay: ["Efectivo al recibir", "Transferencia", "Crédito de taller"],
    customer: { name: "Taller Hermanos Cruz", phone: "809-555-0177", address: "Herrera, calle Principal" },
    owner: { orders: [["9:50 a. m.", "Taller El Rápido", 6400, "En camino"], ["9:20 a. m.", "Francis D.", 1850, "Entregado"], ["8:45 a. m.", "Auto Servicio Luz", 9300, "Entregado"]],
      low: [["Pastillas de freno (Corolla)", "3 juegos"], ["Filtro de aceite", "8 unidades"], ["Bujías", "5 juegos"]], top: [["Filtro de aceite", 94], ["Pastillas de freno", 81], ["Aceite 5W-30", 69]], sales: 58900, count: 14 },
    feat: ["Buscan la pieza por el carro", "Piden con mensajero al taller", "Tú ves pedidos e inventario por pieza"],
  },
  {
    type: "store", slug: "distribuidora", name: "Distribuidora Del Caribe", place: "Zona industrial de Herrera", hours: "Rutas de lunes a sábado",
    kind_es: "Distribuidora", kind_en: "Distributor",
    look: { bg: "#EEF2F7", ink: "#0B1F33", soft: "#56677A", line: "#D3DDE8", brand: "#0B4F8A", brandInk: "#fff", accent: "#E4572E", tile: "#DFE8F2", head: "font-arch-wide font-extrabold uppercase", body: "font-arch", upper: true },
    title: ["Tus vendedores toman pedidos en la ruta desde el celular", "Your reps take orders on the route from their phone"],
    sub: ["Toma un pedido como si fueras el vendedor en un colmado y mira cómo le llega al almacén para despacharlo.", "Take an order like a rep at a corner store and see how the warehouse gets it."],
    meta: "Demo: preventa de distribuidora con pedidos en ruta, crédito por cliente, despacho y metas de vendedores.",
    want: "Quiero esto para mi distribuidora", hook: "Se acabaron los pedidos en papel", hookSub: "El vendedor toma el pedido en la ruta y el almacén lo ve al momento.",
    cats: ["Bebidas", "Snacks", "Despensa", "Limpieza"],
    products: [
      { n: "Refresco 2 L (caja de 8)", p: 840, c: "Bebidas", i: "box", u: "caja" }, { n: "Agua 500 ml (paquete 24)", p: 360, c: "Bebidas", i: "box", u: "paquete" },
      { n: "Malta (caja de 24)", p: 1150, c: "Bebidas", i: "can", u: "caja" }, { n: "Galletas (caja de 30)", p: 690, c: "Snacks", i: "box", u: "caja" },
      { n: "Papitas (caja de 40)", p: 980, c: "Snacks", i: "bag", u: "caja", tag: "Oferta" }, { n: "Arroz (saco 125 lb)", p: 4300, c: "Despensa", i: "bag", u: "saco" },
      { n: "Aceite (caja de 12)", p: 2350, c: "Despensa", i: "bottle", u: "caja" }, { n: "Detergente (caja de 20)", p: 1450, c: "Limpieza", i: "box", u: "caja" },
    ],
    delivery: { label: "Despacho en la ruta de mañana", fee: 0, eta: "mañana en la ruta de la mañana" }, pickup: "Lo recoge en el almacén",
    pay: ["Crédito 15 días", "Efectivo al entregar", "Transferencia"],
    b2b: { buyer: "Colmado Hermanos Díaz", terms: "Crédito 15 días · límite RD$60,000" },
    customer: { name: "Colmado Hermanos Díaz", phone: "809-555-0110", address: "Los Mina, calle 3" },
    owner: { orders: [["10:30 a. m.", "Súper Colmado Luz (ruta 2)", 14600, "Por despachar"], ["10:02 a. m.", "Colmado El Primo (ruta 1)", 8900, "Por despachar"], ["9:15 a. m.", "Mini Market Ana (ruta 3)", 21300, "Despachado"]],
      low: [["Malta (caja de 24)", "12 cajas"], ["Papitas (caja de 40)", "8 cajas"], ["Aceite (caja de 12)", "15 cajas"]], top: [["Refresco 2 L", 96], ["Agua 500 ml", 84], ["Malta", 70]], sales: 286400, count: 31 },
    feat: ["El vendedor toma el pedido en el negocio", "Con el crédito y el límite de cada cliente", "El almacén lo ve y lo despacha en la ruta"],
  },
  {
    type: "store", slug: "tienda-de-celulares", name: "Cell Center RD", place: "Av. 27 de Febrero, Santo Domingo", hours: "Abierto hasta las 8:00 p. m.",
    kind_es: "Tienda de celulares", kind_en: "Phone store",
    look: { bg: "#0D0F14", ink: "#F3F5F9", soft: "#9AA3B2", line: "#222734", brand: "#3D7BFF", brandInk: "#fff", accent: "#00D18F", tile: "#181C25", head: `${fig}`, body: "font-sans" },
    title: ["Tu tienda de celulares vendiendo y reparando en línea", "Your phone store selling and repairing online"],
    sub: ["Escoge un celular como si fueras un cliente, ponle el pago en cuotas y mira cómo le llega a la tienda.", "Pick a phone like a customer, choose installments and see how the store gets it."],
    meta: "Demo: tienda de celulares en línea con garantía, pago en cuotas, reparaciones y control de inventario por IMEI.",
    want: "Quiero esto para mi tienda", hook: "Vende celulares y accesorios sin estar en el mostrador", hookSub: "Catálogo con garantía, cuotas y entrega.",
    cats: ["Celulares", "Accesorios", "Reparación", "Usados"],
    products: [
      { n: "iPhone 15 128 GB", p: 52900, c: "Celulares", i: "phone", u: "Nuevo", tag: "Garantía 1 año" }, { n: "Galaxy A55", p: 21900, c: "Celulares", i: "phone", u: "Nuevo" },
      { n: "Redmi Note 13", p: 13500, c: "Celulares", i: "phone", u: "Nuevo", tag: "Oferta" }, { n: "iPhone 13 (usado)", p: 26900, c: "Usados", i: "phone", u: "Batería 89%" },
      { n: "Cargador rápido 20W", p: 1200, c: "Accesorios", i: "plug", u: "unidad" }, { n: "Audífonos inalámbricos", p: 2450, c: "Accesorios", i: "watch", u: "unidad" },
      { n: "Cambio de pantalla", p: 4500, c: "Reparación", i: "tool", u: "desde" }, { n: "Cambio de batería", p: 2200, c: "Reparación", i: "bolt", u: "desde" },
    ],
    delivery: { label: "Entrega a domicilio", fee: 250, eta: "hoy antes de las 7:00 p. m." }, pickup: "Recoger en la tienda",
    pay: ["Tarjeta en 6 cuotas", "Transferencia", "Efectivo al recibir"],
    customer: { name: "Kelvin", phone: "849-555-0102", address: "Los Prados, Santo Domingo" },
    owner: { orders: [["1:20 p. m.", "Johanna P.", 21900, "Preparando"], ["12:45 p. m.", "Reparación · Luis T.", 4500, "En taller"], ["11:50 a. m.", "Diego M.", 54100, "Entregado"]],
      low: [["iPhone 15 128 GB", "2 unidades"], ["Cargador rápido 20W", "6 unidades"], ["Galaxy A55", "3 unidades"]], top: [["Redmi Note 13", 88], ["Cargador rápido 20W", 75], ["Galaxy A55", 63]], sales: 133600, count: 12 },
    feat: ["Tus clientes ven cada celular con garantía", "Pagan en cuotas o al recibir", "Tú ves ventas, reparaciones e inventario"],
  },
  {
    type: "book", slug: "taller-mecanico", name: "Taller Autofix", place: "Av. Charles de Gaulle, Santo Domingo Este", hours: "Abierto hasta las 6:00 p. m.",
    kind_es: "Taller mecánico", kind_en: "Auto repair shop",
    look: { bg: "#F0F1EE", ink: "#151815", soft: "#5F655E", line: "#D9DCD5", brand: "#E63946", brandInk: "#fff", accent: "#151815", tile: "#E4E7E1", head: "font-bb font-black uppercase", body: "font-barlow", upper: true },
    title: ["Tus clientes agendan el carro y saben cuándo está listo", "Customers book their car and know when it's ready"],
    sub: ["Agenda un servicio como si fueras un cliente y mira cómo entra la orden de trabajo al taller.", "Book a service like a customer and see how the work order reaches the shop."],
    meta: "Demo: taller mecánico con citas en línea, órdenes de trabajo, estado del vehículo y aviso por WhatsApp.",
    want: "Quiero esto para mi taller", hook: "¿Tus clientes llaman para preguntar si el carro está listo?", hookSub: "Citas en línea y aviso por WhatsApp cuando esté listo.",
    q1: "¿Qué le hacemos a tu vehículo?",
    items: [
      { n: "Cambio de aceite y filtro", p: 2500, meta: "45 min", i: "drop" }, { n: "Frenos (revisión y pastillas)", p: 3800, meta: "1 h 30 min", i: "gear" },
      { n: "Diagnóstico con escáner", p: 1500, meta: "40 min", i: "bolt", tag: "Recomendado" }, { n: "Alineación y balanceo", p: 2200, meta: "1 h", i: "car" },
      { n: "Aire acondicionado", p: 3500, meta: "2 h", i: "clock" },
    ],
    mode: "slots", times: [480, 540, 600, 660, 780, 840, 900, 960],
    q2: "Tu vehículo", extras: [{ n: "Lavado de cortesía", p: 0 }, { n: "Buscar y llevar el carro", p: 600 }],
    customer: { name: "Carlos", phone: "809-555-0185", extraLabel: "Vehículo", extra: "Toyota Corolla 2015 · A123456" },
    done: "¡Tu cita está lista!", wa: "Hola {n}, tu cita en Taller Autofix quedó para {d} a las {t}: {i}. Te avisamos por aquí cuando tu vehículo esté listo.",
    owner: {
      kpis: [["Vehículos en el taller", "7"], ["Listos para entregar", "2"], ["Citas hoy", "9"], ["Facturado hoy", "RD$38,400"]],
      listTitle: "Órdenes de trabajo", rows: [["8:00 a. m.", "Honda Civic 2018", "Frenos", "En proceso"], ["9:00 a. m.", "Hyundai Tucson 2020", "Diagnóstico", "Esperando pieza"], ["10:00 a. m.", "Kia Picanto 2019", "Cambio de aceite", "Listo"]],
      sideTitle: "WhatsApp automático", side: [["\"Tu Kia Picanto está listo\" enviado", "hace 5 min", "ok"], ["Presupuesto de frenos aprobado por el cliente", "hace 20 min", "info"], ["Recordatorio de mantenimiento a 14 clientes", "hoy", "ok"]],
    },
    feat: ["Agendan el servicio y la hora", "Entra la orden de trabajo al taller", "Les avisa por WhatsApp cuando está listo"],
  },
  {
    type: "book", slug: "gimnasio", name: "Iron Fit Gym", place: "Arroyo Hondo, Santo Domingo", hours: "Abierto de 5:00 a. m. a 11:00 p. m.",
    kind_es: "Gimnasio", kind_en: "Gym",
    look: { bg: "#0E0E10", ink: "#F4F4F5", soft: "#A1A1AA", line: "#26262B", brand: "#C6FF00", brandInk: "#0E0E10", accent: "#C6FF00", tile: "#1A1A1E", head: "font-arch-wide font-extrabold uppercase", body: "font-arch", upper: true },
    title: ["Tu gimnasio con membresías, clases y entrada con QR", "Your gym with memberships, classes and QR check-in"],
    sub: ["Inscríbete como si fueras un nuevo miembro, reserva una clase y mira cómo lo ve el gimnasio.", "Sign up like a new member, book a class and see what the gym sees."],
    meta: "Demo: gimnasio con membresías en línea, reserva de clases, carnet con QR y control de vencimientos.",
    want: "Quiero esto para mi gimnasio", hook: "Membresías que se cobran y se renuevan solas", hookSub: "Planes, clases con cupo y entrada con QR.",
    q1: "Escoge tu plan",
    items: [
      { n: "Plan mensual", p: 2500, meta: "Acceso libre + 8 clases", i: "dumbbell" }, { n: "Plan trimestral", p: 6600, meta: "Ahorras RD$900", i: "dumbbell", tag: "Más popular" },
      { n: "Plan anual", p: 24000, meta: "Clases ilimitadas", i: "star" }, { n: "Pase de un día", p: 400, meta: "Para probar", i: "clock" },
    ],
    mode: "classes", times: [360, 420, 1080, 1140, 1200],
    q2: "Reserva tu primera clase", extras: [{ n: "Evaluación con entrenador", p: 0 }, { n: "Toalla y locker", p: 300 }],
    customer: { name: "Nathalie", phone: "829-555-0149", extraLabel: "Objetivo", extra: "Bajar de peso y tonificar" },
    done: "¡Bienvenida a Iron Fit!", wa: "Hola {n}, tu {i} en Iron Fit Gym está activo. Tu clase quedó para {d} a las {t}. Muestra tu QR en la entrada.",
    qr: "Carnet de miembro",
    owner: {
      kpis: [["Miembros activos", "412"], ["Entradas hoy", "138"], ["Vencen esta semana", "23"], ["Cobrado este mes", "RD$684,000"]],
      listTitle: "Clases de hoy", rows: [["6:00 a. m.", "Spinning", "18/20 cupos", "Casi lleno"], ["7:00 a. m.", "Funcional", "12/16 cupos", "Abierta"], ["6:00 p. m.", "Crossfit", "16/16 cupos", "Lleno"]],
      sideTitle: "Membresías por vencer", side: [["Luis M. · mensual", "vence mañana", "warn"], ["Carolina S. · trimestral", "renovó sola", "ok"], ["Recordatorio de pago a 23 miembros", "enviado hoy", "info"]],
    },
    feat: ["Escogen su plan y pagan en línea", "Reservan clases con cupo", "Entran con su QR y tú controlas los vencimientos"],
  },
  {
    type: "book", slug: "rent-a-car", name: "Isla Rent a Car", place: "Frente al aeropuerto de Punta Cana", hours: "Abierto las 24 horas",
    kind_es: "Rent a car", kind_en: "Car rental",
    look: { bg: "#F3F7FA", ink: "#0B2239", soft: "#5A6E82", line: "#D8E3EC", brand: "#0096C7", brandInk: "#fff", accent: "#FFB703", tile: "#E3EFF6", head: `${fig}`, body: "font-sans" },
    title: ["Tus clientes reservan el carro antes de aterrizar", "Customers book the car before they land"],
    sub: ["Reserva un vehículo como si fueras un turista, escoge los días y mira cómo lo ve la rent a car.", "Book a vehicle like a tourist, pick the days and see what the rental company sees."],
    meta: "Demo: rent a car con reservas en línea por días, depósito, extras y control de la flota.",
    want: "Quiero esto para mi rent a car", hook: "Tu flota reservada hasta cuando duermes", hookSub: "Reservas por días con depósito y la flota al día.",
    q1: "Escoge tu vehículo",
    items: [
      { n: "Kia Picanto", p: 1900, meta: "Económico · 4 pasajeros · automático", i: "car" }, { n: "Hyundai Accent", p: 2500, meta: "Sedán · 5 pasajeros · automático", i: "car", tag: "Más rentado" },
      { n: "Toyota RAV4", p: 4200, meta: "SUV · 5 pasajeros · automático", i: "car" }, { n: "Hyundai H1", p: 6500, meta: "Van · 12 pasajeros", i: "truck" },
    ],
    mode: "days", times: [], perDay: true, deposit: 5000,
    q2: "Extras", extras: [{ n: "Seguro full", p: 900 }, { n: "Silla de bebé", p: 300 }, { n: "Entrega en el aeropuerto", p: 0 }],
    customer: { name: "Michael", phone: "+1 555 0142", extraLabel: "Vuelo", extra: "JetBlue B6 1234 · 2:15 p. m." },
    done: "¡Tu carro está reservado!", wa: "Hola {n}, tu {i} está reservado desde {d}. Te esperamos en el aeropuerto con el carro listo. Depósito recibido.",
    owner: {
      kpis: [["Flota disponible", "9 de 24"], ["Salidas hoy", "6"], ["Devoluciones hoy", "4"], ["Reservado este mes", "RD$512,000"]],
      listTitle: "Salidas y devoluciones de hoy", rows: [["9:00 a. m.", "Hyundai Accent · A452318", "Salida · aeropuerto", "Listo"], ["11:30 a. m.", "Toyota RAV4 · G210993", "Devolución", "En camino"], ["2:15 p. m.", "Kia Picanto · A118276", "Salida · aeropuerto", "Lavando"]],
      sideTitle: "Estado de la flota", side: [["Hyundai Accent", "3 disponibles", "ok"], ["Toyota RAV4", "1 disponible", "warn"], ["Mantenimiento: Kia Picanto A099812", "cambio de aceite", "info"]],
    },
    feat: ["Escogen el carro y los días", "Agregan extras y dejan el depósito", "Tú ves la flota, salidas y devoluciones"],
  },
];

export const DEMO12_SLUGS = DEMOS12.map(d => d.slug);
export const getDemo12 = (slug: string) => DEMOS12.find(d => d.slug === slug);
