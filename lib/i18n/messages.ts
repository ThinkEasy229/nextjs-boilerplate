import type { Locale } from "./config"

/**
 * Flat, namespaced translation strings. Keys use dot notation (e.g.
 * "nav.work") and are resolved by the `t()` helper. English is the source of
 * truth; any key missing from Spanish automatically falls back to English, so
 * partially-translated surfaces never show a raw key.
 *
 * To translate a new surface: add its English strings here under a new
 * namespace, add the Spanish equivalents to `es`, then call `t("namespace.key")`
 * in the component (server: `getT()`, client: `useT()`).
 */

export type Messages = Record<string, string>

const en: Messages = {
  // Language switcher
  "lang.label": "Language",
  "lang.english": "English",
  "lang.spanish": "Español",
  "lang.switchTo": "Switch language",

  // Common actions / labels shared across the whole app
  "common.getStarted": "Get started",
  "common.learnMore": "Learn more",
  "common.viewPricing": "View pricing",
  "common.contactUs": "Contact us",
  "common.startCampaign": "Start your campaign",
  "common.freeMockup": "Free mockup",
  "common.signIn": "Sign in",
  "common.signOut": "Sign out",
  "common.signUp": "Create account",
  "common.myAccount": "My account",
  "common.dashboard": "Dashboard",
  "common.menu": "Menu",
  "common.close": "Close",
  "common.save": "Save",
  "common.cancel": "Cancel",
  "common.submit": "Submit",
  "common.loading": "Loading…",
  "common.back": "Back",
  "common.next": "Next",
  "common.readMore": "Read more",

  // Primary navigation
  "nav.freeMockup": "Free Mockup",
  "nav.work": "Our Work",
  "nav.wrapLab": "Wrap Lab",
  "nav.billboardLab": "Billboard Lab",
  "nav.pricing": "Pricing",
  "nav.careers": "Careers",
  "nav.contact": "Contact",
  "nav.workspace": "Workspace",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",

  // Sitewide veterans hiring banner
  "promo.veterans": "NOW HIRING VETERANS — Brand Ambassador & in-house positions open.",
  "promo.veteransTail": "Your next mission starts here.",

  // Role labels (mirror lib/roles.ts ROLE_LABELS)
  "role.applicant": "Applicant",
  "role.client": "Client",
  "role.driver": "Brand Ambassador Driver",
  "role.employee": "Employee",
  "role.manager": "Sales Manager",
  "role.recruiter": "Recruiter",
  "role.design": "Design",
  "role.hr_admin": "HR Admin",
  "role.owner": "Owner",

  // Footer
  "footer.explore": "Explore",
  "footer.companyLegal": "Company & legal",
  "footer.privacy": "Privacy Policy",
  "footer.terms": "Terms of Service",
  "footer.refunds": "Refunds",
  "footer.allPolicies": "All policies",
  "footer.clientStaffSignIn": "Client & staff sign in",
  "footer.rights": "All rights reserved.",
  "footer.serviceArea": "Wraps local, billboards nationwide",

  // Home — hero
  "home.hero.badge": "Mobile Vehicle Advertising • Ambassador Campaigns • Billboard Advertising",
  "home.hero.title": "Own every mile of the road.",
  "home.hero.tagline": "Driving Brands Into View.",
  "home.hero.subtitle":
    "Think Easy Agency helps businesses reach local and regional audiences through branded ambassador vehicles and billboard advertising. Our mobile advertising network puts campaigns into everyday traffic and throughout the communities our clients want to reach — no company vehicles required.",
  "home.hero.ctaSeason": "Plan Your Campaign",
  "home.hero.ctaPricing": "Get a Free Mockup",
  "home.hero.locationBased": "Based in Camilla, Georgia",
  "home.hero.booking": "Booking through the fall season",

  // Home — intro / what we do
  "home.intro.eyebrow": "Who we are",
  "home.intro.title": "A mobile advertising agency built to get local brands seen.",
  "home.intro.body":
    "Think Easy Agency is an out-of-home advertising company in Camilla, Georgia. We turn everyday traffic into advertising space — wrapping ambassador-driven vehicles and booking billboards so your brand shows up across town, without buying a single sign or vehicle of your own.",
  "home.intro.point1.title": "Wrapped ambassador vehicles",
  "home.intro.point1.body":
    "Your brand rides on vehicles already driving the routes your customers live and shop on — no company fleet required.",
  "home.intro.point2.title": "Billboard advertising",
  "home.intro.point2.body":
    "Digital and traditional billboard placements — sourced, booked, and managed for you from one place.",
  "home.intro.point3.title": "Done-for-you campaigns",
  "home.intro.point3.body":
    "We handle the strategy, design, and installation. You approve a free mockup and watch the campaign roll out.",


  // Home — divisions
  "home.divisions.eyebrow": "What we do",
  "home.divisions.title": "Three ways to put your brand on the road.",
  "home.divisions.body":
    "We focus on out-of-home advertising, and only that. From branded ambassador vehicles carrying your campaign through everyday routes to a nationwide billboard flight, one team handles the strategy, design, and activation.",

  // Home — audiences
  "home.audiences.eyebrow": "Who we serve",
  "home.audiences.title": "Built for the organizations that need to be seen.",
  "home.audiences.body":
    "From campaign trails to car lots, Think Easy Agency puts your message on the move. We build outdoor and mobile campaigns for the industries where local visibility drives real results.",
  "home.audiences.notListed": "Not on the list? If your organization needs to reach a local market, we can build a campaign for it.",

  // Home — process
  "home.process.eyebrow": "How campaigns move",
  "home.process.title": "A clear process from idea to market.",
  "home.process.body": "Every engagement is scoped around the business objective—not a preset pile of services.",

  // Home — recruiting banner
  "home.recruiting.badge": "Now recruiting veterans",
  "home.recruiting.title": "Veterans Wanted · North Florida + South Georgia",
  "home.recruiting.body":
    "Brand Ambassador and in-house roles are open now. Veterans, transitioning service members, Guard/Reserve, and military spouses receive priority review.",
  "home.recruiting.cta": "View veteran opportunities",

  // Home — memorial hero
  "home.vets.hero.ribbon": "In honor of all who served",
  "home.vets.hero.title": "Your next mission starts here.",
  "home.vets.hero.subtitle":
    "You served our country with discipline, courage, and pride. Think Easy Agency is proud to welcome U.S. veterans as Brand Ambassadors and in-house team members. Your next mission is right here at home — across South Georgia and North Florida.",
  "home.vets.hero.ctaPositions": "View Open Positions",
  "home.vets.hero.ctaApply": "Apply Now",
  "home.vets.hero.priority": "Veteran applicants receive priority review.",
  "home.vets.hero.alt": "American flag with bald eagle illustration — Welcoming Veterans",

  // Home — Welcoming Veterans section
  "home.vets.title": "Welcoming Veterans",
  "home.vets.intro":
    "Some of the finest training in the world doesn't end when the uniform comes off — it transfers. Leadership. Discipline. Showing up on time, every time, ready to work as a team. That's exactly who we hire.",
  "home.vets.v1.title": "Leadership Under Pressure",
  "home.vets.v1.body": "Veterans know how to take charge of a route, a market, and a mission — and get it done.",
  "home.vets.v2.title": "Discipline & Reliability",
  "home.vets.v2.body": "On time. On mission. Every day. The standard you lived by is the standard we run on.",
  "home.vets.v3.title": "Team Above Self",
  "home.vets.v3.body": "Nobody serves alone, and nobody succeeds here alone either. We build crews, not just schedules.",
  "home.vets.field.title": "Brand Ambassadors (Field)",
  "home.vets.field.body":
    "Represent local brands on the road through our ambassador network — no company vehicle required. Built for people who like moving, meeting people, and owning their route.",
  "home.vets.field.cta": "See Ambassador Openings",
  "home.vets.team.title": "In-House Positions (Team)",
  "home.vets.team.body":
    "Operations, coordination, design support, and client work at the home office. Built for people who run the mission from base.",
  "home.vets.team.cta": "See In-House Openings",
  "home.vets.closing": "You served us. Now let us put your skills to work.",
  "home.vets.closingCta": "Start Your Application",
  "home.vets.emblemAlt": "Bald eagle emblem illustration — Welcoming Veterans",

  // Home — divisions cards
  "home.divisions.d1.eyebrow": "01 / Mobile Advertising",
  "home.divisions.d1.title": "Mobile Vehicle Advertising",
  "home.divisions.d1.body":
    "Put your brand on the road through our network of approved Brand Ambassador Drivers. Campaign vehicles carry professionally designed advertising wraps while operating throughout the communities, roadways, and business corridors you want to reach. Advertisers don't need to provide their own vehicles.",
  "home.divisions.d1.cta": "Explore Mobile Advertising",
  "home.divisions.d2.eyebrow": "02 / Billboards",
  "home.divisions.d2.title": "Billboard Advertising",
  "home.divisions.d2.body":
    "Put your brand in front of drivers, commuters, and customers throughout the markets that matter most. Think Easy helps businesses plan billboard campaigns built around visibility, location, brand recognition, and market reach.",
  "home.divisions.d2.cta": "Explore Billboard Advertising",
  "home.divisions.d3.eyebrow": "03 / Campaigns",
  "home.divisions.d3.title": "Campaign Strategy & Activation",
  "home.divisions.d3.body":
    "Bring vehicle advertising and billboard visibility together into one coordinated campaign. Think Easy helps growing businesses, regional brands, and multi-location companies create outdoor advertising strategies designed to stay visible across their markets.",
  "home.divisions.d3.cta": "Plan a Campaign",

  // Home — corporate fleet & billboard
  "home.corporate.fleet.title": "Put Your Brand on the Road.",
  "home.corporate.fleet.body":
    "Think Easy Agency activates branded advertising campaigns through our network of approved Brand Ambassador Drivers. Campaign vehicles carry professionally designed wraps or graphics while operating throughout the neighborhoods, shopping areas, and business corridors your customers travel every day. Advertisers don't need to provide their own vehicles — the ambassador network is part of our advertising inventory and campaign delivery.",
  "home.corporate.fleet.cta": "Plan a Mobile Campaign",
  "home.corporate.billboard.title": "Own More of Your Market.",
  "home.corporate.billboard.body":
    "Think Easy Agency helps businesses build billboard campaigns designed around the locations, audiences, and markets that matter most. From individual placements to multi-location campaigns, we help companies increase physical-world visibility and reinforce their brand where customers live, work, and travel.",
  "home.corporate.billboard.cta": "Plan a Billboard Campaign",

  // Home — audience cards
  "home.audiences.political.title": "Political campaigns",
  "home.audiences.political.body":
    "Name recognition that moves. Wrapped vehicles and billboards keep candidates visible across the districts that decide elections.",
  "home.audiences.government.title": "Government & public agencies",
  "home.audiences.government.body":
    "Public-service messaging, awareness drives, and civic announcements delivered to the neighborhoods that need to see them.",
  "home.audiences.dealership.title": "Car dealerships",
  "home.audiences.dealership.body":
    "Rolling inventory and high-impact signage that turn everyday traffic into showroom foot traffic and test drives.",
  "home.audiences.realestate.title": "Real estate",
  "home.audiences.realestate.body":
    "Neighborhood-level presence for brokerages and developments—wrapped vehicles and placements that mark your territory.",
  "home.audiences.events.title": "Events & nonprofits",
  "home.audiences.events.body":
    "Mobile billboards and activations that build a crowd, promote a cause, and put your event in front of the whole community.",
  "home.audiences.local.title": "Local businesses",
  "home.audiences.local.body":
    "Main-street visibility for restaurants, retail, and services—campaigns scaled to a single storefront or a growing footprint.",
  "home.audiences.imageAlt": "Think Easy Agency campaign work for {name}",

  // Home — process steps
  "home.process.step1.title": "Discover",
  "home.process.step1.body": "Clarify the audience, market, offer, and outcome before creative begins.",
  "home.process.step2.title": "Design",
  "home.process.step2.body": "Design the wrap, vehicle graphics, or billboard creative the campaign calls for.",
  "home.process.step3.title": "Activate",
  "home.process.step3.body": "Coordinate production, printing, installation, and billboard placement.",
  "home.process.step4.title": "Improve",
  "home.process.step4.body": "Review response, refine the message, and plan the next market move.",

  // Home — stat strip
  "home.stats.s1.value": "One lead",
  "home.stats.s1.label": "From strategy through activation",
  "home.stats.s2.value": "Three services",
  "home.stats.s2.label": "Wraps · Mobile · Billboards",
  "home.stats.s3.value": "Real-world reach",
  "home.stats.s3.label": "Outdoor and on the move",
  "home.stats.s4.value": "Flexible scope",
  "home.stats.s4.label": "Single projects to campaigns",

  // Home — audiences CTA
  "home.audiences.startCampaign": "Start your campaign",

  // Home — network advantage
  "home.network.eyebrow": "The network advantage",
  "home.network.title": "Campaign reach with a human presence.",
  "home.network.body":
    "Our Ambassador Network is designed to connect approved drivers and community-facing talent with real campaign opportunities—giving brands a more visible, local way to move through a market.",
  "home.network.exploreCta": "Explore the Ambassador Network",
  "home.network.wrapLabCta": "Open Wrap Lab",
  "home.network.imageAlt": "A professional brand ambassador beside a campaign vehicle",

  // Home — expansion
  "home.expansion.eyebrow": "Built to expand responsibly",
  "home.expansion.title": "Georgia based. Ready for the next market.",
  "home.expansion.body":
    "We scale through clear standards, trusted production partners, defined service areas, and market-by-market ambassador recruitment—so growth never outruns execution.",
  "home.expansion.item1": "Market strategy",
  "home.expansion.item2": "Wrap production",
  "home.expansion.item3": "Billboard placement",
  "home.expansion.item4": "Local activation",

  // Home — final CTA + inline footer
  "home.finalCta.eyebrow": "Start with the objective",
  "home.finalCta.title": "Ready to Put Your Brand in Motion?",
  "home.finalCta.body":
    "Tell us about your business, your vehicles, your target market, or the areas where you want more visibility. Think Easy Agency will help you identify the right outdoor advertising approach.",
  "home.finalCta.cta": "Plan Your Campaign",
  "home.finalCta.ctaSecondary": "Get a Free Mockup",
  "home.inlineFooter.rights": "All rights reserved.",
  "home.inlineFooter.contact": "Contact",
  "home.inlineFooter.network": "Ambassador Network",
  "home.inlineFooter.privacy": "Privacy Policy",
  "home.inlineFooter.terms": "Terms",
  "home.inlineFooter.allPolicies": "All policies",
  "home.inlineFooter.signIn": "Client sign in",
}

