export const INDUSTRIAL_VIDEO_URL =
  'https://archive.org/download/PlasticInjectionMolding/Plastic%20Injection%20Molding-RMjtmsr3CqA.mp4'

const ETAPAS_PP_STANDARD = [
  {
    paso: '01',
    titulo: 'Selección Pieza por Pieza',
    resumen: 'Clasificación visual y táctil por familia polimérica y color.',
    control: '0% contaminación cruzada entre PP y PEAD.',
    indicador: '100% segregado',
  },
  {
    paso: '02',
    titulo: 'Lavado y Flotación Densimétrica',
    resumen: 'Remoción de etiquetas, adhesivos y partículas pesadas.',
    control: 'Tanque de flotación/decantación + pre-secado centrífugo.',
    indicador: '< 0.15% humedad',
  },
  {
    paso: '03',
    titulo: 'Molienda Uniforme 1×1 cm',
    resumen: 'Trituración controlada en flake homogéneo para alimentación estable.',
    control: 'Flake uniforme que evita bolsas de aire en el husillo.',
    indicador: 'Flake 10 mm',
  },
  {
    paso: '04',
    titulo: 'Blindaje Magnético y Filtrado',
    resumen: 'Trampas magnéticas de alta potencia + malla micrométrica a presión.',
    control: 'Retención total de partículas férricas y no fundidas.',
    indicador: 'Doble filtrado',
  },
  {
    paso: '05',
    titulo: 'Corte Cilíndrico y Zarandeo',
    resumen: 'Peletizado automatizado con enfriamiento térmico y cribado dinámico.',
    control: 'Libre de colas, polvo o gránulos unidos.',
    indicador: '3.0 – 4.0 mm',
  },
  {
    paso: '06',
    titulo: 'Empaque Hermético y Trazabilidad',
    resumen: 'Ensacado en bultos de 25 kg rotulados por polímero y código de lote.',
    control: 'Estibas de 1 tonelada bajo resguardo contra humedad.',
    indicador: 'Lote trazable',
  },
]

const ETAPAS_PEAD_STANDARD = [
  {
    paso: '01',
    titulo: 'Clasificación PEAD Soplado/Extrusión',
    resumen: 'Separación estricta de envases y piezas de Polietileno de Alta Densidad.',
    control: 'Verificación de viscosidad e índice de fluidez compatible.',
    indicador: '100% PEAD',
  },
  {
    paso: '02',
    titulo: 'Lavado Industrial Intensivo',
    resumen: 'Descontaminación química controlada y separación por densidad.',
    control: 'Eliminación de grasas, restos de producto y etiquetas.',
    indicador: '< 0.12% humedad',
  },
  {
    paso: '03',
    titulo: 'Molienda Calibrada',
    resumen: 'Reducción homogénea para dosificación uniforme en extrusora.',
    control: 'Densidad aparente constante para máxima productividad.',
    indicador: 'Flake 10–12 mm',
  },
  {
    paso: '04',
    titulo: 'Desgasificación y Filtrado Fino',
    resumen: 'Extrusión con desgasificación al vacío, imanes y malla micrométrica.',
    control: 'Masa fundida sin burbujas, apta para soplado continuo.',
    indicador: 'Alta pureza',
  },
  {
    paso: '05',
    titulo: 'Peletizado de Precisión',
    resumen: 'Corte limpio de gránulo uniforme con estabilización en tina de agua.',
    control: 'Geometría cilíndrica regular sin finos ni colas.',
    indicador: '3.0 – 4.0 mm',
  },
  {
    paso: '06',
    titulo: 'Embalaje Industrial 25 kg',
    resumen: 'Bultos sellados y estibados con identificación técnica por lote.',
    control: 'Despacho inmediato o suministro programado mensual.',
    indicador: '+200 Ton/mes',
  },
]

const ETAPAS_SERVICIO_STANDARD = [
  {
    paso: '01',
    titulo: 'Recepción y Diagnóstico',
    resumen: 'Pesaje certificado e inspección del polímero recuperado del cliente.',
    control: 'Informe técnico de humedad, pureza y rendimiento esperado.',
    indicador: 'Trazabilidad',
  },
  {
    paso: '02',
    titulo: 'Segregación y Limpieza',
    resumen: 'Separación por color/resina y lavado industrial según requerimiento.',
    control: 'Preparación óptima para evitar degradación térmica.',
    indicador: '0% mezclas',
  },
  {
    paso: '03',
    titulo: 'Molienda y Homogeneización',
    resumen: 'Trituración uniforme y mezclado en tolva para consistencia total.',
    control: 'Granulometría controlada previa a extrusión.',
    indicador: 'Flake uniforme',
  },
  {
    paso: '04',
    titulo: 'Extrusión y Doble Filtrado',
    resumen: 'Procesamiento con trampas magnéticas y mallas micrométricas.',
    control: 'Máxima recuperación del polímero útil de tu empresa.',
    indicador: 'Alta eficiencia',
  },
  {
    paso: '05',
    titulo: 'Peletizado y Cribado',
    resumen: 'Pellet estandarizado de 3–4 mm listo para reingresar a tu planta.',
    control: 'Validación dimensional y de fluidez antes de empacar.',
    indicador: '3.0 – 4.0 mm',
  },
  {
    paso: '06',
    titulo: 'Retorno en Bucle Cerrado',
    resumen: 'Entrega en bultos de 25 kg o Big-Bag con certificado de aprovechamiento.',
    control: 'Estrategia Cero Desperdicio y reporte de impacto ambiental.',
    indicador: 'Ciclo cerrado',
  },
]

