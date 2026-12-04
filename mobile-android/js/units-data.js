/**
 * MedidaMestre - Base de dados de unidades de medida e conteúdo didático
 * 100% local, sem dependências externas.
 */

window.UNIT_CATEGORIES = [
  {
    id: 'length',
    name: 'Comprimento',
    group: 'Básicas',
    icon: 'length',
    baseUnit: 'm',
    type: 'linear',
    description: 'Mede distâncias, alturas, larguras e comprimentos lineares.',
    generalTip: 'No Sistema Métrico (km → hm → dam → m → dm → cm → mm), cada degrau para a direita multiplica por 10 e cada degrau para a esquerda divide por 10.',
    units: [
      { id: 'mm', name: 'Milímetro', symbol: 'mm', factor: 0.001, metricExp: -3 },
      { id: 'cm', name: 'Centímetro', symbol: 'cm', factor: 0.01, metricExp: -2 },
      { id: 'dm', name: 'Decímetro', symbol: 'dm', factor: 0.1, metricExp: -1 },
      { id: 'm', name: 'Metro', symbol: 'm', factor: 1, metricExp: 0 },
      { id: 'dam', name: 'Decâmetro', symbol: 'dam', factor: 10, metricExp: 1 },
      { id: 'hm', name: 'Hectômetro', symbol: 'hm', factor: 100, metricExp: 2 },
      { id: 'km', name: 'Quilômetro', symbol: 'km', factor: 1000, metricExp: 3 },
      { id: 'in', name: 'Polegada', symbol: 'pol', factor: 0.0254 },
      { id: 'ft', name: 'Pé', symbol: 'pé', factor: 0.3048 },
      { id: 'yd', name: 'Jarda', symbol: 'yd', factor: 0.9144 },
      { id: 'mi', name: 'Milha terrestre', symbol: 'mi', factor: 1609.344 },
      { id: 'nmi', name: 'Milha náutica', symbol: 'M', factor: 1852 }
    ]
  },
  {
    id: 'mass',
    name: 'Massa / Peso',
    group: 'Básicas',
    icon: 'mass',
    baseUnit: 'kg',
    type: 'linear',
    description: 'Mede a quantidade de matéria de um corpo (popularmente chamado de peso).',
    generalTip: 'No sistema métrico de massa, cada milhar muda o prefixo: 1 t = 1.000 kg, 1 kg = 1.000 g e 1 g = 1.000 mg.',
    units: [
      { id: 'mg', name: 'Miligrama', symbol: 'mg', factor: 0.000001, metricExp: -6 },
      { id: 'g', name: 'Grama', symbol: 'g', factor: 0.001, metricExp: -3 },
      { id: 'kg', name: 'Quilograma', symbol: 'kg', factor: 1, metricExp: 0 },
      { id: 't', name: 'Tonelada', symbol: 't', factor: 1000, metricExp: 3 },
      { id: 'oz', name: 'Onça', symbol: 'oz', factor: 0.028349523125 },
      { id: 'lb', name: 'Libra', symbol: 'lb', factor: 0.45359237 },
      { id: 'arroba', name: 'Arroba (Brasil)', symbol: '@', factor: 15 },
      { id: 'st', name: 'Stone', symbol: 'st', factor: 6.35029318 }
    ]
  },
  {
    id: 'temperature',
    name: 'Temperatura',
    group: 'Básicas',
    icon: 'temperature',
    baseUnit: 'c',
    type: 'temperature',
    description: 'Mede o grau de agitação térmica das partículas (calor/frio).',
    generalTip: 'Diferente de outras grandezas, temperatura não usa apenas multiplicação: as escalas têm pontos zero diferentes (ex.: 0 °C = 32 °F = 273,15 K).',
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C' },
      { id: 'f', name: 'Fahrenheit', symbol: '°F' },
      { id: 'k', name: 'Kelvin', symbol: 'K' },
      { id: 'r', name: 'Rankine', symbol: '°R' }
    ]
  },
  {
    id: 'time',
    name: 'Tempo',
    group: 'Básicas',
    icon: 'time',
    baseUnit: 's',
    type: 'linear',
    description: 'Mede a duração de eventos e intervalos temporais.',
    generalTip: 'O tempo usa base sexagesimal (60): 1 hora tem 60 minutos e 1 minuto tem 60 segundos. Logo, 1 hora = 60 × 60 = 3.600 segundos.',
    units: [
      { id: 'ms', name: 'Milissegundo', symbol: 'ms', factor: 0.001 },
      { id: 's', name: 'Segundo', symbol: 's', factor: 1 },
      { id: 'min', name: 'Minuto', symbol: 'min', factor: 60 },
      { id: 'h', name: 'Hora', symbol: 'h', factor: 3600 },
      { id: 'd', name: 'Dia', symbol: 'd', factor: 86400 },
      { id: 'wk', name: 'Semana', symbol: 'sem', factor: 604800 },
      { id: 'mo', name: 'Mês comercial (30 d)', symbol: 'mês', factor: 2592000 },
      { id: 'yr', name: 'Ano comum (365 d)', symbol: 'ano', factor: 31536000 }
    ]
  },
  {
    id: 'area',
    name: 'Área',
    group: 'Básicas',
    icon: 'area',
    baseUnit: 'm2',
    type: 'linear',
    dimension: 2,
    description: 'Mede a extensão de superfícies bidimensionais (largura × comprimento).',
    generalTip: 'Como área tem 2 dimensões, cada degrau da escada métrica vale 10² = 100! Por exemplo: 1 m = 100 cm, então 1 m² = 100 × 100 = 10.000 cm².',
    units: [
      { id: 'mm2', name: 'Milímetro quadrado', symbol: 'mm²', factor: 0.000001, metricExp: -6 },
      { id: 'cm2', name: 'Centímetro quadrado', symbol: 'cm²', factor: 0.0001, metricExp: -4 },
      { id: 'dm2', name: 'Decímetro quadrado', symbol: 'dm²', factor: 0.01, metricExp: -2 },
      { id: 'm2', name: 'Metro quadrado', symbol: 'm²', factor: 1, metricExp: 0 },
      { id: 'ha', name: 'Hectare', symbol: 'ha', factor: 10000, metricExp: 4 },
      { id: 'km2', name: 'Quilômetro quadrado', symbol: 'km²', factor: 1000000, metricExp: 6 },
      { id: 'in2', name: 'Polegada quadrada', symbol: 'pol²', factor: 0.00064516 },
      { id: 'ft2', name: 'Pé quadrado', symbol: 'pé²', factor: 0.09290304 },
      { id: 'ac', name: 'Acre', symbol: 'ac', factor: 4046.8564224 },
      { id: 'alq_sp', name: 'Alqueire paulista', symbol: 'alq (SP)', factor: 24200 }
    ]
  },
  {
    id: 'volume',
    name: 'Volume / Capacidade',
    group: 'Básicas',
    icon: 'volume',
    baseUnit: 'l',
    type: 'linear',
    dimension: 3,
    description: 'Mede o espaço tridimensional ocupado por líquidos, gases ou sólidos.',
    generalTip: 'Relação de ouro: 1 litro (L) = 1 dm³ = 1.000 mL = 1.000 cm³, e 1 m³ = 1.000 litros! Em unidades cúbicas, cada degrau métrico vale 10³ = 1.000.',
    units: [
      { id: 'ml', name: 'Mililitro', symbol: 'mL', factor: 0.001, metricExp: -3 },
      { id: 'cm3', name: 'Centímetro cúbico', symbol: 'cm³', factor: 0.001, metricExp: -3 },
      { id: 'cl', name: 'Centilitro', symbol: 'cL', factor: 0.01, metricExp: -2 },
      { id: 'l', name: 'Litro', symbol: 'L', factor: 1, metricExp: 0 },
      { id: 'dm3', name: 'Decímetro cúbico', symbol: 'dm³', factor: 1, metricExp: 0 },
      { id: 'm3', name: 'Metro cúbico', symbol: 'm³', factor: 1000, metricExp: 3 },
      { id: 'tsp', name: 'Colher de chá', symbol: 'col. chá', factor: 0.005 },
      { id: 'tbsp', name: 'Colher de sopa', symbol: 'col. sopa', factor: 0.015 },
      { id: 'cup', name: 'Xícara (Brasil)', symbol: 'xíc', factor: 0.24 },
      { id: 'floz', name: 'Onça fluida (EUA)', symbol: 'fl oz', factor: 0.0295735295625 },
      { id: 'gal', name: 'Galão (EUA)', symbol: 'gal', factor: 3.785411784 },
      { id: 'bbl', name: 'Barril de petróleo', symbol: 'bbl', factor: 158.987294928 }
    ]
  },
  {
    id: 'speed',
    name: 'Velocidade',
    group: 'Física & Engenharia',
    icon: 'speed',
    baseUnit: 'ms',
    type: 'linear',
    description: 'Mede a taxa de variação de distância por unidade de tempo.',
    generalTip: 'O fator mágico 3,6 vem de 1 km = 1.000 m e 1 h = 3.600 s: 3.600 ÷ 1.000 = 3,6. De km/h para m/s, divida por 3,6; de m/s para km/h, multiplique por 3,6.',
    units: [
      { id: 'ms', name: 'Metro por segundo', symbol: 'm/s', factor: 1 },
      { id: 'kmh', name: 'Quilômetro por hora', symbol: 'km/h', factor: 1 / 3.6 },
      { id: 'mph', name: 'Milha por hora', symbol: 'mph', factor: 0.44704 },
      { id: 'kn', name: 'Nó (náutico)', symbol: 'nó', factor: 1852 / 3600 },
      { id: 'fts', name: 'Pé por segundo', symbol: 'pé/s', factor: 0.3048 },
      { id: 'mach', name: 'Mach (ao nível do mar)', symbol: 'Mach', factor: 343 }
    ]
  },
  {
    id: 'data',
    name: 'Dados Digitais',
    group: 'Cotidiano & Digital',
    icon: 'data',
    baseUnit: 'B',
    type: 'linear',
    description: 'Mede capacidade de armazenamento e tamanho de arquivos digitais.',
    generalTip: '1 byte (B) = 8 bits (b). Prefixos decimais (KB, MB, GB) usam potências de 1.000 (10³), enquanto prefixos binários (KiB, MiB, GiB) usam potências de 1.024 (2¹⁰).',
    units: [
      { id: 'bit', name: 'Bit', symbol: 'b', factor: 0.125 },
      { id: 'B', name: 'Byte', symbol: 'B', factor: 1 },
      { id: 'KB', name: 'Kilobyte (decimal)', symbol: 'KB', factor: 1e3 },
      { id: 'MB', name: 'Megabyte (decimal)', symbol: 'MB', factor: 1e6 },
      { id: 'GB', name: 'Gigabyte (decimal)', symbol: 'GB', factor: 1e9 },
      { id: 'TB', name: 'Terabyte (decimal)', symbol: 'TB', factor: 1e12 },
      { id: 'KiB', name: 'Kibibyte (binário)', symbol: 'KiB', factor: 1024 },
      { id: 'MiB', name: 'Mebibyte (binário)', symbol: 'MiB', factor: 1048576 },
      { id: 'GiB', name: 'Gibibyte (binário)', symbol: 'GiB', factor: 1073741824 },
      { id: 'TiB', name: 'Tebibyte (binário)', symbol: 'TiB', factor: 1099511627776 }
    ]
  },
  {
    id: 'pressure',
    name: 'Pressão',
    group: 'Física & Engenharia',
    icon: 'pressure',
    baseUnit: 'pa',
    type: 'linear',
    description: 'Mede a força aplicada perpendicularmente por unidade de área (P = F / A).',
    generalTip: '1 Pascal (Pa) = 1 N/m². A pressão atmosférica padrão ao nível do mar é 1 atm = 101.325 Pa ≈ 1,013 bar ≈ 14,7 psi ≈ 760 mmHg.',
    units: [
      { id: 'pa', name: 'Pascal', symbol: 'Pa', factor: 1 },
      { id: 'kpa', name: 'Quilopascal', symbol: 'kPa', factor: 1000 },
      { id: 'mpa', name: 'Megapascal', symbol: 'MPa', factor: 1000000 },
      { id: 'bar', name: 'Bar', symbol: 'bar', factor: 100000 },
      { id: 'atm', name: 'Atmosfera padrão', symbol: 'atm', factor: 101325 },
      { id: 'mmhg', name: 'Milímetro de mercúrio', symbol: 'mmHg', factor: 133.322368421 },
      { id: 'psi', name: 'Libra por pol² (PSI)', symbol: 'psi', factor: 6894.757293168 }
    ]
  },
  {
    id: 'energy',
    name: 'Energia',
    group: 'Física & Engenharia',
    icon: 'energy',
    baseUnit: 'j',
    type: 'linear',
    description: 'Mede a capacidade de realizar trabalho ou transferir calor.',
    generalTip: 'No SI a energia é medida em Joules (J). Em alimentos usamos kcal (1 cal ≈ 4,184 J) e na conta de luz usamos kWh (1 kWh = 3.600.000 J).',
    units: [
      { id: 'j', name: 'Joule', symbol: 'J', factor: 1 },
      { id: 'kj', name: 'Quilojoule', symbol: 'kJ', factor: 1000 },
      { id: 'cal', name: 'Caloria', symbol: 'cal', factor: 4.184 },
      { id: 'kcal', name: 'Quilocaloria', symbol: 'kcal', factor: 4184 },
      { id: 'wh', name: 'Watt-hora', symbol: 'Wh', factor: 3600 },
      { id: 'kwh', name: 'Quilowatt-hora', symbol: 'kWh', factor: 3600000 },
      { id: 'btu', name: 'BTU', symbol: 'BTU', factor: 1055.05585262 },
      { id: 'ev', name: 'Elétron-volt', symbol: 'eV', factor: 1.602176634e-19 }
    ]
  },
  {
    id: 'power',
    name: 'Potência',
    group: 'Física & Engenharia',
    icon: 'power',
    baseUnit: 'w',
    type: 'linear',
    description: 'Mede a rapidez com que a energia é consumida ou transferida (P = E / t).',
    generalTip: '1 Watt (W) = 1 Joule por segundo. Em motores, 1 cavalo-vapor (cv) ≈ 735,5 W e 1 horsepower (hp) ≈ 745,7 W.',
    units: [
      { id: 'w', name: 'Watt', symbol: 'W', factor: 1 },
      { id: 'kw', name: 'Quilowatt', symbol: 'kW', factor: 1000 },
      { id: 'mw', name: 'Megawatt', symbol: 'MW', factor: 1000000 },
      { id: 'cv', name: 'Cavalo-vapor (métrico)', symbol: 'cv', factor: 735.49875 },
      { id: 'hp', name: 'Horsepower (mecânico)', symbol: 'hp', factor: 745.699871582 },
      { id: 'btuh', name: 'BTU por hora', symbol: 'BTU/h', factor: 1055.05585262 / 3600 }
    ]
  },
  {
    id: 'angle',
    name: 'Ângulo',
    group: 'Física & Engenharia',
    icon: 'angle',
    baseUnit: 'deg',
    type: 'linear',
    description: 'Mede a abertura entre duas semirretas com a mesma origem.',
    generalTip: 'Uma volta completa tem 360° ou 2π radianos. Logo, meia volta equivale a 180° = π radianos (π ≈ 3,14159).',
    units: [
      { id: 'deg', name: 'Grau', symbol: '°', factor: 1 },
      { id: 'rad', name: 'Radiano', symbol: 'rad', factor: 180 / Math.PI },
      { id: 'grad', name: 'Grado', symbol: 'gon', factor: 0.9 },
      { id: 'turn', name: 'Volta completa', symbol: 'volta', factor: 360 },
      { id: 'arcmin', name: 'Minuto de arco', symbol: '′', factor: 1 / 60 },
      { id: 'arcsec', name: 'Segundo de arco', symbol: '″', factor: 1 / 3600 }
    ]
  },
  {
    id: 'frequency',
    name: 'Frequência',
    group: 'Física & Engenharia',
    icon: 'frequency',
    baseUnit: 'hz',
    type: 'linear',
    description: 'Mede o número de ciclos ou repetições que ocorrem por segundo.',
    generalTip: '1 Hertz (Hz) = 1 ciclo por segundo. Para converter RPM (rotações por minuto) em Hz, basta dividir por 60.',
    units: [
      { id: 'hz', name: 'Hertz', symbol: 'Hz', factor: 1 },
      { id: 'khz', name: 'Quilohertz', symbol: 'kHz', factor: 1e3 },
      { id: 'mhz', name: 'Megahertz', symbol: 'MHz', factor: 1e6 },
      { id: 'ghz', name: 'Gigahertz', symbol: 'GHz', factor: 1e9 },
      { id: 'rpm', name: 'Rotações por minuto', symbol: 'RPM', factor: 1 / 60 }
    ]
  },
  {
    id: 'force',
    name: 'Força',
    group: 'Física & Engenharia',
    icon: 'force',
    baseUnit: 'n',
    type: 'linear',
    description: 'Mede a interação capaz de alterar o estado de movimento de um corpo (F = m × a).',
    generalTip: '1 Newton (N) é a força para acelerar 1 kg a 1 m/s². Na Terra (g ≈ 9,80665 m/s²), 1 kgf ≈ 9,81 N.',
    units: [
      { id: 'n', name: 'Newton', symbol: 'N', factor: 1 },
      { id: 'kn', name: 'Quilonewton', symbol: 'kN', factor: 1000 },
      { id: 'kgf', name: 'Quilograma-força', symbol: 'kgf', factor: 9.80665 },
      { id: 'lbf', name: 'Libra-força', symbol: 'lbf', factor: 4.4482216152605 },
      { id: 'dyn', name: 'Dina', symbol: 'dyn', factor: 0.00001 }
    ]
  },
  {
    id: 'fuel',
    name: 'Consumo Combustível',
    group: 'Cotidiano & Digital',
    icon: 'fuel',
    baseUnit: 'kml',
    type: 'fuel',
    description: 'Mede a eficiência energética de veículos (distância por volume ou volume por distância).',
    generalTip: 'Atenção: km/L e L/100km são inversamente proporcionais! Quanto maior o km/L, menor o L/100km. Fórmula direta: L/100km = 100 ÷ (km/L).',
    units: [
      { id: 'kml', name: 'Quilômetros por litro', symbol: 'km/L' },
      { id: 'l100', name: 'Litros por 100 km', symbol: 'L/100km' },
      { id: 'mpg_us', name: 'Milhas por galão (EUA)', symbol: 'mpg (EUA)' },
      { id: 'mpg_uk', name: 'Milhas por galão (UK)', symbol: 'mpg (UK)' }
    ]
  },
  {
    id: 'density',
    name: 'Densidade',
    group: 'Física & Engenharia',
    icon: 'density',
    baseUnit: 'kgm3',
    type: 'linear',
    description: 'Mede a concentração de massa em um determinado volume (d = m / V).',
    generalTip: 'A água pura tem densidade de 1 g/cm³ = 1 kg/L = 1.000 kg/m³. Por isso, converter g/cm³ para kg/m³ é sempre multiplicar por 1.000.',
    units: [
      { id: 'kgm3', name: 'Quilograma por m³', symbol: 'kg/m³', factor: 1 },
      { id: 'gcm3', name: 'Grama por cm³', symbol: 'g/cm³', factor: 1000 },
      { id: 'gl', name: 'Grama por litro', symbol: 'g/L', factor: 1 },
      { id: 'kgl', name: 'Quilograma por litro', symbol: 'kg/L', factor: 1000 },
      { id: 'lbft3', name: 'Libra por pé³', symbol: 'lb/pé³', factor: 16.01846337 }
    ]
  }
];
