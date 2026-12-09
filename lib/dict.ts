export type Lang = "es" | "en";

export const WHATSAPP = "18498620269";
export const WHATSAPP_LABEL = "+1 (849) 862-0269";

const es = {
  nav: { services: "Servicios", agents: "Agentes IA", flows: "Automatizaciones", demos: "Demos", projects: "Proyectos", contact: "Contacto", cta: "Escríbenos" },
  hero: {
    title1: "Tecnología que hace crecer",
    rotate: ["tu barbería", "tu salón", "tus préstamos", "tu tienda", "tu negocio"],
    sub: "Páginas web, sistemas a la medida y agentes de inteligencia artificial que atienden a tus clientes mientras tú trabajas. Hechos en RD para negocios de RD, Estados Unidos y España.",
    primary: "Escríbenos por WhatsApp",
    secondary: "Ver un sistema funcionando",
    bit: ["¡Hola! Soy Bit", "Respondo a las 3 AM", "Agendo tus citas", "Cobro por ti"],
  },
  services: {
    title: "Lo que construimos",
    sub: "Cada negocio funciona distinto. Por eso no vendemos plantillas: hacemos el sistema que tu negocio necesita.",
    items: [
      ["web", "Páginas web", "Rápidas, bonitas y con tu WhatsApp a un toque. Con pedidos en línea y reservas si los necesitas."],
      ["barber", "Barberías", "Citas en línea, recordatorios automáticos y tarjeta de sellos con QR para que tus clientes vuelvan."],
      ["salon", "Salones de belleza", "La agenda de todas tus estilistas en una pantalla, con confirmación automática de cada cita."],
      ["loan", "Préstamos", "Cuotas e intereses calculados solos, alerta de atrasos y recordatorios de pago por WhatsApp."],
      ["ai", "Agentes de IA", "Contestan en WhatsApp e Instagram de día y de noche, agendan y te pasan lo importante."],
      ["invoice", "Facturación e-CF", "Emite tus comprobantes electrónicos sin complicarte y mira tus ventas en vivo."],
    ],
  },
  agent: {
    title: "Un empleado que contesta a las 3 de la mañana",
    sub: "Tu agente aprende tus precios, horarios y servicios. Responde al instante, agenda citas y cuando algo es importante te lo pasa a ti.",
    points: ["Responde en segundos, de día y de noche", "Agenda citas y toma pedidos", "Te avisa de ventas grandes y quejas", "Habla español e inglés"],
    chat: [
      ["in", "Hola, ¿cuánto cuesta el corte?"],
      ["out", "¡Hola! El corte es RD$ 500 y abrimos de 9 AM a 7 PM. ¿Te reservo un turno?"],
      ["in", "Sí, mañana a las 10"],
      ["out", "Listo ✅ Te reservé mañana a las 10:00 AM. Te mando un recordatorio antes."],
      ["in", "Quiero 50 unidades para mi empresa"],
      ["out", "¡Excelente! Le paso tu pedido al dueño ahora mismo 🔔"],
    ],
    alert: "Venta grande: pedido de 50 unidades",
    online: "en línea", typing: "escribiendo...", business: "Tu negocio", agent: "Agente IA",
  },
  flow: {
    title: "Así trabaja una automatización por dentro",
    sub: "Este es un flujo real de cómo atendemos un mensaje de WhatsApp. Cada paso se ejecuta solo, en segundos.",
    run: "Ejecutar flujo", running: "Ejecutando…", done: "Listo en 2.4 s",
    nodes: {
      trigger: ["Nuevo mensaje", "WhatsApp"],
      agent: ["Agente IA", "Entiende y responde"],
      model: ["Modelo", "IA"], memory: ["Memoria", "Historial"], tools: ["Herramientas", "Agenda · Precios"],
      check: ["¿Venta grande?", "Si pasa de RD$ 20,000"],
      save: ["Guardar cliente", "Base de datos"],
      owner: ["Avisar al dueño", "Notificación"],
      reply: ["Responder", "WhatsApp"],
    },
    yes: "sí", no: "no", item: "1 mensaje",
  },
  stack: {
    title: "Cómo lo construimos",
    sub: "Las mismas herramientas que usan las startups más rápidas del mundo, aplicadas a tu negocio.",
    items: [["Next.js", "Webs que cargan en menos de un segundo y aparecen en Google."], ["Vercel", "Tu sistema publicado en todo el mundo en segundos."], ["IA", "Agentes que entienden a tus clientes como una persona."]],
    deploy: ["Construyendo…", "Subiendo a la nube…", "Tu sistema está en vivo 🚀"],
  },
  demos: {
    title: "Pruébalos como si fueran tuyos",
    sub: "Cada demo funciona de verdad: haz una cita, cobra un préstamo o emite una factura, y mira lo que ve el dueño al instante.",
    try: "Probar la demo", more: "Más demos por tipo de negocio", moreSub: "Tiendas, servicios y reservas: cada una funciona de verdad.",
    items: [
      ["Barbería", "Tus clientes reservan solos", "Citas en línea, recordatorio por WhatsApp y tarjeta de sellos."],
      ["Salón de belleza", "Reservas con depósito", "Varias estilistas, servicios combinados y la ficha de cada clienta."],
      ["Préstamos", "Cobros desde la calle", "Tus cobradores registran los pagos y tú ves la cartera y la mora al momento."],
      ["Facturación e-CF", "Factura desde el celular", "Comprobantes electrónicos, ITBIS, reportes 606 y 607 e inventario."],
    ],
  },
  projects: {
    title: "Proyectos reales",
    sub: "Negocios de RD y Estados Unidos que ya venden con su web. Toca cualquiera para verla en vivo.",
    live: "Ver en vivo",
    items: [
      { kind: "Salón de belleza en Santo Domingo", desc: "Reservas en línea, servicios con precios y la galería del salón." },
      { kind: "Pagos y puntos de venta en Rochester, Nueva York", desc: "Web corporativa en inglés con sus soluciones POS y la solicitud para clientes nuevos." },
      { kind: "Jardinería y paisajismo en St. Petersburg, Florida", desc: "Sus servicios y un formulario para pedir cotización gratis." },
      { kind: "Restaurante con delivery en República Dominicana", desc: "El menú completo y pedidos directo por WhatsApp desde cada plato." },
      { kind: "Portal inmobiliario en República Dominicana", desc: "Propiedades para comprar y alquilar, mapa, proyectos nuevos y calculadora de hipoteca." },
    ],
  },
  videos: { title: "Mira nuestros videos" },
  process: {
    title: "De la idea a tu sistema funcionando",
    steps: [["Hablamos", "Nos cuentas cómo funciona tu negocio y qué te quita tiempo."], ["Te mostramos una demo", "Ves cómo quedaría antes de pagar por construirlo."], ["Lo construimos", "Desarrollamos y probamos todo contigo."], ["Lo lanzamos", "Lo publicamos y te acompañamos después."]],
  },
  contact: {
    title: "¿Hablamos de tu negocio?",
    sub: "Déjanos tus datos y te escribimos hoy mismo. O escríbenos directo por WhatsApp.",
    name: "Tu nombre", phone: "WhatsApp o teléfono", email: "Correo (opcional)", business: "Nombre de tu negocio",
    service: "¿Qué necesitas?", message: "Cuéntanos un poco", send: "Enviar mensaje", sending: "Enviando…",
    ok: "Mensaje enviado. Te escribimos muy pronto.", err: "No se pudo enviar. Escríbenos por WhatsApp.",
    options: ["Página web", "Sistema para mi negocio", "Agente de IA", "Facturación e-CF", "Otro"],
  },
  footer: { privacy: "Política de privacidad", role: "CEO y fundador", rights: "Todos los derechos reservados.", tagline: "Webs, sistemas y agentes de IA para negocios que quieren crecer." },
  bit: {
    open: "Hablar con Bit", hint: "¿Tienes un negocio? Pregúntame 👋", hideHint: "Ocultar",
    title: "Bit", sub: "Asistente virtual",
    hello: "¡Hola! Soy Bit 👋 Te ayudo con páginas web, sistemas y agentes de IA para tu negocio. ¿Qué tipo de negocio tienes?",
    chips: ["¿Cuánto cuesta una página web?", "Quiero un sistema para mi negocio", "¿Qué hace un agente de IA?"],
    placeholder: "Escribe tu pregunta…", send: "Enviar", close: "Cerrar chat", reset: "Empezar de nuevo",
    human: "¿Prefieres hablar con una persona?", wa: "Escríbenos por WhatsApp", typing: "Bit está escribiendo",
    error: "Uy, no pude responder ahora 😅 Intenta de nuevo o escríbenos por WhatsApp.",
  },
};