export const DEFAULT_CONTENT = {
  brand: {
    nombre: 'Jamplast SAS',
    subtitulo: 'Peletizados y Envases',
    lema: 'Impulsando la Economía Circular con Materia Prima de Calidad',
  },

  home: {
    carousel: [
      {
        id: 'slide-1',
        tipo: 'imagen',
        url: '/media/hero-planta.jpg',
        poster: '/media/hero-planta.jpg',
        badge: 'Economía Circular Industrial',
        titulo: 'Resinas Recuperadas de Alto Desempeño',
        subtitulo:
          'Transformamos plástico recuperado en pellets de Polipropileno (PP) y PEAD con capacidad operativa de +200 Ton/mes.',
        ctaTexto: 'Conoce Nuestra Planta',
        ctaRuta: '/sobre-nosotros',
      },
      {
        id: 'slide-2',
        tipo: 'video',
        url: INDUSTRIAL_VIDEO_URL,
        poster: '/media/servicio-maquila.jpg',
        badge: 'Tecnología de Peletizado e Inyección',
        titulo: 'Pureza, Fluidez y Corte de Precisión 3–4 mm',
        subtitulo:
          'Doble filtrado micrométrico, trampas magnéticas de alta potencia y estabilidad térmica para tu línea de producción.',
        ctaTexto: 'Explorar PP Natural',
        ctaRuta: '/productos/pp-natural',
      },
      {
        id: 'slide-3',
        tipo: 'imagen',
        url: '/media/hero-bultos.jpg',
        poster: '/media/hero-bultos.jpg',
        badge: 'Abastecimiento Confiable',
        titulo: 'Suministro Continuo y Trazabilidad por Lote',
        subtitulo:
          'Empaque hermético en bultos de 25 kg y estibas de 1 tonelada listos para despacho inmediato o programación mensual.',
        ctaTexto: 'Solicitar Cotización',
        ctaRuta: '/contacto',
      },
    ],
    infoColumns: [
      {
        id: 'col-1',
        imagen: '/media/pp-natural.jpg',
        etiqueta: 'Línea Inyección',
        titulo: 'Polipropileno (PP)',
        descripcion:
          'Pellets cilíndricos de 3–4 mm en tonos Natural, Negro y 7 colores comerciales con excelente fluidez y resistencia al impacto.',
        textoBoton: 'Ver Línea Inyección',
        ruta: '/productos/pp-natural',
      },
      {
        id: 'col-2',
        imagen: '/media/pead-blanco.jpg',
        etiqueta: 'Línea Extrusión',
        titulo: 'Polietileno PEAD',
        descripcion:
          'Resinas de Alta Densidad en Natural, Blanco y Negro formuladas para soplado de envases, tubería y extrusión técnica continua.',
        textoBoton: 'Ver Línea Extrusión',
        ruta: '/productos/pead-natural',
      },
      {
        id: 'col-3',
        imagen: '/media/servicio-maquila.jpg',
        etiqueta: 'Servicios Empresa',
        titulo: 'Maquila y Valorización',
        descripcion:
          'Peletizamos el material recuperado de tu planta y convertimos tus residuos plásticos en materia prima bajo Cero Desperdicio.',
        textoBoton: 'Conocer Servicios',
        ruta: '/productos/servicio-procesamiento',
      },
    ],
  },

  sobreNosotros: {
    videoUrl: INDUSTRIAL_VIDEO_URL,
    videoPoster: '/media/hero-planta.jpg',
    badge: 'Comprometidos con la economía circular',
    titulo: '¿Quiénes Somos?',
    subtitulo: 'Transformamos rechazos en soluciones de alto valor',
    lema: '« Impulsando la Economía Circular con Materia Prima de Calidad »',
    bloque1Titulo: 'Transformación Sostenible',
    bloque1Texto:
      'Nos dedicamos a la transformación y aprovechamiento sostenible de plástico recuperado, suministrando resinas plásticas en presentación de pellet de alta calidad, aportando activamente al modelo de economía circular mediante la reintegración de valor a la cadena productiva.',
    bloque2Titulo: 'Nuestro Portafolio y Maquila',
    bloque2Texto:
      'Nuestro portafolio abarca las líneas de Polipropileno (PP) y Polietileno de Alta Densidad (PEAD/Soplado), obtenidos mediante un riguroso proceso de reciclaje y valorización industrial. Adicionalmente, ofrecemos el servicio de maquila de peletización, procesando material recuperado proporcionado directamente por el cliente.',
    misionBadge: 'Nuestro propósito en cada proceso',
    misionTexto:
      'En PELETIZADOS Y ENVASES JAMPLAST S.A.S. transformamos materiales plásticos recuperados en pellets y materias primas de alto valor para la industria, impulsando la economía circular mediante procesos innovadores, eficientes y ambientalmente responsables. Nos comprometemos con la mejora continua, la innovación y la protección del medio ambiente para ofrecer a nuestros clientes productos de altos estándares de calidad que generen confianza y se conviertan en la base para el desarrollo de nuevos procesos productivos, contribuyendo al crecimiento de una industria más sostenible y competitiva.',
    visionBadge: 'El futuro que estamos construyendo',
    visionTexto:
      'Para el año 2035, PELETIZADOS Y ENVASES JAMPLAST S.A.S. será reconocida a nivel internacional como una empresa líder en la transformación de materiales plásticos recuperados, destacándose por la excelencia de sus productos, la innovación tecnológica, la mejora continua de sus procesos e infraestructura y su compromiso con la sostenibilidad. Fortaleceremos nuestra capacidad de producción y exportación para consolidarnos como un referente de la economía circular y un aliado estratégico de la industria, suministrando materias primas sostenibles de alto desempeño que impulsen la innovación, la competitividad y el desarrollo de un futuro más responsable.',
    capacidadEtiqueta: 'Capacidad Operativa de Alto Volumen',
    capacidadNumero: '+200',
    capacidadUnidad: 'TON/MES',
    capacidadTexto:
      'Contamos con una infraestructura industrial optimizada para el procesamiento de hasta 200 toneladas mensuales de material.',
    pilaresOperativos: [
      'Modelo de producción escalable',
      'Rendimiento y efectividad',
      'Cumplimiento en requerimientos volumétricos según la demanda de nuestros clientes',
      'Abastecimiento constante, oportuno y riguroso',
    ],
    ceroDesperdicioTexto:
      'En nuestra planta, cada gramo de material cuenta. Implementamos un modelo de economía circular real donde los subproductos de nuestros procesos de filtrado y cribado no se convierten en basura.',
    impactosAmbientales: [
      'Mitigamos la huella de carbono industrial',
      'Reducimos el volumen de residuos en entornos locales',
      'Impulsamos sus indicadores de sostenibilidad frente al mercado',
      'Transformamos pasivos ambientales en recursos económicos de alto rendimiento',
    ],
  },

  contacto: {
    badge: 'Atención Comercial y Técnica',
    titulo: 'Cotiza tu Próximo Lote o Servicio de Maquila',
    descripcion:
      'Nuestro equipo de ingeniería y logística responde tus requerimientos de muestra, ficha técnica, suministro mensual o maquila industrial.',
    telefono: '+57 (300) 000 0000',
    correo: 'comercial@jamplastsas.com',
    direccion: 'Zona Industrial — Planta de Peletizado Jamplast S.A.S., Colombia',
    horario: 'Lunes a Viernes: 7:00 a.m. – 5:30 p.m. | Sábados: 8:00 a.m. – 12:00 m.',
  },

  categoriasMenu: [
    {
      id: 'inyeccion',
      nombre: 'Inyección',
      productos: ['pp-natural', 'pp-colores', 'pp-negro'],
    },
    {
      id: 'extrusion',
      nombre: 'Extrusión',
      productos: ['pead-natural', 'pead-blanco', 'pead-negro'],
    },
    {
      id: 'empresa',
      nombre: 'Empresa',
      productos: ['servicio-procesamiento', 'soporte-residuos'],
    },
  ],

  productos: {
    'pp-natural': {
      slug: 'pp-natural',
      categoriaId: 'inyeccion',
      categoriaNombre: 'Inyección',
      nombre: 'PP Natural',
      nombreCompleto: 'PP Natural (Polipropileno)',
      menuImagen: '/media/pp-natural.jpg',
      hero: {
        etiqueta: 'Polipropileno Inyección • Pureza Base',
        tituloLinea1: 'Pureza translúcida.',
        tituloLinea2: 'Rendimiento sin concesiones.',
        descripcion:
          'Polipropileno recuperado en tono natural sin pigmentación añadida, ideal para inyección de alta precisión, pigmentación en planta y máxima estabilidad dimensional.',
      },
      estudio: {
        tituloAncla: 'Estudio Visual',
        variantesEtiqueta: 'Modalidad seleccionada:',
        vistas: [
          { id: 1, etiqueta: 'Pellet PP Natural 3–4 mm', imagen: '/media/pp-natural.jpg' },
          { id: 2, etiqueta: 'Control de Flujo y Pureza', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Empaque Bulto 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'natural-estandar',
            nombre: 'PP Natural Grado Estándar',
            codigo: 'SERIE-PPN-01',
            hex: '#e8efe4',
            claseCirculo: 'bg-[#e8efe4] border-2 border-[#4ea505]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/pp-natural.jpg',
            descripcion:
              'Tono natural translúcido seleccionado pieza por pieza, listo para inyección directa o masterbatch personalizado.',
          },
          {
            id: 'natural-alta-fluidez',
            nombre: 'PP Natural Alta Fluidez',
            codigo: 'SERIE-PPN-02',
            hex: '#85d208',
            claseCirculo: 'bg-[#85d208]',
            claseEscenario: 'from-[#4ea505] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-calidad.jpg',
            descripcion:
              'Optimizado para moldes de pared delgada, tapas y piezas técnicas con ciclos rápidos de inyección.',
          },
          {
            id: 'natural-suministro',
            nombre: 'Estiba Industrial (1 Ton)',
            codigo: 'SERIE-PPN-TON',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#145304] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/granulometria-bulto.jpg',
            descripcion:
              '40 bultos herméticos de 25 kg sobre estiba protegida contra humedad, con trazabilidad completa por lote.',
          },
        ],
      },
      bento: {
        etiqueta: 'Ingeniería en Polipropileno',
        titulo: 'Pureza técnica lista para tu molde.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Doble Descontaminación',
            titulo: 'Cero impurezas metálicas y filtrado micrométrico.',
            descripcion:
              'Cada lote atraviesa trampas magnéticas de alta potencia en tolva y mallas micrométricas de alta presión en fusión, protegiendo tus boquillas y canales calientes.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Corte Automatizado',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Pellets cilíndricos validados en zaranda de cribado dinámico para dosificación constante y sin atascos.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Humedad Superficial',
            metrica: '< 0.15%',
            descripcion:
              'Pre-secado centrífugo y estabilización térmica para evitar ráfagas o burbujas en las piezas inyectadas.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Rango Térmico',
            metrica: '200–240 °C',
            descripcion:
              'Ventana de procesamiento estable con alta resistencia al impacto y excelente rigidez dimensional.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Capacidad Mensual',
            metrica: '+200 Ton',
            descripcion:
              'Empaque en bultos herméticos de 25 kg rotulados por tipo de polímero, línea y código de lote.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PP Natural • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Temperatura de Fusión (Cañón)',
            rangoTexto: '200 °C – 240 °C',
            porcentaje: 78,
            nota: 'Boquilla recomendada: 210 – 230 °C | Molde: 30 – 60 °C',
          },
          {
            nombre: 'Geometría de Pellet Cilíndrico',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 92,
            nota: 'Corte transversal automatizado libre de colas o finos',
          },
          {
            nombre: 'Pureza de Filtrado Micrométrico',
            rangoTexto: '99.8% Libre de Impurezas',
            porcentaje: 98,
            nota: 'Trampa magnética + malla de alta presión + lavado densimétrico',
          },
          {
            nombre: 'Control de Humedad Residual',
            rangoTexto: '< 0.15%',
            porcentaje: 95,
            nota: 'Pre-secado centrífugo + reposo en silo antes de ensacado',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Propiedades Físicas',
            filas: [
              {
                parametro: 'Tipo de Resina',
                valor: 'Polipropileno Recuperado Homogéneo (PP Natural)',
                detalle: '100% seleccionado pieza por pieza sin mezclas con otros polímeros.',
              },
              {
                parametro: 'Apariencia / Color',
                valor: 'Natural translúcido base sin pigmentación añadida',
                detalle: 'Ideal para pigmentar con masterbatch en máquina o dejar en acabado natural.',
              },
              {
                parametro: 'Longitud del Pellet',
                valor: '3.0 mm a 4.0 mm (Zarandeo dinámico)',
                detalle: 'Flujo constante en tolva que mantiene el peso exacto de cada inyectada.',
              },
              {
                parametro: 'Humedad Superficial',
                valor: '< 0.15%',
                detalle: 'Procesado con secado centrífugo y control térmico previo al empaque.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Inyección',
            filas: [
              {
                parametro: 'Temperatura de Cañón',
                valor: '200 °C – 240 °C',
                detalle: 'Ajustable según espesor de pared y geometría del molde.',
              },
              {
                parametro: 'Temperatura de Boquilla',
                valor: '210 °C – 230 °C',
                detalle: 'Evita congelamiento en punto de inyección sin degradar el polímero.',
              },
              {
                parametro: 'Temperatura de Molde',
                valor: '30 °C – 60 °C',
                detalle: 'Favorece brillo superficial y estabilidad dimensional.',
              },
              {
                parametro: 'Aplicaciones Típicas',
                valor: 'Envases rígidos, tapas, piezas técnicas, hogar e industria',
                detalle: 'Alto desempeño mecánico y resistencia al impacto.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Empaque',
            filas: [
              {
                parametro: 'Filtrado de Masa Fundida',
                valor: 'Malla micrométrica + Imán de alta potencia',
                detalle: 'Doble barrera de protección para husillos y moldes.',
              },
              {
                parametro: 'Unidad Comercial',
                valor: 'Bultos herméticos de 25 kg / Estiba de 1,000 kg',
                detalle: 'Rotulados con polímero, fecha y código de trazabilidad.',
              },
              {
                parametro: 'Capacidad de Planta',
                valor: 'Hasta 200 Toneladas / Mes',
                detalle: 'Respaldo continuo para operaciones industriales de alto volumen.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PP_STANDARD,
        calculadora: {
          unidadNombre: 'PP Natural',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.85,
          defaultTon: 2,
        },
      },
    },

    'pp-colores': {
      slug: 'pp-colores',
      categoriaId: 'inyeccion',
      categoriaNombre: 'Inyección',
      nombre: 'PP Colores',
      nombreCompleto: 'PP de Colores (Polipropileno)',
      menuImagen: '/media/pp-colores.jpg',
      hero: {
        etiqueta: 'Polipropileno Inyección • Gama Cromática',
        tituloLinea1: 'Color uniforme.',
        tituloLinea2: 'Pureza en cada pellet.',
        descripcion:
          'Siete tonalidades industriales estandarizadas desde la selección hasta la masterización térmica, listas para inyección de alta precisión.',
      },
      estudio: {
        tituloAncla: 'Estudio de Color',
        variantesEtiqueta: 'Acabado seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Gama PP Colores', imagen: '/media/pp-colores.jpg' },
          { id: 2, etiqueta: 'Granulometría 3–4 mm', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Empaque Bulto 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'verde',
            nombre: 'PP Verde',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            codigo: 'SERIE-PPV-01',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Pigmentación industrial verde de alta estabilidad térmica y homogeneidad cromática.',
          },
          {
            id: 'blanco',
            nombre: 'PP Blanco',
            hex: '#f8fafc',
            claseCirculo: 'bg-white border-2 border-[#4ea505]',
            claseEscenario: 'from-slate-100 via-white to-[#85d208]/25',
            textoEscenario: 'text-[#1c7605]',
            codigo: 'SERIE-PPB-02',
            imagen: '/media/pead-blanco.jpg',
            descripcion:
              'Alta luminosidad y pureza visual para envases, tapas y piezas inyectadas de acabado limpio.',
          },
          {
            id: 'amarillo',
            nombre: 'PP Amarillo',
            hex: '#eab308',
            claseCirculo: 'bg-yellow-400',
            claseEscenario: 'from-yellow-400 to-amber-500',
            textoEscenario: 'text-[#1c7605]',
            codigo: 'SERIE-PPA-03',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Tono vibrante estandarizado por lote mediante masterizado previo a la fusión.',
          },
          {
            id: 'azul',
            nombre: 'PP Azul',
            hex: '#2563eb',
            claseCirculo: 'bg-blue-600',
            claseEscenario: 'from-blue-600 to-indigo-700',
            textoEscenario: 'text-white',
            codigo: 'SERIE-PPAZ-04',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Color profundo y uniforme ideal para contenedores industriales, tapas y artículos del hogar.',
          },
          {
            id: 'rojo',
            nombre: 'PP Rojo',
            hex: '#dc2626',
            claseCirculo: 'bg-red-600',
            claseEscenario: 'from-red-600 to-rose-700',
            textoEscenario: 'text-white',
            codigo: 'SERIE-PPR-05',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Alta saturación y fijación térmica controlada en unidad calefactora antes de extrusión.',
          },
          {
            id: 'gris',
            nombre: 'PP Gris',
            hex: '#64748b',
            claseCirculo: 'bg-slate-500',
            claseEscenario: 'from-slate-600 to-slate-800',
            textoEscenario: 'text-white',
            codigo: 'SERIE-PPG-06',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Acabado neutro técnico para componentes mecánicos, mobiliario y cajas plásticas.',
          },
          {
            id: 'marron',
            nombre: 'PP Marrón',
            hex: '#78350f',
            claseCirculo: 'bg-amber-900',
            claseEscenario: 'from-amber-800 to-stone-900',
            textoEscenario: 'text-white',
            codigo: 'SERIE-PPM-07',
            imagen: '/media/pp-colores.jpg',
            descripcion:
              'Tono tierra uniforme para líneas de jardinería, hogar y aplicaciones industriales.',
          },
        ],
      },
      bento: {
        etiqueta: 'Estandarización Cromática',
        titulo: 'Diseñado para la perfección visual.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Formulación y Pre-calentamiento',
            titulo: 'Pigmentos de alta concentración fijados térmicamente.',
            descripcion:
              'Cada lote se procesa en ciclos controlados de 4 a 5 minutos en unidad calefactora industrial para adherir el pigmento de forma homogénea antes de la fusión, garantizando un color comercial uniforme sin variaciones.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Corte Automatizado',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Pellets cilíndricos validados en zaranda de cribado dinámico para una dosificación continua en máquinas de inyección.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Blindaje de Lote',
            metrica: '0% Mezcla',
            descripcion:
              'Protocolo estricto de limpieza profunda en maquinaria en cada cambio de color para evitar contaminación cruzada.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Purificación',
            metrica: 'Malla Micrométrica',
            descripcion:
              'Doble sistema de seguridad con trampas magnéticas de alta potencia y filtrado de masa fundida a alta presión.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Capacidad Mensual',
            metrica: '+200 Ton',
            descripcion:
              'Empaque comercial en bultos herméticos de 25 kg rotulados por polímero y código de lote cromático.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PP Colores • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Fijación Térmica de Pigmento',
            rangoTexto: 'Ciclo 4 – 5 min',
            porcentaje: 94,
            nota: 'Pre-calentamiento homogéneo previo a extrusión para cero vetas',
          },
          {
            nombre: 'Temperatura de Inyección',
            rangoTexto: '200 °C – 235 °C',
            porcentaje: 76,
            nota: 'Conserva saturación y estabilidad cromática sin amarilleo',
          },
          {
            nombre: 'Geometría del Pellet',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 92,
            nota: 'Corte cilíndrico de alta velocidad y cribado dinámico',
          },
          {
            nombre: 'Segregación Cromática',
            rangoTexto: '7 Colores de Línea + Especiales',
            porcentaje: 100,
            nota: 'Verde, Blanco, Amarillo, Azul, Rojo, Gris y Marrón',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Gama y Propiedades',
            filas: [
              {
                parametro: 'Colores de Línea',
                valor: 'Verde, Blanco, Amarillo, Azul, Rojo, Gris y Marrón',
                detalle: 'Desarrollos cromáticos especiales disponibles bajo volumen programado.',
              },
              {
                parametro: 'Base Polimérica',
                valor: 'Polipropileno (PP) recuperado segregado por color',
                detalle: 'Selección pieza por pieza para garantizar fidelidad tonal.',
              },
              {
                parametro: 'Geometría del Pellet',
                valor: 'Cilíndrico estandarizado de 3.0 a 4.0 mm',
                detalle: 'Dosificación estable y homogénea en tolvas de inyección.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Inyección',
            filas: [
              {
                parametro: 'Temperatura de Fusión',
                valor: '200 °C – 235 °C',
                detalle: 'Mantiene el brillo y la saturación del pigmento fijado.',
              },
              {
                parametro: 'Masterización Térmica',
                valor: 'Unidad calefactora industrial (4–5 min/ciclo)',
                detalle: 'Evita desprendimiento de pigmento en el transporte y tolva.',
              },
              {
                parametro: 'Aplicaciones Típicas',
                valor: 'Artículos del hogar, cajas, mobiliario, tapas y jardinería',
                detalle: 'Elimina costos adicionales de masterbatch en planta del cliente.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Empaque',
            filas: [
              {
                parametro: 'Limpieza por Cambio de Color',
                valor: 'Protocolo estricto de purga total (0% mezcla)',
                detalle: 'Inspección visual de muestra en cada lote antes de ensacar.',
              },
              {
                parametro: 'Empaque Comercial',
                valor: 'Bultos herméticos de 25 kg rotulados por serie cromática',
                detalle: 'Almacenados en estibas de 1 tonelada bajo control de humedad.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PP_STANDARD,
        calculadora: {
          unidadNombre: 'PP Colores',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.85,
          defaultTon: 3,
        },
      },
    },

    'pp-negro': {
      slug: 'pp-negro',
      categoriaId: 'inyeccion',
      categoriaNombre: 'Inyección',
      nombre: 'PP Negro',
      nombreCompleto: 'Polipropileno Negro (PP Negro)',
      menuImagen: '/media/pp-negro.jpg',
      hero: {
        etiqueta: 'Polipropileno Inyección • Alta Resistencia',
        tituloLinea1: 'Negro profundo.',
        tituloLinea2: 'Resistencia industrial superior.',
        descripcion:
          'Resina de polipropileno recuperado en acabado negro brillante y homogéneo, formulada para piezas técnicas, automotrices, cajas y componentes de alto impacto.',
      },
      estudio: {
        tituloAncla: 'Estudio Visual',
        variantesEtiqueta: 'Acabado seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Pellet PP Negro Brillante', imagen: '/media/pp-negro.jpg' },
          { id: 2, etiqueta: 'Granulometría 3–4 mm', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Bulto Hermético 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'negro-brillante',
            nombre: 'PP Negro Alto Brillo',
            codigo: 'SERIE-PPBK-01',
            hex: '#111827',
            claseCirculo: 'bg-neutral-900',
            claseEscenario: 'from-neutral-900 via-neutral-800 to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/pp-negro.jpg',
            descripcion:
              'Negro profundo de acabado superficial brillante ideal para piezas visibles, carcasas y artículos técnicos.',
          },
          {
            id: 'negro-tecnico',
            nombre: 'PP Negro Alto Impacto',
            codigo: 'SERIE-PPBK-02',
            hex: '#374151',
            claseCirculo: 'bg-neutral-700',
            claseEscenario: 'from-neutral-800 to-neutral-950',
            textoEscenario: 'text-white',
            imagen: '/media/hero-calidad.jpg',
            descripcion:
              'Formulado para cajas plásticas, estibas, autopartes y componentes de exigencia mecánica continua.',
          },
          {
            id: 'negro-estiba',
            nombre: 'Estiba Industrial 1 Ton',
            codigo: 'SERIE-PPBK-TON',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#1c7605] to-neutral-900',
            textoEscenario: 'text-white',
            imagen: '/media/granulometria-bulto.jpg',
            descripcion:
              'Suministro de alto volumen en 40 bultos de 25 kg con disponibilidad inmediata en planta.',
          },
        ],
      },
      bento: {
        etiqueta: 'Ingeniería de Alto Impacto',
        titulo: 'Consistencia mecánica en cada ciclo.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Pigmentación Negro Humo',
            titulo: 'Acabado negro uniforme con estabilidad térmica y UV.',
            descripcion:
              'Masterizado en caliente para lograr una dispersión homogénea que aporta opacidad total, excelente brillo en molde y resistencia superior frente al desgaste mecánico.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Corte Automatizado',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Pellet cilíndrico calibrado que asegura fluidez estable en inyectoras de pequeña y gran tonelada.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Temperatura Cañón',
            metrica: '200–240 °C',
            descripcion:
              'Excelente estabilidad térmica que previene degradación durante ciclos prolongados de inyección.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Descontaminación',
            metrica: 'Doble Filtro',
            descripcion:
              'Trampas magnéticas de alta potencia combinadas con mallas micrométricas de alta presión.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Empaque Comercial',
            metrica: 'Bulto 25 kg',
            descripcion:
              'Sellado herméticamente y rotulado por código de lote con capacidad mensual superior a 200 toneladas.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PP Negro • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Temperatura de Fusión / Cañón',
            rangoTexto: '200 °C – 240 °C',
            porcentaje: 80,
            nota: 'Estabilidad térmica ideal para moldes multicavidad',
          },
          {
            nombre: 'Geometría del Pellet',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 93,
            nota: 'Cilíndrico uniforme libre de polvo y colas',
          },
          {
            nombre: 'Resistencia al Impacto',
            rangoTexto: 'Alta Rigidez y Tenacidad',
            porcentaje: 91,
            nota: 'Ideal para cajas industriales, autopartes y soportes',
          },
          {
            nombre: 'Pureza y Filtrado',
            rangoTexto: 'Imán + Malla Micrométrica',
            porcentaje: 98,
            nota: 'Protección integral para boquillas y moldes de precisión',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Propiedades Físicas',
            filas: [
              {
                parametro: 'Polímero Base',
                valor: 'Polipropileno Recuperado (PP Negro)',
                detalle: 'Homogeneizado y filtrado bajo control de lote.',
              },
              {
                parametro: 'Color y Acabado',
                valor: 'Negro profundo uniforme de alto brillo',
                detalle: 'Opacidad total sin necesidad de agregar pigmento extra.',
              },
              {
                parametro: 'Geometría del Pellet',
                valor: 'Cilíndrico de 3.0 a 4.0 mm',
                detalle: 'Validado mediante zarandeo dinámico.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Inyección',
            filas: [
              {
                parametro: 'Temperatura de Fusión',
                valor: '200 °C – 240 °C',
                detalle: 'Óptima fluidez para piezas de pared media y gruesa.',
              },
              {
                parametro: 'Aplicaciones Principales',
                valor: 'Cajas logísticas, estibas, piezas técnicas, accesorios y hogar',
                detalle: 'Excelente relación costo-rendimiento frente a resina virgen.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Logística',
            filas: [
              {
                parametro: 'Descontaminación',
                valor: 'Trampa magnética + Malla micrométrica',
                detalle: 'Elimina partículas férricas y contaminantes infusibles.',
              },
              {
                parametro: 'Presentación Comercial',
                valor: 'Bulto hermético de 25 kg / Estiba de 1 Tonelada',
                detalle: 'Despacho inmediato desde planta.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PP_STANDARD,
        calculadora: {
          unidadNombre: 'PP Negro',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.9,
          defaultTon: 4,
        },
      },
    },

    'pead-natural': {
      slug: 'pead-natural',
      categoriaId: 'extrusion',
      categoriaNombre: 'Extrusión',
      nombre: 'PEAD Natural',
      nombreCompleto: 'PEAD Natural (Extrusión / Soplado)',
      menuImagen: '/media/pead-natural.jpg',
      hero: {
        etiqueta: 'Polietileno de Alta Densidad • Extrusión y Soplado',
        tituloLinea1: 'Alta densidad.',
        tituloLinea2: 'Estabilidad en cada soplado.',
        descripcion:
          'Polietileno de Alta Densidad (PEAD/HDPE) natural lechoso recuperado con viscosidad controlada, diseñado para soplado de envases, garrafas y extrusión continua.',
      },
      estudio: {
        tituloAncla: 'Estudio Visual',
        variantesEtiqueta: 'Grado seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Pellet PEAD Natural', imagen: '/media/pead-natural.jpg' },
          { id: 2, etiqueta: 'Pureza para Soplado', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Empaque Bulto 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'pead-nat-soplado',
            nombre: 'PEAD Natural Soplado',
            codigo: 'SERIE-HDN-01',
            hex: '#f1f5ec',
            claseCirculo: 'bg-[#f1f5ec] border-2 border-[#4ea505]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/pead-natural.jpg',
            descripcion:
              'Resistencia de fundido (melt strength) ideal para envases industriales, galones y pimpinas de pared uniforme.',
          },
          {
            id: 'pead-nat-extrusion',
            nombre: 'PEAD Natural Extrusión',
            codigo: 'SERIE-HDN-02',
            hex: '#85d208',
            claseCirculo: 'bg-[#85d208]',
            claseEscenario: 'from-[#4ea505] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-calidad.jpg',
            descripcion:
              'Desgasificado y filtrado en malla fina para láminas, perfiles y tubería con excelente acabado superficial.',
          },
          {
            id: 'pead-nat-estiba',
            nombre: 'Estiba Industrial 1 Ton',
            codigo: 'SERIE-HDN-TON',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#145304] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/granulometria-bulto.jpg',
            descripcion:
              '40 bultos sellados de 25 kg listos para líneas de soplado y extrusión de operación 24/7.',
          },
        ],
      },
      bento: {
        etiqueta: 'Ingeniería en PEAD',
        titulo: 'Formulado para extrusión sin interrupciones.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Resistencia de Fundido',
            titulo: 'Parison estable y espesor uniforme en soplado.',
            descripcion:
              'Seleccionamos exclusivamente envases y rechazos de Polietileno de Alta Densidad (HDPE) para conservar un bajo índice de fluidez ideal para soplado y extrusión industrial.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Pellet Calibrado',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Gránulo cilíndrico uniforme que garantiza presión estable en el cabezal de extrusión.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Resistencia Química',
            metrica: 'Alta ESCR',
            descripcion:
              'Excelente comportamiento frente a detergentes, químicos industriales y agrietamiento por estrés ambiental.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Desgasificación',
            metrica: 'Cero Burbujas',
            descripcion:
              'Extrusión con vacío y doble filtrado micrométrico para paredes limpias y libres de puntos negros.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Capacidad Planta',
            metrica: '+200 Ton',
            descripcion:
              'Abastecimiento constante en bultos de 25 kg rotulados por lote y grado de extrusión.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PEAD Natural • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Temperatura de Extrusión / Soplado',
            rangoTexto: '180 °C – 215 °C',
            porcentaje: 74,
            nota: 'Perfil ascendente suave para óptima estabilidad del parison',
          },
          {
            nombre: 'Estabilidad de Fundido (Melt Strength)',
            rangoTexto: 'Grado Soplado / Extrusión',
            porcentaje: 94,
            nota: 'Evita descolgamiento en envases medianos y grandes',
          },
          {
            nombre: 'Humedad Residual',
            rangoTexto: '< 0.12%',
            porcentaje: 96,
            nota: 'Desgasificación y secado controlado en planta',
          },
          {
            nombre: 'Pureza de Filtrado',
            rangoTexto: 'Malla Fina + Trampa Magnética',
            porcentaje: 97,
            nota: 'Libre de contaminantes que rasguen la película o el envase',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Propiedades Físicas',
            filas: [
              {
                parametro: 'Tipo de Polímero',
                valor: 'Polietileno de Alta Densidad (PEAD / HDPE) Natural',
                detalle: 'Segregado estrictamente para procesos de soplado y extrusión.',
              },
              {
                parametro: 'Tono Base',
                valor: 'Natural lechoso translúcido',
                detalle: 'Admite pigmentación directa en extrusora para cualquier color.',
              },
              {
                parametro: 'Geometría del Pellet',
                valor: 'Cilíndrico de 3.0 a 4.0 mm',
                detalle: 'Sin finos ni hebras para alimentación uniforme.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Extrusión',
            filas: [
              {
                parametro: 'Temperatura de Extrusora',
                valor: '180 °C – 215 °C',
                detalle: 'Cabezal recomendado entre 195 °C y 210 °C.',
              },
              {
                parametro: 'Aplicaciones Típicas',
                valor: 'Envases de aseo, galones, pimpinas, botellas industriales y láminas',
                detalle: 'Alta resistencia química y excelente sellado en molde.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Empaque',
            filas: [
              {
                parametro: 'Control de Pureza',
                valor: 'Lavado densimétrico + Desgasificación + Malla fina',
                detalle: 'Asegura paredes limpias sin perforaciones durante el soplado.',
              },
              {
                parametro: 'Presentación',
                valor: 'Bultos herméticos de 25 kg / Estiba 1 Tonelada',
                detalle: 'Rotulado técnico y trazabilidad de lote.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PEAD_STANDARD,
        calculadora: {
          unidadNombre: 'PEAD Natural',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.95,
          defaultTon: 2,
        },
      },
    },

    'pead-blanco': {
      slug: 'pead-blanco',
      categoriaId: 'extrusion',
      categoriaNombre: 'Extrusión',
      nombre: 'PEAD Blanco',
      nombreCompleto: 'PEAD Blanco (Extrusión / Soplado)',
      menuImagen: '/media/pead-blanco.jpg',
      hero: {
        etiqueta: 'Polietileno de Alta Densidad • Acabado Blanco Puro',
        tituloLinea1: 'Blancura limpia.',
        tituloLinea2: 'Precisión en envase industrial.',
        descripcion:
          'PEAD recuperado en blanco opaco de alta luminosidad, ideal para envases de aseo, cosmética industrial, bidones y productos extruidos de excelente presentación visual.',
      },
      estudio: {
        tituloAncla: 'Estudio Visual',
        variantesEtiqueta: 'Grado seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Pellet PEAD Blanco Opaco', imagen: '/media/pead-blanco.jpg' },
          { id: 2, etiqueta: 'Control de Pureza', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Bulto Hermético 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'pead-bl-luminoso',
            nombre: 'PEAD Blanco Alta Luminosidad',
            codigo: 'SERIE-HDB-01',
            hex: '#ffffff',
            claseCirculo: 'bg-white border-2 border-[#4ea505]',
            claseEscenario: 'from-slate-100 via-white to-[#85d208]/25',
            textoEscenario: 'text-[#1c7605]',
            imagen: '/media/pead-blanco.jpg',
            descripcion:
              'Blanco limpio y homogéneo con alta opacidad para envases soplados de acabado comercial.',
          },
          {
            id: 'pead-bl-soplado',
            nombre: 'PEAD Blanco Soplado Pesado',
            codigo: 'SERIE-HDB-02',
            hex: '#d9f99d',
            claseCirculo: 'bg-lime-200 border border-[#1c7605]',
            claseEscenario: 'from-[#4ea505] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-calidad.jpg',
            descripcion:
              'Alta resistencia al agrietamiento por estrés para envases de detergentes y químicos.',
          },
          {
            id: 'pead-bl-estiba',
            nombre: 'Estiba Industrial 1 Ton',
            codigo: 'SERIE-HDB-TON',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/granulometria-bulto.jpg',
            descripcion:
              'Empaque protegido contra humedad y polvo para conservar intacta la pureza del tono blanco.',
          },
        ],
      },
      bento: {
        etiqueta: 'Estética y Desempeño',
        titulo: 'Blancura homogénea sin sacrificar sostenibilidad.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Selección Cromática Estricta',
            titulo: 'Separación dedicada para máxima limpieza visual.',
            descripcion:
              'Procesamos únicamente material blanco clasificado pieza por pieza, con purga exhaustiva de extrusora y filtrado fino para eliminar puntos oscuros o variaciones de tono.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Pellet Uniforme',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Granulometría estandarizada que entrega excelente acabado superficial y brillo en envases soplados.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Temperatura',
            metrica: '180–210 °C',
            descripcion:
              'Ventana térmica controlada que protege la blancura y evita degradación en cabezal.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Resistencia',
            metrica: 'Alta Química',
            descripcion:
              'Apto para envasado de productos de limpieza, agroquímicos y soluciones industriales.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Suministro',
            metrica: 'Bulto 25 kg',
            descripcion:
              'Empaque sellado y rotulado por lote con capacidad de despacho continuo todo el año.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PEAD Blanco • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Temperatura de Extrusión / Soplado',
            rangoTexto: '180 °C – 210 °C',
            porcentaje: 72,
            nota: 'Preserva la luminosidad blanca sin amarilleo térmico',
          },
          {
            nombre: 'Limpieza Óptica y Filtrado',
            rangoTexto: 'Malla Fina Micrométrica',
            porcentaje: 98,
            nota: 'Doble filtrado que protege la estética del envase final',
          },
          {
            nombre: 'Geometría del Pellet',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 93,
            nota: 'Flujo parejo para espesores uniformes en soplado',
          },
          {
            nombre: 'Resistencia Química (ESCR)',
            rangoTexto: 'Alta Estabilidad',
            porcentaje: 90,
            nota: 'Ideal para envases de aseo, jabones y líquidos industriales',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Propiedades Físicas',
            filas: [
              {
                parametro: 'Tipo de Resina',
                valor: 'Polietileno de Alta Densidad (PEAD) Blanco',
                detalle: 'Grado soplado/extrusión seleccionado exclusivamente en base blanca.',
              },
              {
                parametro: 'Opacidad y Acabado',
                valor: 'Blanco opaco de alta luminosidad',
                detalle: 'Ahorra carga de dióxido de titanio en la producción del cliente.',
              },
              {
                parametro: 'Humedad Superficial',
                valor: '< 0.12%',
                detalle: 'Secado centrífugo + almacenamiento hermético.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Extrusión',
            filas: [
              {
                parametro: 'Temperatura de Proceso',
                valor: '180 °C – 210 °C',
                detalle: 'Estable en extrusoras mono-husillo y cabezales de acumulación.',
              },
              {
                parametro: 'Aplicaciones Típicas',
                valor: 'Envases de aseo, frascos, garrafas, tapas y láminas blancas',
                detalle: 'Excelente compatibilidad con etiquetas autoadhesivas y serigrafía.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Logística',
            filas: [
              {
                parametro: 'Empaque Comercial',
                valor: 'Bultos de 25 kg sellados / Estibas de 1 Tonelada',
                detalle: 'Trazabilidad completa por código de lote.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PEAD_STANDARD,
        calculadora: {
          unidadNombre: 'PEAD Blanco',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.95,
          defaultTon: 2,
        },
      },
    },

    'pead-negro': {
      slug: 'pead-negro',
      categoriaId: 'extrusion',
      categoriaNombre: 'Extrusión',
      nombre: 'PEAD Negro',
      nombreCompleto: 'PEAD Negro (Extrusión / Tubería / Soplado)',
      menuImagen: '/media/pead-negro.jpg',
      hero: {
        etiqueta: 'Polietileno de Alta Densidad • Uso Rudo y Exterior',
        tituloLinea1: 'Máxima tenacidad.',
        tituloLinea2: 'Hecho para trabajo pesado.',
        descripcion:
          'PEAD negro satinado con protección UV natural por pigmentación negra, diseñado para tubería corrugada, mangueras de riego, geomembranas y envases industriales de uso rudo.',
      },
      estudio: {
        tituloAncla: 'Estudio Visual',
        variantesEtiqueta: 'Grado seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Pellet PEAD Negro', imagen: '/media/pead-negro.jpg' },
          { id: 2, etiqueta: 'Uniformidad de Gránulo', imagen: '/media/hero-calidad.jpg' },
          { id: 3, etiqueta: 'Empaque Bulto 25 kg', imagen: '/media/granulometria-bulto.jpg' },
        ],
        variantes: [
          {
            id: 'pead-bk-tuberia',
            nombre: 'PEAD Negro Tubería y Riego',
            codigo: 'SERIE-HDBK-01',
            hex: '#171717',
            claseCirculo: 'bg-neutral-900',
            claseEscenario: 'from-neutral-900 via-neutral-800 to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/pead-negro.jpg',
            descripcion:
              'Alta resistencia a la intemperie, rayos UV y presión mecánica para tubería conduit, drenaje y riego.',
          },
          {
            id: 'pead-bk-soplado',
            nombre: 'PEAD Negro Soplado Industrial',
            codigo: 'SERIE-HDBK-02',
            hex: '#404040',
            claseCirculo: 'bg-neutral-700',
            claseEscenario: 'from-neutral-800 to-neutral-950',
            textoEscenario: 'text-white',
            imagen: '/media/hero-calidad.jpg',
            descripcion:
              'Para bidones de lubricantes, envases de agroquímicos y contenedores resistentes al impacto.',
          },
          {
            id: 'pead-bk-estiba',
            nombre: 'Suministro Programado',
            codigo: 'SERIE-HDBK-TON',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#1c7605] to-neutral-900',
            textoEscenario: 'text-white',
            imagen: '/media/granulometria-bulto.jpg',
            descripcion:
              'Abastecimiento mensual escalable en estibas de 1 tonelada con lotes homogéneos garantizados.',
          },
        ],
      },
      bento: {
        etiqueta: 'Ingeniería para Exterior',
        titulo: 'Durabilidad extrema en tubería y soplado.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Resistencia Intemperie y UV',
            titulo: 'Barrera natural contra radiación solar y químicos.',
            descripcion:
              'La dispersión homogénea de negro intenso brinda protección frente a degradación UV y excelente desempeño en ambientes húmedos, subterráneos o de alta exigencia química.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Pellet Calibrado',
            metrica: '3–4',
            unidad: 'mm',
            descripcion:
              'Alimentación continua sin puentes en tolva para líneas de extrusión de alta velocidad.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Temperatura',
            metrica: '185–220 °C',
            descripcion:
              'Estabilidad dimensional ideal para tubería lisa, corrugada y perfiles extruidos.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Filtrado Fino',
            metrica: 'Doble Etapa',
            descripcion:
              'Imanes de alta potencia y mallas de presión que garantizan paredes lisas sin grumos.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Capacidad Planta',
            metrica: '+200 Ton',
            descripcion:
              'Entrega inmediata en bultos herméticos de 25 kg o estibas industriales de 1 tonelada.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Línea PEAD Negro • Ficha Interactiva',
        titulo: 'Especificaciones Técnicas',
        metricasVisuales: [
          {
            nombre: 'Temperatura de Extrusión',
            rangoTexto: '185 °C – 220 °C',
            porcentaje: 77,
            nota: 'Perfil estable para cabezales de tubería y soplado industrial',
          },
          {
            nombre: 'Resistencia Mecánica y UV',
            rangoTexto: 'Uso Exterior / Pesado',
            porcentaje: 95,
            nota: 'Alto desempeño en mangueras, ductos y bidones de lubricante',
          },
          {
            nombre: 'Geometría del Pellet',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 92,
            nota: 'Corte limpio con mínima generación de polvo',
          },
          {
            nombre: 'Desgasificación y Filtrado',
            rangoTexto: 'Alta Densidad Sin Poros',
            porcentaje: 96,
            nota: 'Paredes compactas resistentes a presión e impacto',
          },
        ],
        categorias: [
          {
            id: 'fisicas',
            nombre: 'Propiedades Físicas',
            filas: [
              {
                parametro: 'Polímero Base',
                valor: 'Polietileno de Alta Densidad (PEAD) Negro',
                detalle: 'Formulado para extrusión de tubería, lámina y soplado industrial.',
              },
              {
                parametro: 'Acabado',
                valor: 'Negro satinado profundo y uniforme',
                detalle: 'Excelente barrera lumínica para productos fotosensibles.',
              },
              {
                parametro: 'Geometría',
                valor: 'Pellet cilíndrico de 3.0 a 4.0 mm',
                detalle: 'Cribado dinámico para máxima uniformidad.',
              },
            ],
          },
          {
            id: 'proceso',
            nombre: 'Parámetros de Extrusión',
            filas: [
              {
                parametro: 'Temperatura de Proceso',
                valor: '185 °C – 220 °C',
                detalle: 'Versátil para extrusión continua y moldeo por soplado.',
              },
              {
                parametro: 'Aplicaciones Típicas',
                valor: 'Tubería conduit/riego, bidones de aceite, láminas y contenedores',
                detalle: 'Alta tenacidad incluso en condiciones climáticas exigentes.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Calidad y Empaque',
            filas: [
              {
                parametro: 'Empaque Comercial',
                valor: 'Bultos de 25 kg sellados / Estibas de 1 Tonelada',
                detalle: 'Trazabilidad garantizada por lote.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_PEAD_STANDARD,
        calculadora: {
          unidadNombre: 'PEAD Negro',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 2.0,
          defaultTon: 5,
        },
      },
    },

    'servicio-procesamiento': {
      slug: 'servicio-procesamiento',
      categoriaId: 'empresa',
      categoriaNombre: 'Empresa',
      nombre: 'Servicio de Procesamiento',
      nombreCompleto: 'Servicio de Procesamiento (Maquila de Peletizado)',
      menuImagen: '/media/servicio-maquila.jpg',
      hero: {
        etiqueta: 'Soluciones Corporativas • Maquila Industrial',
        tituloLinea1: 'Tu material recuperado.',
        tituloLinea2: 'De vuelta como pellet premium.',
        descripcion:
          'Procesamos los rechazos, purgas y mermas plásticas de tu planta mediante molienda, lavado, extrusión, doble filtrado y peletizado con trazabilidad lote a lote.',
      },
      estudio: {
        tituloAncla: 'Modalidades de Maquila',
        variantesEtiqueta: 'Servicio seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Línea de Extrusión y Corte', imagen: '/media/servicio-maquila.jpg' },
          { id: 2, etiqueta: 'Planta +200 Ton/mes', imagen: '/media/hero-planta.jpg' },
          { id: 3, etiqueta: 'Entrega Rotulada 25 kg', imagen: '/media/hero-bultos.jpg' },
        ],
        variantes: [
          {
            id: 'maquila-pp',
            nombre: 'Maquila de Peletizado PP',
            codigo: 'SERV-MAQ-PP',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/servicio-maquila.jpg',
            descripcion:
              'Transformamos tus mermas de inyección o termoformado en pellet de PP de 3–4 mm listo para reingresar a tu línea.',
          },
          {
            id: 'maquila-pead',
            nombre: 'Maquila de Peletizado PEAD',
            codigo: 'SERV-MAQ-HD',
            hex: '#4ea505',
            claseCirculo: 'bg-[#4ea505]',
            claseEscenario: 'from-[#4ea505] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-planta.jpg',
            descripcion:
              'Peletizado especializado con desgasificación y malla fina para rechazos de soplado y extrusión.',
          },
          {
            id: 'maquila-integral',
            nombre: 'Maquila Integral (Llave en Mano)',
            codigo: 'SERV-MAQ-360',
            hex: '#85d208',
            claseCirculo: 'bg-[#85d208]',
            claseEscenario: 'from-[#145304] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-bultos.jpg',
            descripcion:
              'Incluye clasificación, lavado, molienda, masterización de color, peletizado y entrega en bultos rotulados.',
          },
        ],
      },
      bento: {
        etiqueta: 'Eficiencia Operativa',
        titulo: 'Convierte tus mermas en ahorro directo.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Trazabilidad Exclusiva de Lote',
            titulo: 'Tu material nunca se mezcla con terceros.',
            descripcion:
              'Ejecutamos protocolos de purga dedicada y control de peso entrada/salida para devolverte exactamente tu polímero recuperado con calidad estandarizada y máximo rendimiento.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Capacidad Dedicada',
            metrica: '+200',
            unidad: 'Ton/mes',
            descripcion:
              'Infraestructura escalable para atender desde lotes piloto hasta contratos industriales recurrentes.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Doble Filtrado',
            metrica: 'Imán + Malla',
            descripcion:
              'Eliminamos impurezas, restos metálicos y humedad para que el pellet proteja tu maquinaria.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Masterización',
            metrica: 'Color a Medida',
            descripcion:
              'Opción de igualación o homogenización de tono en unidad calefactora antes de extruir.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Entrega Flexible',
            metrica: '25 kg / Estiba',
            descripcion:
              'Despacho en bultos herméticos rotulados con el código interno y ficha de rendimiento de tu lote.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Maquila Industrial • Ficha Interactiva',
        titulo: 'Especificaciones del Servicio',
        metricasVisuales: [
          {
            nombre: 'Aprovechamiento de Polímero Útil',
            rangoTexto: 'Hasta 96% de Retorno',
            porcentaje: 96,
            nota: 'Control riguroso de pesaje entrada vs. producto terminado',
          },
          {
            nombre: 'Capacidad de Procesamiento',
            rangoTexto: 'Hasta 200 Ton / Mes',
            porcentaje: 90,
            nota: 'Turnos programables según volumen de tu industria',
          },
          {
            nombre: 'Estandarización de Pellet Entregado',
            rangoTexto: '3.0 – 4.0 mm',
            porcentaje: 94,
            nota: 'Listo para alimentar directamente inyectoras o extrusoras',
          },
          {
            nombre: 'Seguridad de Lote Dedicado',
            rangoTexto: '100% Trazable',
            porcentaje: 100,
            nota: 'Sin contaminación cruzada y con reporte técnico por orden',
          },
        ],
        categorias: [
          {
            id: 'alcance',
            nombre: 'Alcance de Procesos',
            filas: [
              {
                parametro: 'Polímeros Procesados',
                valor: 'Polipropileno (PP) y Polietileno de Alta Densidad (PEAD)',
                detalle: 'Recibimos piezas rechazadas, coladas, rebabas, molido o flake.',
              },
              {
                parametro: 'Operaciones Disponibles',
                valor: 'Selección, molienda 1×1 cm, lavado, secado, filtrado y peletizado',
                detalle: 'Puedes contratar el ciclo completo o solo la etapa de peletización.',
              },
              {
                parametro: 'Ajuste de Color',
                valor: 'Masterización térmica opcional',
                detalle: 'Estandarizamos el tono del material recuperado según tu especificación.',
              },
            ],
          },
          {
            id: 'calidad',
            nombre: 'Control y Entregables',
            filas: [
              {
                parametro: 'Reporte de Lote',
                valor: 'Balance de masa (kg ingresados vs. kg peletizados)',
                detalle: 'Transparencia total en rendimiento y humedad final.',
              },
              {
                parametro: 'Empaque de Retorno',
                valor: 'Bultos de 25 kg o Estibas de 1 Tonelada',
                detalle: 'Rotulados con referencia del cliente y número de orden.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_SERVICIO_STANDARD,
        calculadora: {
          unidadNombre: 'Maquila de Peletizado',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.9,
          defaultTon: 5,
        },
      },
    },

    'soporte-residuos': {
      slug: 'soporte-residuos',
      categoriaId: 'empresa',
      categoriaNombre: 'Empresa',
      nombre: 'Soporte a Residuos para Procesamiento',
      nombreCompleto: 'Soporte a Residuos para Procesamiento',
      menuImagen: '/media/soporte-residuos.jpg',
      hero: {
        etiqueta: 'Economía Circular • Gestión de Residuos Plásticos',
        tituloLinea1: 'Cero desperdicio.',
        tituloLinea2: 'Pasivos convertidos en valor.',
        descripcion:
          'Acompañamos a tu empresa en la clasificación, diagnóstico técnico, valorización y reintegración de residuos plásticos industriales bajo trazabilidad ambiental.',
      },
      estudio: {
        tituloAncla: 'Programas de Soporte',
        variantesEtiqueta: 'Programa seleccionado:',
        vistas: [
          { id: 1, etiqueta: 'Clasificación y Flake 1×1 cm', imagen: '/media/soporte-residuos.jpg' },
          { id: 2, etiqueta: 'Planta Cero Desperdicio', imagen: '/media/hero-planta.jpg' },
          { id: 3, etiqueta: 'Retorno a Cadena Productiva', imagen: '/media/hero-bultos.jpg' },
        ],
        variantes: [
          {
            id: 'soporte-diagnostico',
            nombre: 'Diagnóstico y Segregación',
            codigo: 'CIRC-SOP-01',
            hex: '#85d208',
            claseCirculo: 'bg-[#85d208]',
            claseEscenario: 'from-[#1c7605] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/soporte-residuos.jpg',
            descripcion:
              'Evaluamos tus flujos de merma plástica para separar eficientemente PP, PEAD y colores desde la fuente.',
          },
          {
            id: 'soporte-valorizacion',
            nombre: 'Valorización 100% Circular',
            codigo: 'CIRC-SOP-02',
            hex: '#4ea505',
            claseCirculo: 'bg-[#4ea505]',
            claseEscenario: 'from-[#4ea505] to-[#1c7605]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-planta.jpg',
            descripcion:
              'Reintegramos el 100% del polímero apto al proceso térmico y redireccionamos subproductos a líneas de segunda vida.',
          },
          {
            id: 'soporte-certificacion',
            nombre: 'Indicadores de Sostenibilidad',
            codigo: 'CIRC-SOP-ESG',
            hex: '#1c7605',
            claseCirculo: 'bg-[#1c7605]',
            claseEscenario: 'from-[#145304] to-[#4ea505]',
            textoEscenario: 'text-white',
            imagen: '/media/hero-bultos.jpg',
            descripcion:
              'Cuantificamos el plástico desviado de rellenos y la huella de carbono mitigada para tus reportes corporativos.',
          },
        ],
      },
      bento: {
        etiqueta: 'Estrategia Cero Desperdicio',
        titulo: 'Impacto ambiental cuantificable para tu marca.',
        tarjetas: [
          {
            tipo: 'grande-oscuro',
            etiqueta: 'Cierre Total del Ciclo',
            titulo: 'Retorno al flujo y segunda vida para cada gramo.',
            descripcion:
              'Los rechazos de filtrado y cribado no terminan en rellenos sanitarios: el polímero apto regresa a molienda y el remanente se valoriza hacia líneas técnicas de menor exigencia.',
          },
          {
            tipo: 'metrica-claro',
            etiqueta: 'Valorización',
            metrica: '100%',
            unidad: 'Circular',
            descripcion:
              'Transformamos tus pasivos ambientales en recursos económicos reutilizables.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Huella de Carbono',
            metrica: '-1.9 kg CO₂',
            descripcion:
              'Reducción estimada por cada kilogramo de plástico recuperado frente a resina virgen.',
          },
          {
            tipo: 'blanca',
            etiqueta: 'Asesoría Técnica',
            metrica: 'En Planta',
            descripcion:
              'Acompañamiento para optimizar la separación en origen y maximizar el valor de tu residuo.',
          },
          {
            tipo: 'verde-medio',
            etiqueta: 'Respaldo ESG',
            metrica: 'Trazabilidad',
            descripcion:
              'Soporte documental de aprovechamiento de material para tus metas de sostenibilidad.',
          },
        ],
      },
      especificaciones: {
        etiqueta: 'Soporte a Residuos • Ficha Interactiva',
        titulo: 'Alcance Técnico y Ambiental',
        metricasVisuales: [
          {
            nombre: 'Tasa de Cierre de Ciclo',
            rangoTexto: '100% Cero Desperdicio',
            porcentaje: 100,
            nota: 'Aprovechamiento integral entre línea primaria y segunda vida',
          },
          {
            nombre: 'Mitigación de CO₂ Equivalente',
            rangoTexto: '~1.9 Ton CO₂ / Ton Recuperada',
            porcentaje: 92,
            nota: 'Aporte directo a indicadores ESG y responsabilidad ambiental',
          },
          {
            nombre: 'Velocidad de Respuesta Logística',
            rangoTexto: 'Recolección y Recepción Programada',
            porcentaje: 88,
            nota: 'Coordinación continua para evitar acumulación en tu planta',
          },
          {
            nombre: 'Control de Calidad de Entrada',
            rangoTexto: 'Identificación por Polímero y Color',
            porcentaje: 95,
            nota: 'Maximiza el retorno económico de cada lote recuperado',
          },
        ],
        categorias: [
          {
            id: 'residuos',
            nombre: 'Materiales Aceptados',
            filas: [
              {
                parametro: 'Tipos de Plástico',
                valor: 'PP (Polipropileno) y PEAD (Polietileno de Alta Densidad)',
                detalle: 'Envases, cajas, tapas, coladas, piezas defectuosas, tortas y molido.',
              },
              {
                parametro: 'Condición de Recepción',
                valor: 'Material post-industrial limpio o con etiquetas/residuos leves',
                detalle: 'Evaluamos el nivel de suciedad para definir lavado y rendimiento.',
              },
            ],
          },
          {
            id: 'beneficios',
            nombre: 'Beneficios Corporativos',
            filas: [
              {
                parametro: 'Reducción de Costos',
                valor: 'Elimina costos de disposición final en relleno sanitario',
                detalle: 'Convierte un gasto recurrente en materia prima o crédito de valorización.',
              },
              {
                parametro: 'Valor de Marca',
                valor: 'Impulso directo a metas de Economía Circular y ESG',
                detalle: 'Trazabilidad clara del volumen aprovechado mes a mes.',
              },
            ],
          },
        ],
        etapasProceso: ETAPAS_SERVICIO_STANDARD,
        calculadora: {
          unidadNombre: 'Valorización de Residuos',
          kgPorBulto: 25,
          bultosPorEstiba: 40,
          co2PorKg: 1.9,
          defaultTon: 3,
        },
      },
    },
  },
}
