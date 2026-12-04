/**
 * MedidaMestre - Motor de cálculos, explicações passo a passo e gerador de quiz
 */

window.MathEngine = (function () {
  function parseLocaleNumber(raw) {
    if (typeof raw === 'number') return raw;
    if (raw === null || raw === undefined) return NaN;
    let str = String(raw).trim();
    if (!str) return NaN;
    // Remove spaces
    str = str.replace(/\s+/g, '');
    // If both dot and comma exist, decide which is decimal separator (last one wins)
    const lastComma = str.lastIndexOf(',');
    const lastDot = str.lastIndexOf('.');
    if (lastComma > -1 && lastDot > -1) {
      if (lastComma > lastDot) {
        str = str.replace(/\./g, '').replace(',', '.');
      } else {
        str = str.replace(/,/g, '');
      }
    } else if (lastComma > -1) {
      str = str.replace(',', '.');
    }
    return Number(str);
  }

  function cleanFloat(num) {
    if (!Number.isFinite(num)) return num;
    if (Math.abs(num) < 1e-15) return 0;
    return Number(num.toPrecision(12));
  }

  function formatNumber(num, maxDecimals = 6) {
    if (!Number.isFinite(num)) return '—';
    const cleaned = cleanFloat(num);
    if (cleaned === 0) return '0';
    const abs = Math.abs(cleaned);
    if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
      return cleaned.toExponential(4).replace('.', ',').replace('e+', ' × 10^').replace('e-', ' × 10^-');
    }
    return cleaned.toLocaleString('pt-BR', {
      maximumFractionDigits: maxDecimals
    });
  }

  function formatRawForCopy(num) {
    if (!Number.isFinite(num)) return '';
    return String(cleanFloat(num));
  }

  function getCategory(catId) {
    return window.UNIT_CATEGORIES.find(c => c.id === catId) || window.UNIT_CATEGORIES[0];
  }

  function getUnit(category, unitId) {
    return category.units.find(u => u.id === unitId) || category.units[0];
  }

  // ---------- TEMPERATURE ----------
  function convertTemperature(value, fromId, toId) {
    const vStr = formatNumber(value);
    if (fromId === toId) {
      return {
        result: value,
        formula: 'Valor de origem = Valor de destino',
        operationBadge: 'Mesma unidade',
        steps: [
          {
            title: 'Unidades idênticas',
            expression: `${vStr} = ${vStr}`,
            explanation: 'Como a unidade de origem e a de destino são iguais, o valor permanece inalterado.'
          }
        ],
        whyItWorks: 'Não há mudança de escala térmica.',
        mentalTip: 'Mesma escala, mesmo valor!'
      };
    }

    // Helper: direct common pairs
    if (fromId === 'c' && toId === 'f') {
      const step1 = cleanFloat(value * 1.8);
      const result = cleanFloat(step1 + 32);
      return {
        result,
        formula: '°F = (°C × 1,8) + 32   ou   °F = (°C × 9 ÷ 5) + 32',
        operationBadge: '× 1,8 + 32',
        steps: [
          {
            title: '1. Multiplicar o valor em °C por 1,8 (ou por 9 e dividir por 5)',
            expression: `${vStr} × 1,8 = ${formatNumber(step1)}`,
            explanation: 'Cada grau Celsius equivale a 1,8 graus Fahrenheit, pois entre o congelamento e a ebulição da água há 100 °C e 180 °F (180 ÷ 100 = 1,8).'
          },
          {
            title: '2. Somar 32 para ajustar o ponto zero',
            expression: `${formatNumber(step1)} + 32 = ${formatNumber(result)} °F`,
            explanation: 'O ponto de congelamento da água é 0 °C, mas na escala Fahrenheit é 32 °F. Por isso somamos 32.'
          }
        ],
        whyItWorks: 'A escala Fahrenheit tem divisões menores (180 partes entre gelo e vapor vs. 100 partes no Celsius) e começa em 32 °F onde o Celsius marca 0 °C.',
        mentalTip: 'Cálculo mental rápido: dobre o valor em °C, tire 10% desse dobro e some 32. (Ex.: 20 °C → dobro 40 → menos 4 = 36 → + 32 = 68 °F!)'
      };
    }

    if (fromId === 'f' && toId === 'c') {
      const step1 = cleanFloat(value - 32);
      const result = cleanFloat(step1 / 1.8);
      return {
        result,
        formula: '°C = (°F − 32) ÷ 1,8   ou   °C = (°F − 32) × 5 ÷ 9',
        operationBadge: '− 32 ÷ 1,8',
        steps: [
          {
            title: '1. Subtrair 32 para alinhar o ponto zero',
            expression: `${vStr} − 32 = ${formatNumber(step1)}`,
            explanation: 'Primeiro removemos o deslocamento de 32 °F referente ao ponto de congelamento da água.'
          },
          {
            title: '2. Dividir o resultado por 1,8 (ou multiplicar por 5 e dividir por 9)',
            expression: `${formatNumber(step1)} ÷ 1,8 = ${formatNumber(result)} °C`,
            explanation: 'Como 1 °C vale 1,8 °F, dividimos por 1,8 para converter o tamanho dos graus.'
          }
        ],
        whyItWorks: 'Fazemos exatamente o processo inverso da ida: primeiro desfazemos a soma (+ 32 → − 32) e depois a multiplicação (× 1,8 → ÷ 1,8).',
        mentalTip: 'Aproximação mental rápida: subtraia 30 e divida por 2. (Ex.: 70 °F → 70 − 30 = 40 → ÷ 2 ≈ 20 °C; o exato é 21,1 °C).'
      };
    }

    if (fromId === 'c' && toId === 'k') {
      const result = cleanFloat(value + 273.15);
      return {
        result,
        formula: 'K = °C + 273,15',
        operationBadge: '+ 273,15',
        steps: [
          {
            title: '1. Somar 273,15 ao valor em Celsius',
            expression: `${vStr} + 273,15 = ${formatNumber(result)} K`,
            explanation: 'O tamanho de 1 Kelvin é idêntico ao de 1 °C; a única diferença é que 0 K é o zero absoluto (−273,15 °C).'
          }
        ],
        whyItWorks: 'Kelvin é a escala absoluta do Sistema Internacional. Como os degraus têm o mesmo tamanho que o Celsius, basta deslocar 273,15 unidades.',
        mentalTip: 'Para estimar rápido, basta somar 273 ao valor em °C.'
      };
    }

    if (fromId === 'k' && toId === 'c') {
      const result = cleanFloat(value - 273.15);
      return {
        result,
        formula: '°C = K − 273,15',
        operationBadge: '− 273,15',
        steps: [
          {
            title: '1. Subtrair 273,15 do valor em Kelvin',
            expression: `${vStr} − 273,15 = ${formatNumber(result)} °C`,
            explanation: 'Como 0 °C corresponde a 273,15 K, subtraímos esse deslocamento.'
          }
        ],
        whyItWorks: 'Os intervalos de 1 K e 1 °C são iguais; muda apenas o ponto zero da escala.',
        mentalTip: 'Subtraia 273 de cabeça para uma aproximação excelente (ex.: 300 K ≈ 27 °C).'
      };
    }

    // General temperature conversion via Celsius
    let celsius;
    const steps = [];
    let formulaToC = '';
    if (fromId === 'c') {
      celsius = value;
    } else if (fromId === 'f') {
      celsius = cleanFloat((value - 32) / 1.8);
      formulaToC = '°C = (°F − 32) ÷ 1,8';
      steps.push({
        title: '1. Converter Fahrenheit para Celsius (escala ponte)',
        expression: `(${vStr} − 32) ÷ 1,8 = ${formatNumber(celsius)} °C`,
        explanation: 'Passar por Celsius simplifica a conversão entre qualquer par de escalas térmicas.'
      });
    } else if (fromId === 'k') {
      celsius = cleanFloat(value - 273.15);
      formulaToC = '°C = K − 273,15';
      steps.push({
        title: '1. Converter Kelvin para Celsius (escala ponte)',
        expression: `${vStr} − 273,15 = ${formatNumber(celsius)} °C`,
        explanation: 'Subtraímos 273,15 para obter a temperatura em °C.'
      });
    } else if (fromId === 'r') {
      celsius = cleanFloat((value - 491.67) / 1.8);
      formulaToC = '°C = (°R − 491,67) ÷ 1,8';
      steps.push({
        title: '1. Converter Rankine para Celsius',
        expression: `(${vStr} − 491,67) ÷ 1,8 = ${formatNumber(celsius)} °C`,
        explanation: 'Rankine é a escala absoluta com degraus do tamanho do Fahrenheit (0 °C = 491,67 °R).'
      });
    }

    let result;
    let formulaFromC = '';
    const cStr = formatNumber(celsius);
    const stepNum = steps.length + 1;
    if (toId === 'c') {
      result = celsius;
    } else if (toId === 'f') {
      result = cleanFloat(celsius * 1.8 + 32);
      formulaFromC = '°F = (°C × 1,8) + 32';
      steps.push({
        title: `${stepNum}. Converter de Celsius para Fahrenheit`,
        expression: `(${cStr} × 1,8) + 32 = ${formatNumber(result)} °F`,
        explanation: 'Multiplicamos por 1,8 e somamos 32.'
      });
    } else if (toId === 'k') {
      result = cleanFloat(celsius + 273.15);
      formulaFromC = 'K = °C + 273,15';
      steps.push({
        title: `${stepNum}. Converter de Celsius para Kelvin`,
        expression: `${cStr} + 273,15 = ${formatNumber(result)} K`,
        explanation: 'Somamos 273,15 para chegar à escala absoluta Kelvin.'
      });
    } else if (toId === 'r') {
      result = cleanFloat((celsius + 273.15) * 1.8);
      formulaFromC = '°R = (°C + 273,15) × 1,8';
      steps.push({
        title: `${stepNum}. Converter de Celsius para Rankine`,
        expression: `(${cStr} + 273,15) × 1,8 = ${formatNumber(result)} °R`,
        explanation: 'Primeiro somamos 273,15 (para Kelvin) e depois multiplicamos por 1,8 (escala Rankine).'
      });
    }

    return {
      result,
      formula: [formulaToC, formulaFromC].filter(Boolean).join('  →  '),
      operationBadge: 'Via °C',
      steps,
      whyItWorks: 'Usar o Celsius como ponte evita decorar dezenas de fórmulas separadas: basta saber ir e voltar do °C.',
      mentalTip: 'Sempre que converter entre Kelvin, Fahrenheit e Rankine, passe primeiro por °C ou K.'
    };
  }

  // ---------- FUEL CONSUMPTION ----------
  function convertFuel(value, fromId, toId) {
    const vStr = formatNumber(value);
    if (fromId === toId) {
      return {
        result: value,
        formula: 'Mesma unidade',
        operationBadge: 'Mesma unidade',
        steps: [{ title: 'Unidades iguais', expression: `${vStr} = ${vStr}`, explanation: 'Nenhuma operação necessária.' }],
        whyItWorks: 'As unidades de origem e destino são idênticas.',
        mentalTip: 'Mesmo valor!'
      };
    }

    if (value <= 0) {
      return {
        result: NaN,
        formula: 'Valor deve ser maior que zero',
        operationBadge: 'Inválido',
        steps: [{ title: 'Atenção', expression: 'Valor ≤ 0', explanation: 'Consumo de combustível precisa ser um número positivo (não é possível dividir por zero).' }],
        whyItWorks: 'Na conversão inversa (L/100km = 100 ÷ km/L), o valor fica no denominador.',
        mentalTip: 'Digite um valor positivo, como 12 km/L.'
      };
    }

    // Direct km/L <-> L/100km
    if ((fromId === 'kml' && toId === 'l100') || (fromId === 'l100' && toId === 'kml')) {
      const result = cleanFloat(100 / value);
      const targetSym = toId === 'l100' ? 'L/100km' : 'km/L';
      return {
        result,
        formula: toId === 'l100' ? 'L/100km = 100 ÷ (km/L)' : 'km/L = 100 ÷ (L/100km)',
        operationBadge: '100 ÷ valor',
        steps: [
          {
            title: '1. Dividir 100 pelo valor informado',
            expression: `100 ÷ ${vStr} = ${formatNumber(result)} ${targetSym}`,
            explanation: 'Se um carro faz X km com 1 litro, para rodar 100 km ele gastará exatamente 100 ÷ X litros.'
          }
        ],
        whyItWorks: 'km/L mede distância por 1 litro; L/100km mede litros gastos a cada 100 km. Como são inversos, a regra de três direta resulta em 100 ÷ valor.',
        mentalTip: 'Referências fáceis: 10 km/L = 10 L/100km; 20 km/L = 5 L/100km; 12,5 km/L = 8 L/100km.'
      };
    }

    // Convert via km/L
    const MPG_US_TO_KML = 1.609344 / 3.785411784; // ~0.4251437
    const MPG_UK_TO_KML = 1.609344 / 4.54609;     // ~0.3540062
    let kml;
    const steps = [];
    let f1 = '';
    if (fromId === 'kml') {
      kml = value;
    } else if (fromId === 'l100') {
      kml = cleanFloat(100 / value);
      f1 = 'km/L = 100 ÷ (L/100km)';
      steps.push({
        title: '1. Converter L/100km para km/L',
        expression: `100 ÷ ${vStr} = ${formatNumber(kml)} km/L`,
        explanation: 'Invertemos a razão dividindo 100 pelo consumo em L/100km.'
      });
    } else if (fromId === 'mpg_us') {
      kml = cleanFloat(value * MPG_US_TO_KML);
      f1 = 'km/L = mpg (EUA) × 0,425144';
      steps.push({
        title: '1. Converter mpg (EUA) para km/L',
        expression: `${vStr} × 0,425144 = ${formatNumber(kml)} km/L`,
        explanation: '1 milha ≈ 1,609 km e 1 galão EUA ≈ 3,785 L, logo 1,609 ÷ 3,785 ≈ 0,425144.'
      });
    } else if (fromId === 'mpg_uk') {
      kml = cleanFloat(value * MPG_UK_TO_KML);
      f1 = 'km/L = mpg (UK) × 0,354006';
      steps.push({
        title: '1. Converter mpg (UK) para km/L',
        expression: `${vStr} × 0,354006 = ${formatNumber(kml)} km/L`,
        explanation: 'O galão imperial (UK) é maior (4,546 L), logo 1,609 ÷ 4,546 ≈ 0,354006.'
      });
    }

    let result;
    let f2 = '';
    const stepNum = steps.length + 1;
    const kmlStr = formatNumber(kml);
    if (toId === 'kml') {
      result = kml;
    } else if (toId === 'l100') {
      result = cleanFloat(100 / kml);
      f2 = 'L/100km = 100 ÷ (km/L)';
      steps.push({
        title: `${stepNum}. Converter km/L para L/100km`,
        expression: `100 ÷ ${kmlStr} = ${formatNumber(result)} L/100km`,
        explanation: 'Dividimos 100 pelos km/L para obter litros gastos a cada 100 km.'
      });
    } else if (toId === 'mpg_us') {
      result = cleanFloat(kml / MPG_US_TO_KML);
      f2 = 'mpg (EUA) = (km/L) × 2,352146';
      steps.push({
        title: `${stepNum}. Converter km/L para mpg (EUA)`,
        expression: `${kmlStr} × 2,352146 = ${formatNumber(result)} mpg (EUA)`,
        explanation: 'Cada 1 km/L equivale a aproximadamente 2,352 milhas por galão americano.'
      });
    } else if (toId === 'mpg_uk') {
      result = cleanFloat(kml / MPG_UK_TO_KML);
      f2 = 'mpg (UK) = (km/L) × 2,824809';
      steps.push({
        title: `${stepNum}. Converter km/L para mpg (UK)`,
        expression: `${kmlStr} × 2,824809 = ${formatNumber(result)} mpg (UK)`,
        explanation: 'Cada 1 km/L equivale a aproximadamente 2,825 milhas por galão imperial.'
      });
    }

    return {
      result,
      formula: [f1, f2].filter(Boolean).join('  →  '),
      operationBadge: steps.length === 1 ? 'Direto' : 'Via km/L',
      steps,
      whyItWorks: 'No padrão brasileiro (km/L) e americano (mpg), números maiores significam carro mais econômico. No padrão europeu (L/100km), números menores significam mais econômico.',
      mentalTip: 'Para estimar mpg (EUA) a partir de km/L, multiplique por 2,35 (um pouco mais que o dobro).'
    };
  }

  // ---------- LINEAR CONVERSIONS ----------
  function convertLinear(category, value, fromUnit, toUnit) {
    const vStr = formatNumber(value);
    if (fromUnit.id === toUnit.id) {
      return {
        result: value,
        formula: `${toUnit.symbol} = ${fromUnit.symbol}`,
        operationBadge: 'Mesma unidade',
        steps: [
          {
            title: 'Unidades idênticas',
            expression: `${vStr} ${fromUnit.symbol} = ${vStr} ${toUnit.symbol}`,
            explanation: 'Origem e destino são a mesma unidade, então o valor não muda.'
          }
        ],
        whyItWorks: category.generalTip,
        mentalTip: 'Mesma unidade, mesmo resultado!'
      };
    }

    const baseUnit = getUnit(category, category.baseUnit);
    const directRatio = cleanFloat(fromUnit.factor / toUnit.factor);
    const inverseRatio = cleanFloat(toUnit.factor / fromUnit.factor);
    const result = cleanFloat(value * (fromUnit.factor / toUnit.factor));

    // Decide whether multiplying or dividing is cleaner to teach!
    // Prefer the factor >= 1 so students see "× 1000" or "÷ 1000" instead of "× 0,001"
    const useMultiply = directRatio >= 1;
    const cleanFactor = useMultiply ? directRatio : inverseRatio;
    const opSymbol = useMultiply ? '×' : '÷';
    const opWord = useMultiply ? 'multiplicar' : 'dividir';
    const factorStr = formatNumber(cleanFactor, 6);

    const formula = `${toUnit.symbol} = ${fromUnit.symbol} ${opSymbol} ${factorStr}`;
    const operationBadge = `${opSymbol} ${factorStr}`;

    const steps = [];

    // Check if both are metric powers of 10
    const bothMetric = typeof fromUnit.metricExp === 'number' && typeof toUnit.metricExp === 'number';
    if (bothMetric) {
      const expDiff = fromUnit.metricExp - toUnit.metricExp; // positive => multiply by 10^expDiff
      const absExp = Math.abs(expDiff);
      if (expDiff === 0) {
        steps.push({
          title: '1. Unidades equivalentes (fator 1 para 1)',
          expression: `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}  →  ${vStr} ${toUnit.symbol}`,
          explanation: `${fromUnit.name} e ${toUnit.name} representam exatamente a mesma quantidade!`
        });
      } else {
        const dirText = expDiff > 0 ? 'direita (número aumenta)' : 'esquerda (número diminui)';
        steps.push({
          title: `1. Identificar a relação de potência de 10`,
          expression: expDiff > 0
            ? `1 ${fromUnit.symbol} = 10^${absExp} ${toUnit.symbol} = ${factorStr} ${toUnit.symbol}`
            : `1 ${toUnit.symbol} = 10^${absExp} ${fromUnit.symbol} = ${factorStr} ${fromUnit.symbol}`,
          explanation: category.dimension === 2
            ? `Em área (m²), cada degrau métrico equivale a 10² = 100. Aqui deslocamos a vírgula ${absExp} casas para a ${dirText}.`
            : category.dimension === 3
              ? `Em volume (m³ / L), a diferença entre as unidades é de 10^${absExp} = ${factorStr}. Deslocamos a vírgula ${absExp} casas para a ${dirText}.`
              : `Na escada métrica, há ${absExp} degrau(s) entre ${fromUnit.symbol} e ${toUnit.symbol}. Basta andar com a vírgula ${absExp} casa(s) para a ${dirText}.`
        });
        steps.push({
          title: `2. Aplicar a operação (${opWord} por ${factorStr})`,
          expression: `${vStr} ${opSymbol} ${factorStr} = ${formatNumber(result)} ${toUnit.symbol}`,
          explanation: expDiff > 0
            ? `Como estamos indo de uma unidade maior (${fromUnit.symbol}) para uma menor (${toUnit.symbol}), cabem mais unidades, então multiplicamos.`
            : `Como estamos indo de uma unidade menor (${fromUnit.symbol}) para uma maior (${toUnit.symbol}), o número fica menor, então dividimos.`
        });
      }
    } else if (fromUnit.id === baseUnit.id || toUnit.id === baseUnit.id) {
      // Direct with base unit
      steps.push({
        title: `1. Identificar o fator de conversão`,
        expression: useMultiply
          ? `1 ${fromUnit.symbol} = ${factorStr} ${toUnit.symbol}`
          : `1 ${toUnit.symbol} = ${factorStr} ${fromUnit.symbol}`,
        explanation: useMultiply
          ? `Cada 1 ${fromUnit.name.toLowerCase()} corresponde a ${factorStr} ${toUnit.name.toLowerCase()}(s).`
          : `Cada 1 ${toUnit.name.toLowerCase()} corresponde a ${factorStr} ${fromUnit.name.toLowerCase()}(s).`
      });
      steps.push({
        title: `2. ${useMultiply ? 'Multiplicar' : 'Dividir'} pelo fator`,
        expression: `${vStr} ${opSymbol} ${factorStr} = ${formatNumber(result)} ${toUnit.symbol}`,
        explanation: useMultiply
          ? `Para converter de ${fromUnit.symbol} (maior) para ${toUnit.symbol} (menor), multiplicamos.`
          : `Para converter de ${fromUnit.symbol} (menor) para ${toUnit.symbol} (maior), dividimos.`
      });
    } else {
      // Two non-base units: show both direct factor AND bridge via base unit!
      const inBase = cleanFloat(value * fromUnit.factor);
      const fromToBaseOp = fromUnit.factor >= 1 ? '×' : '÷';
      const fromToBaseVal = formatNumber(fromUnit.factor >= 1 ? fromUnit.factor : 1 / fromUnit.factor);
      const baseToTargetOp = toUnit.factor >= 1 ? '÷' : '×';
      const baseToTargetVal = formatNumber(toUnit.factor >= 1 ? toUnit.factor : 1 / toUnit.factor);

      steps.push({
        title: `1. Converter ${fromUnit.symbol} para a unidade-base (${baseUnit.symbol})`,
        expression: `${vStr} ${fromToBaseOp} ${fromToBaseVal} = ${formatNumber(inBase)} ${baseUnit.symbol}`,
        explanation: `Usar ${baseUnit.name.toLowerCase()} (${baseUnit.symbol}) como ponte facilita converter qualquer par de unidades sem precisar decorar todos os fatores.`
      });
      steps.push({
        title: `2. Converter de ${baseUnit.symbol} para ${toUnit.symbol}`,
        expression: `${formatNumber(inBase)} ${baseToTargetOp} ${baseToTargetVal} = ${formatNumber(result)} ${toUnit.symbol}`,
        explanation: `Agora levamos o valor intermediário para a unidade desejada (${toUnit.name.toLowerCase()}).`
      });
      steps.push({
        title: `Atalho direto (em um único passo)`,
        expression: `${vStr} ${opSymbol} ${factorStr} = ${formatNumber(result)} ${toUnit.symbol}`,
        explanation: `Combinando os dois passos, o fator direto é ${opSymbol} ${factorStr}.`
      });
    }

    // Contextual mental tip
    let mentalTip = '';
    if (bothMetric) {
      const expDiff = fromUnit.metricExp - toUnit.metricExp;
      if (expDiff === 0) {
        mentalTip = `${fromUnit.symbol} e ${toUnit.symbol} são equivalentes (1 para 1).`;
      } else {
        mentalTip = `Regra da vírgula: mova a vírgula ${Math.abs(expDiff)} casa(s) para a ${expDiff > 0 ? 'direita' : 'esquerda'}.`;
      }
    } else if (category.id === 'speed' && ((fromUnit.id === 'kmh' && toUnit.id === 'ms') || (fromUnit.id === 'ms' && toUnit.id === 'kmh'))) {
      mentalTip = 'Macete clássico de Física: km/h → m/s divide por 3,6; m/s → km/h multiplica por 3,6. (Ex.: 36 km/h = 10 m/s; 72 km/h = 20 m/s; 108 km/h = 30 m/s).';
    } else if (category.id === 'mass' && ((fromUnit.id === 'kg' && toUnit.id === 'lb') || (fromUnit.id === 'lb' && toUnit.id === 'kg'))) {
      mentalTip = 'Para estimar rápido: 1 kg ≈ 2,2 libras (dobre o valor em kg e some 10% do dobro).';
    } else if (category.id === 'length' && ((fromUnit.id === 'in' && toUnit.id === 'cm') || (fromUnit.id === 'cm' && toUnit.id === 'in'))) {
      mentalTip = '1 polegada equivale exatamente a 2,54 cm. Para estimar de cabeça, use 2,5 cm por polegada.';
    } else if (category.id === 'length' && ((fromUnit.id === 'mi' && toUnit.id === 'km') || (fromUnit.id === 'km' && toUnit.id === 'mi'))) {
      mentalTip = '1 milha ≈ 1,6 km. Multiplicar milhas por 1,6 dá uma estimativa muito próxima em km!';
    } else {
      mentalTip = `Regra de ouro: indo de unidade maior para menor, o número AUMENTA (multiplique); de menor para maior, o número DIMINUI (divida).`;
    }

    return {
      result,
      formula,
      operationBadge,
      steps,
      whyItWorks: category.generalTip,
      mentalTip
    };
  }

  function convert(categoryId, value, fromUnitId, toUnitId) {
    const category = getCategory(categoryId);
    const fromUnit = getUnit(category, fromUnitId);
    const toUnit = getUnit(category, toUnitId);

    if (!Number.isFinite(value)) {
      return {
        category,
        fromUnit,
        toUnit,
        inputValue: value,
        result: NaN,
        formula: 'Digite um número válido',
        operationBadge: '—',
        steps: [],
        whyItWorks: category.generalTip,
        mentalTip: ''
      };
    }

    let calc;
    if (category.type === 'temperature') {
      calc = convertTemperature(value, fromUnit.id, toUnit.id);
    } else if (category.type === 'fuel') {
      calc = convertFuel(value, fromUnit.id, toUnit.id);
    } else {
      calc = convertLinear(category, value, fromUnit, toUnit);
    }

    return {
      category,
      fromUnit,
      toUnit,
      inputValue: value,
      ...calc
    };
  }

  // ---------- QUIZ GENERATOR ----------
  const QUIZ_TEMPLATES = {
    easy: [
      { cat: 'length', from: 'km', to: 'm', values: [1.5, 2, 3.5, 5, 12, 0.8] },
      { cat: 'length', from: 'm', to: 'cm', values: [1.2, 2.5, 4, 7.5, 10, 0.5] },
      { cat: 'length', from: 'cm', to: 'mm', values: [3, 5.5, 12, 25, 8.2] },
      { cat: 'mass', from: 'kg', to: 'g', values: [0.5, 1.5, 2.4, 3, 5, 0.25] },
      { cat: 'mass', from: 'g', to: 'kg', values: [500, 1500, 2500, 750, 4000] },
      { cat: 'time', from: 'h', to: 'min', values: [1.5, 2, 3, 0.5, 4, 2.5] },
      { cat: 'time', from: 'min', to: 's', values: [2, 3, 5, 10, 1.5] },
      { cat: 'volume', from: 'l', to: 'ml', values: [0.5, 1.5, 2, 3.25, 0.75] },
      { cat: 'temperature', from: 'c', to: 'k', values: [0, 20, 25, 100, 30] },
      { cat: 'speed', from: 'kmh', to: 'ms', values: [36, 72, 108, 18, 90] },
      { cat: 'speed', from: 'ms', to: 'kmh', values: [10, 20, 15, 25, 5] },
      { cat: 'data', from: 'B', to: 'bit', values: [1, 2, 4, 8, 10] }
    ],
    medium: [
      { cat: 'temperature', from: 'c', to: 'f', values: [0, 10, 20, 25, 30, 35, 100] },
      { cat: 'temperature', from: 'f', to: 'c', values: [32, 50, 68, 77, 86, 104, 212] },
      { cat: 'area', from: 'm2', to: 'cm2', values: [1, 2, 0.5, 3.5, 4] },
      { cat: 'area', from: 'ha', to: 'm2', values: [1, 2.5, 5, 0.4] },
      { cat: 'volume', from: 'm3', to: 'l', values: [1, 2.5, 0.5, 4, 1.2] },
      { cat: 'time', from: 'h', to: 's', values: [1, 2, 0.5, 3] },
      { cat: 'fuel', from: 'kml', to: 'l100', values: [10, 20, 12.5, 8, 16] },
      { cat: 'angle', from: 'turn', to: 'deg', values: [0.5, 0.25, 2, 1.5] },
      { cat: 'frequency', from: 'rpm', to: 'hz', values: [60, 120, 300, 600, 1800] },
      { cat: 'data', from: 'KiB', to: 'B', values: [1, 2, 4, 0.5] },
      { cat: 'power', from: 'kw', to: 'w', values: [1.5, 2.2, 0.75, 5] },
      { cat: 'density', from: 'gcm3', to: 'kgm3', values: [1, 2.7, 7.8, 0.8] }
    ],
    hard: [
      { cat: 'length', from: 'in', to: 'cm', values: [10, 20, 5, 50] },
      { cat: 'length', from: 'mi', to: 'km', values: [5, 10, 2, 25] },
      { cat: 'mass', from: 'lb', to: 'kg', values: [10, 20, 50, 100] },
      { cat: 'pressure', from: 'atm', to: 'kpa', values: [1, 2, 0.5, 3] },
      { cat: 'energy', from: 'kwh', to: 'kj', values: [1, 2, 0.5, 5] },
      { cat: 'energy', from: 'kcal', to: 'kj', values: [10, 100, 250, 500] },
      { cat: 'power', from: 'cv', to: 'w', values: [1, 2, 10, 100] },
      { cat: 'force', from: 'kgf', to: 'n', values: [1, 10, 50, 100] },
      { cat: 'angle', from: 'deg', to: 'rad', values: [90, 180, 360, 45] },
      { cat: 'temperature', from: 'f', to: 'k', values: [32, 68, 212, 86] },
      { cat: 'data', from: 'MB', to: 'KiB', values: [1, 2, 4, 8] }
    ]
  };

  function generateQuizQuestion(categoryFilter = 'all', difficulty = 'easy') {
    const pool = QUIZ_TEMPLATES[difficulty] || QUIZ_TEMPLATES.easy;
    let candidates = categoryFilter === 'all'
      ? pool
      : pool.filter(t => t.cat === categoryFilter);

    // Fallback: generate dynamically from the chosen category if no preset template matches
    if (candidates.length === 0) {
      const cat = getCategory(categoryFilter);
      const u1 = cat.units[Math.floor(Math.random() * cat.units.length)];
      let u2 = cat.units[Math.floor(Math.random() * cat.units.length)];
      while (u2.id === u1.id && cat.units.length > 1) {
        u2 = cat.units[Math.floor(Math.random() * cat.units.length)];
      }
      const niceVals = [2, 5, 10, 20, 25, 50, 100];
      const val = niceVals[Math.floor(Math.random() * niceVals.length)];
      const solution = convert(cat.id, val, u1.id, u2.id);
      return {
        categoryId: cat.id,
        fromUnitId: u1.id,
        toUnitId: u2.id,
        value: val,
        difficulty,
        solution
      };
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const val = chosen.values[Math.floor(Math.random() * chosen.values.length)];
    const solution = convert(chosen.cat, val, chosen.from, chosen.to);

    return {
      categoryId: chosen.cat,
      fromUnitId: chosen.from,
      toUnitId: chosen.to,
      value: val,
      difficulty,
      solution
    };
  }

  function checkQuizAnswer(userInputStr, expectedValue) {
    const parsed = parseLocaleNumber(userInputStr);
    if (!Number.isFinite(parsed)) {
      return { valid: false, correct: false, userValue: NaN };
    }
    const diff = Math.abs(parsed - expectedValue);
    const tol = Math.max(0.02, Math.abs(expectedValue) * 0.015); // 1.5% tolerance for rounded answers
    return {
      valid: true,
      correct: diff <= tol,
      userValue: parsed,
      exactMatch: diff <= 1e-6
    };
  }

  return {
    parseLocaleNumber,
    formatNumber,
    formatRawForCopy,
    getCategory,
    getUnit,
    convert,
    generateQuizQuestion,
    checkQuizAnswer
  };
})();