const en: typeof es = {
  nav: { services: "Services", agents: "AI Agents", flows: "Automations", demos: "Demos", projects: "Projects", contact: "Contact", cta: "Message us" },
  hero: {
    title1: "Technology that grows",
    rotate: ["your barbershop", "your salon", "your lending", "your store", "your business"],
    sub: "Websites, custom systems and AI agents that serve your customers while you work. Built for businesses in the Dominican Republic, the US and Spain.",
    primary: "Message us on WhatsApp",
    secondary: "See a system working",
    bit: ["Hi! I'm Bit", "I reply at 3 AM", "I book your appointments", "I collect for you"],
  },
  services: {
    title: "What we build",
    sub: "Every business runs differently. So we don't sell templates: we build the system your business needs.",
    items: [
      ["web", "Websites", "Fast, beautiful, with WhatsApp one tap away. Online orders and bookings when you need them."],
      ["barber", "Barbershops", "Online booking, automatic reminders and a QR stamp card that brings customers back."],
      ["salon", "Beauty salons", "Every stylist's calendar on one screen, with automatic confirmation for each appointment."],
      ["loan", "Lending", "Payments and interest calculated for you, late alerts and payment reminders on WhatsApp."],
      ["ai", "AI agents", "Answer on WhatsApp and Instagram day and night, book appointments and pass you what matters."],
      ["invoice", "E-invoicing (e-CF)", "Issue electronic invoices with ease and watch your sales live."],
    ],
  },
  agent: {
    title: "An employee who answers at 3 AM",
    sub: "Your agent learns your prices, hours and services. It replies instantly, books appointments and sends the important stuff to you.",
    points: ["Replies in seconds, day and night", "Books appointments and takes orders", "Alerts you about big sales and complaints", "Speaks English and Spanish"],
    chat: [
      ["in", "Hi, how much is a haircut?"],
      ["out", "Hi! A haircut is $25 and we're open 9 AM to 7 PM. Want me to book you?"],
      ["in", "Yes, tomorrow at 10"],
      ["out", "Done ✅ You're booked tomorrow at 10:00 AM. I'll send you a reminder."],
      ["in", "I need 50 units for my company"],
      ["out", "Great! I'm sending your order to the owner right now 🔔"],
    ],
    alert: "Big sale: order for 50 units",
    online: "online", typing: "typing...", business: "Your business", agent: "AI agent",
  },
  flow: {
    title: "What an automation looks like inside",
    sub: "This is a real flow of how we handle a WhatsApp message. Every step runs on its own, in seconds.",
    run: "Run workflow", running: "Running…", done: "Done in 2.4 s",
    nodes: {
      trigger: ["New message", "WhatsApp"],
      agent: ["AI agent", "Understands and replies"],
      model: ["Model", "AI"], memory: ["Memory", "History"], tools: ["Tools", "Calendar · Prices"],
      check: ["Big sale?", "Over $1,000"],
      save: ["Save customer", "Database"],
      owner: ["Notify owner", "Notification"],
      reply: ["Reply", "WhatsApp"],
    },
    yes: "true", no: "false", item: "1 item",
  },
  stack: {
    title: "How we build",
    sub: "The same tools the fastest startups in the world use, applied to your business.",
    items: [["Next.js", "Sites that load in under a second and show up on Google."], ["Vercel", "Your system live worldwide in seconds."], ["AI", "Agents that understand your customers like a person."]],
    deploy: ["Building…", "Uploading to the cloud…", "Your system is live 🚀"],
  },
  demos: {
    title: "Try them as if they were yours",
    sub: "Every demo really works: book an appointment, collect a loan payment or issue an invoice, and see what the owner sees right away.",
    try: "Try the demo", more: "More demos by type of business", moreSub: "Stores, services and bookings: each one really works.",
    items: [
      ["Barbershop", "Your clients book on their own", "Online booking, WhatsApp reminders and a stamp card."],
      ["Beauty salon", "Bookings with a deposit", "Several stylists, combined services and a card for each client."],
      ["Lending", "Collections from the street", "Your collectors record payments and you see the portfolio and late payments right away."],
      ["e-CF invoicing", "Invoice from your phone", "Dominican electronic receipts, sales tax, 606 and 607 reports, and stock."],
    ],
  },
  projects: {
    title: "Real projects",
    sub: "Businesses in the DR and the US already selling with their website. Tap any of them to see it live.",
    live: "See it live",
    items: [
      { kind: "Beauty salon in Santo Domingo", desc: "Online booking, services with prices and the salon gallery." },
      { kind: "Payments and point of sale in Rochester, New York", desc: "Corporate site with their POS solutions and the new-client application." },
      { kind: "Lawn care and landscaping in St. Petersburg, Florida", desc: "Their services and a form to request a free estimate." },
      { kind: "Restaurant with delivery in the Dominican Republic", desc: "The full menu, with orders sent straight to WhatsApp from every dish." },
      { kind: "Real estate portal in the Dominican Republic", desc: "Homes to buy and rent, a map, new developments and a mortgage calculator." },
    ],
  },
  videos: { title: "Watch our videos" },
  process: {
    title: "From idea to a working system",
    steps: [["We talk", "You tell us how your business works and what eats your time."], ["We show you a demo", "You see how it would look before paying to build it."], ["We build it", "We develop and test everything with you."], ["We launch it", "We go live and keep supporting you."]],
  },
  contact: {
    title: "Let's talk about your business",
    sub: "Leave your details and we'll reach out today. Or message us directly on WhatsApp.",
    name: "Your name", phone: "WhatsApp or phone", email: "Email (optional)", business: "Business name",
    service: "What do you need?", message: "Tell us a bit more", send: "Send message", sending: "Sending…",
    ok: "Message sent. We'll reach out very soon.", err: "Couldn't send. Message us on WhatsApp.",
    options: ["Website", "System for my business", "AI agent", "E-invoicing", "Other"],
  },
  footer: { privacy: "Privacy policy", role: "CEO and founder", rights: "All rights reserved.", tagline: "Websites, systems and AI agents for businesses that want to grow." },
  bit: {
    open: "Chat with Bit", hint: "Got a business? Ask me 👋", hideHint: "Hide",
    title: "Bit", sub: "Virtual assistant",
    hello: "Hi! I'm Bit 👋 I can help with websites, systems and AI agents for your business. What kind of business do you have?",
    chips: ["How much is a website?", "I want a system for my business", "What does an AI agent do?"],
    placeholder: "Type your question…", send: "Send", close: "Close chat", reset: "Start over",
    human: "Prefer to talk to a person?", wa: "Message us on WhatsApp", typing: "Bit is typing",
    error: "Oops, I couldn't answer right now 😅 Try again or message us on WhatsApp.",
  },
};

export const dict = { es, en };
export type Dict = typeof es;