const es: Messages = {
  // Language switcher
  "lang.label": "Idioma",
  "lang.english": "English",
  "lang.spanish": "Español",
  "lang.switchTo": "Cambiar idioma",

  // Common actions / labels
  "common.getStarted": "Comenzar",
  "common.learnMore": "Más información",
  "common.viewPricing": "Ver precios",
  "common.contactUs": "Contáctenos",
  "common.startCampaign": "Inicie su campaña",
  "common.freeMockup": "Maqueta gratis",
  "common.signIn": "Iniciar sesión",
  "common.signOut": "Cerrar sesión",
  "common.signUp": "Crear cuenta",
  "common.myAccount": "Mi cuenta",
  "common.dashboard": "Panel",
  "common.menu": "Menú",
  "common.close": "Cerrar",
  "common.save": "Guardar",
  "common.cancel": "Cancelar",
  "common.submit": "Enviar",
  "common.loading": "Cargando…",
  "common.back": "Atrás",
  "common.next": "Siguiente",
  "common.readMore": "Leer más",

  // Primary navigation
  "nav.freeMockup": "Maqueta gratis",
  "nav.work": "Nuestro trabajo",
  "nav.wrapLab": "Laboratorio de rótulos",
  "nav.billboardLab": "Laboratorio de vallas",
  "nav.pricing": "Precios",
  "nav.careers": "Empleos",
  "nav.contact": "Contacto",
  "nav.workspace": "Espacio de trabajo",
  "nav.openMenu": "Abrir menú",
  "nav.closeMenu": "Cerrar menú",

  // Sitewide veterans hiring banner
  "promo.veterans": "CONTRATAMOS VETERANOS — Puestos de Embajador de Marca y en oficina disponibles.",
  "promo.veteransTail": "Tu próxima misión empieza aquí.",

  // Role labels
  "role.applicant": "Solicitante",
  "role.client": "Cliente",
  "role.driver": "Conductor embajador de marca",
  "role.employee": "Empleado",
  "role.manager": "Gerente de ventas",
  "role.recruiter": "Reclutador",
  "role.design": "Diseño",
  "role.hr_admin": "Administrador de RR. HH.",
  "role.owner": "Propietario",

  // Footer
  "footer.explore": "Explorar",
  "footer.companyLegal": "Empresa y legal",
  "footer.privacy": "Política de privacidad",
  "footer.terms": "Términos del servicio",
  "footer.refunds": "Reembolsos",
  "footer.allPolicies": "Todas las políticas",
  "footer.clientStaffSignIn": "Acceso para clientes y personal",
  "footer.rights": "Todos los derechos reservados.",
  "footer.serviceArea": "Rótulos locales, vallas a nivel nacional",

  // Home — hero
  "home.hero.badge": "Publicidad vehicular móvil • Campañas de embajadores �� Publicidad en vallas",
  "home.hero.title": "Domina cada kilómetro del camino.",
  "home.hero.tagline": "Ponemos tu marca a la vista.",
  "home.hero.subtitle":
    "Think Easy Agency ayuda a las empresas a llegar a audiencias locales y regionales mediante vehículos de embajadores rotulados y publicidad en vallas. Nuestra red de publicidad móvil lleva las campañas al tráfico diario y a las comunidades que nuestros clientes quieren alcanzar, sin necesidad de que aporten sus propios vehículos.",
  "home.hero.ctaSeason": "Planifica tu campaña",
  "home.hero.ctaPricing": "Obtén una maqueta gratis",
  "home.hero.locationBased": "Con sede en Camilla, Georgia",
  "home.hero.booking": "Reservando durante toda la temporada de otoño",

  // Home — intro / what we do
  "home.intro.eyebrow": "Quiénes somos",
  "home.intro.title": "Una agencia de publicidad móvil creada para dar visibilidad a las marcas locales.",
  "home.intro.body":
    "Think Easy Agency es una empresa de publicidad exterior en Camilla, Georgia. Convertimos el tráfico diario en espacio publicitario: rotulamos vehículos conducidos por embajadores y reservamos vallas para que tu marca aparezca por toda la ciudad, sin comprar ni un solo letrero o vehículo propio.",
  "home.intro.point1.title": "Vehículos de embajadores rotulados",
  "home.intro.point1.body":
    "Tu marca viaja en vehículos que ya recorren las rutas donde viven y compran tus clientes, sin necesidad de una flota propia.",
  "home.intro.point2.title": "Publicidad en vallas",
  "home.intro.point2.body":
    "Ubicaciones en vallas digitales y tradicionales, gestionadas y reservadas por ti desde un solo lugar.",
  "home.intro.point3.title": "Campañas llave en mano",
  "home.intro.point3.body":
    "Nos encargamos de la estrategia, el diseño y la instalación. Tú apruebas una maqueta gratis y ves la campaña en marcha.",


  // Home — divisions
  "home.divisions.eyebrow": "Lo que hacemos",
  "home.divisions.title": "Tres formas de poner tu marca en la carretera.",
  "home.divisions.body":
    "Nos dedicamos a la publicidad exterior, y solo a eso. Desde vehículos de embajadores rotulados que llevan tu campaña por rutas cotidianas hasta una campaña de vallas a nivel nacional, un solo equipo se encarga de la estrategia, el diseño y la activación.",

  // Home — audiences
  "home.audiences.eyebrow": "A quién servimos",
  "home.audiences.title": "Creado para las organizaciones que necesitan que las vean.",
  "home.audiences.body":
    "Desde campañas electorales hasta lotes de autos, Think Easy Agency pone su mensaje en movimiento. Creamos campañas exteriores y móviles para las industrias donde la visibilidad local genera resultados reales.",
  "home.audiences.notListed": "¿No está en la lista? Si su organización necesita llegar a un mercado local, podemos crear una campaña para ello.",

  // Home — process
  "home.process.eyebrow": "Cómo avanzan las campañas",
  "home.process.title": "Un proceso claro de la idea al mercado.",
  "home.process.body": "Cada proyecto se define en torno al objetivo del negocio, no a un paquete predeterminado de servicios.",

  // Home — recruiting banner
  "home.recruiting.badge": "Contratando veteranos",
  "home.recruiting.title": "Se buscan veteranos · Norte de Florida + Sur de Georgia",
  "home.recruiting.body":
    "Hay puestos de Embajador de Marca y en oficina disponibles. Veteranos, militares en transición, Guardia/Reserva y cónyuges de militares reciben revisión prioritaria.",
  "home.recruiting.cta": "Ver oportunidades para veteranos",

  // Home — divisions cards
  "home.divisions.d1.eyebrow": "01 / Publicidad móvil",
  "home.divisions.d1.title": "Publicidad vehicular móvil",
  "home.divisions.d1.body":
    "Pon tu marca en la carretera a través de nuestra red de Conductores Embajadores de Marca aprobados. Los vehículos de campaña llevan rótulos publicitarios de diseño profesional mientras circulan por las comunidades, carreteras y corredores comerciales que quieres alcanzar. Los anunciantes no necesitan aportar sus propios vehículos.",
  "home.divisions.d1.cta": "Explorar publicidad móvil",
  "home.divisions.d2.eyebrow": "02 / Vallas",
  "home.divisions.d2.title": "Publicidad en vallas",
  "home.divisions.d2.body":
    "Pon tu marca frente a conductores, viajeros y clientes en los mercados que más importan. Think Easy ayuda a las empresas a planificar campañas de vallas basadas en visibilidad, ubicación, reconocimiento de marca y alcance de mercado.",
  "home.divisions.d2.cta": "Explorar publicidad en vallas",
  "home.divisions.d3.eyebrow": "03 / Campañas",
  "home.divisions.d3.title": "Estrategia y activación de campañas",
  "home.divisions.d3.body":
    "Une la publicidad vehicular y la visibilidad en vallas en una sola campaña coordinada. Think Easy ayuda a empresas en crecimiento, marcas regionales y compañías con varias ubicaciones a crear estrategias de publicidad exterior diseñadas para mantener la visibilidad en todos sus mercados.",
  "home.divisions.d3.cta": "Planea una campaña",

  // Home — corporate fleet & billboard
  "home.corporate.fleet.title": "Pon tu marca en la carretera.",
  "home.corporate.fleet.body":
    "Think Easy Agency activa campañas publicitarias de marca a través de nuestra red de Conductores Embajadores de Marca aprobados. Los vehículos de campaña llevan rótulos o gráficos de diseño profesional mientras circulan por los vecindarios, zonas comerciales y corredores de negocios por donde tus clientes transitan cada día. Los anunciantes no necesitan aportar sus propios vehículos: la red de embajadores es parte de nuestro inventario publicitario y de entrega de campañas.",
  "home.corporate.fleet.cta": "Planifica una campaña móvil",
  "home.corporate.billboard.title": "Adueñate de más de tu mercado.",
  "home.corporate.billboard.body":
    "Think Easy Agency ayuda a las empresas a crear campañas de vallas diseñadas en torno a las ubicaciones, audiencias y mercados que más importan. Desde ubicaciones individuales hasta campañas en varias ubicaciones, ayudamos a las empresas a aumentar su visibilidad en el mundo físico y reforzar su marca donde los clientes viven, trabajan y viajan.",
  "home.corporate.billboard.cta": "Planea una campaña de vallas",

  // Home — audience cards
  "home.audiences.political.title": "Campañas políticas",
  "home.audiences.political.body":
    "Reconocimiento de nombre que se mueve. Los vehículos rotulados y las vallas mantienen visibles a los candidatos en los distritos que deciden las elecciones.",
  "home.audiences.government.title": "Gobierno y agencias públicas",
  "home.audiences.government.body":
    "Mensajes de servicio público, campañas de concientización y anuncios cívicos entregados a los vecindarios que necesitan verlos.",
  "home.audiences.dealership.title": "Concesionarios de autos",
  "home.audiences.dealership.body":
    "Inventario rodante y señalización de alto impacto que convierten el tráfico diario en visitas al showroom y pruebas de manejo.",
  "home.audiences.realestate.title": "Bienes raíces",
  "home.audiences.realestate.body":
    "Presencia a nivel de vecindario para corredurías y desarrollos: vehículos rotulados y ubicaciones que marcan tu territorio.",
  "home.audiences.events.title": "Eventos y organizaciones sin fines de lucro",
  "home.audiences.events.body":
    "Vallas móviles y activaciones que reúnen público, promueven una causa y ponen tu evento frente a toda la comunidad.",
  "home.audiences.local.title": "Negocios locales",
  "home.audiences.local.body":
    "Visibilidad en la calle principal para restaurantes, comercios y servicios: campañas a la medida de un solo local o de una presencia en crecimiento.",
  "home.audiences.imageAlt": "Trabajo de campaña de Think Easy Agency para {name}",

  // Home — process steps
  "home.process.step1.title": "Descubrir",
  "home.process.step1.body": "Aclarar la audiencia, el mercado, la oferta y el resultado antes de comenzar la creatividad.",
  "home.process.step2.title": "Diseñar",
  "home.process.step2.body": "Diseñar el rótulo, los gráficos del vehículo o la creatividad de valla que pide la campaña.",
  "home.process.step3.title": "Activar",
  "home.process.step3.body": "Coordinar la producción, la impresión, la instalación y la colocación de vallas.",
  "home.process.step4.title": "Mejorar",
  "home.process.step4.body": "Revisar la respuesta, refinar el mensaje y planear el próximo movimiento en el mercado.",

  // Home — stat strip
  "home.stats.s1.value": "Un solo contacto",
  "home.stats.s1.label": "De la estrategia a la activación",
  "home.stats.s2.value": "Tres servicios",
  "home.stats.s2.label": "Rótulos · Móvil · Vallas",
  "home.stats.s3.value": "Alcance en el mundo real",
  "home.stats.s3.label": "Exterior y en movimiento",
  "home.stats.s4.value": "Alcance flexible",
  "home.stats.s4.label": "Desde proyectos únicos hasta campañas",

  // Home — audiences CTA
  "home.audiences.startCampaign": "Inicia tu campaña",

  // Home — network advantage
  "home.network.eyebrow": "La ventaja de la red",
  "home.network.title": "Alcance de campaña con presencia humana.",
  "home.network.body":
    "Nuestra Red de Embajadores está diseñada para conectar a conductores aprobados y talento de cara a la comunidad con oportunidades reales de campaña, dando a las marcas una forma más visible y local de moverse por un mercado.",
  "home.network.exploreCta": "Explora la Red de Embajadores",
  "home.network.wrapLabCta": "Abrir el Laboratorio de rótulos",
  "home.network.imageAlt": "Un embajador de marca profesional junto a un vehículo de campaña",

  // Home — expansion
  "home.expansion.eyebrow": "Diseñado para expandirse de forma responsable",
  "home.expansion.title": "Con base en Georgia. Listos para el próximo mercado.",
  "home.expansion.body":
    "Crecemos mediante estándares claros, socios de producción confiables, áreas de servicio definidas y reclutamiento de embajadores mercado por mercado, para que el crecimiento nunca supere la ejecución.",
  "home.expansion.item1": "Estrategia de mercado",
  "home.expansion.item2": "Producción de rótulos",
  "home.expansion.item3": "Colocación de vallas",
  "home.expansion.item4": "Activación local",

  // Home — final CTA + inline footer
  "home.finalCta.eyebrow": "Comienza con el objetivo",
  "home.finalCta.title": "¿Listo para poner tu marca en movimiento?",
  "home.finalCta.body":
    "Cuéntanos sobre tu negocio, tus vehículos, tu mercado objetivo o las zonas donde quieres más visibilidad. Think Easy Agency te ayudará a identificar el enfoque de publicidad exterior adecuado.",
  "home.finalCta.cta": "Planifica tu campaña",
  "home.finalCta.ctaSecondary": "Obtén una maqueta gratis",
  "home.inlineFooter.rights": "Todos los derechos reservados.",
  "home.inlineFooter.contact": "Contacto",
  "home.inlineFooter.network": "Red de Embajadores",
  "home.inlineFooter.privacy": "Política de privacidad",
  "home.inlineFooter.terms": "Términos",
  "home.inlineFooter.allPolicies": "Todas las políticas",
  "home.inlineFooter.signIn": "Acceso para clientes",
}

const DICTIONARIES: Record<Locale, Messages> = { en, es }

/**
 * Returns the message map for a locale, with English as the fallback base so a
 * key untranslated in Spanish still renders its English text (never a raw key).
 */
export function getMessages(locale: Locale): Messages {
  if (locale === "en") return en
  return { ...en, ...DICTIONARIES[locale] }
}
