import { useState, useMemo } from "react";

// 100 registros reales de la encuesta: [horasSemanales, consultasDiarias, promedioNotas]
const SURVEY_DATA = [
  [48, 10, 6.1], [4, 20, 6.3], [3, 2, 5.0], [12, 10, 6.6], [3, 5, 6.6],
  [5, 5, 5.6], [5, 10, 6.4], [67, 67, 6.7], [1, 5, 5.7], [10, 15, 4.4],
  [3, 30, 6.8], [2, 5, 4.0], [4, 20, 5.9], [10, 10, 5.4], [3, 2, 7.0],
  [2, 5, 6.3], [1, 10, 6.2], [14, 10, 5.6], [15, 30, 6.1], [3, 10, 5.0],
  [3, 4, 5.5], [15, 30, 6.2], [10, 7, 5.5], [3, 3, 5.4], [2, 10, 5.7],
  [6, 20, 6.1], [2, 5, 5.0], [3, 30, 6.0], [8, 15, 6.7], [10, 5, 4.8],
  [6, 7, 6.3], [1, 5, 4.8], [10, 20, 6.1], [2, 10, 5.4], [30, 35, 6.2],
  [21, 30, 5.2], [1, 3, 6.8], [2, 3, 6.1], [6, 2, 6.0], [5, 2, 6.0],
  [8, 8, 6.5], [10, 30, 6.3], [5, 7, 5.5], [4, 14, 4.7], [27, 39, 7.0],
  [3, 7, 5.7], [2, 7, 7.0], [1, 5, 5.5], [1, 4, 5.7], [4, 8, 5.9],
  [2, 5, 6.0], [7, 10, 5.3], [16, 25, 7.0], [12, 14, 6.7], [1, 3, 5.9],
  [4, 16, 5.7], [7, 10, 5.5], [19, 28, 6.6], [5, 12, 5.9], [8, 13, 6.2],
  [17, 13, 6.3], [4, 7, 5.3], [10, 16, 6.1], [8, 6, 4.7], [10, 21, 6.7],
  [2, 5, 6.2], [2, 8, 7.0], [3, 5, 5.5], [1, 2, 5.4], [1, 3, 4.9],
  [8, 11, 6.9], [10, 11, 4.9], [19, 32, 5.9], [2, 11, 5.4], [8, 14, 6.2],
  [5, 21, 6.0], [8, 15, 6.5], [1, 10, 6.0], [6, 18, 6.1], [6, 11, 6.3],
  [29, 36, 7.0], [28, 36, 7.0], [19, 22, 6.2], [3, 2, 6.6], [1, 12, 5.3],
  [2, 11, 5.8], [15, 12, 5.6], [18, 23, 6.1], [3, 3, 5.6], [12, 16, 5.7],
  [10, 10, 4.8], [3, 7, 6.1], [15, 25, 6.1], [5, 8, 6.1], [7, 16, 7.0],
  [10, 6, 6.2], [2, 2, 6.2], [6, 10, 6.1], [5, 10, 6.5], [3, 4, 6.3],
].map(([horas, consultas, nota], index) => ({
  id: index + 1,
  horas,
  consultas,
  nota,
}));

const MODELS = {
  horas: {
    key: "horas",
    badge: "Modelo de Regresión 1",
    title: "Horas semanales de uso de IA vs. Promedio de notas",
    xLabel: "Horas semanales de uso de IA",
    xShort: "horas/semana",
    unit: "h",
    accent: "#4f46e5",
    accentSoft: "#eef2ff",
    accentBorder: "#c7d2fe",
    defaultSim: 10,
    extremeDetail: "48 h y 67 h (2 registros)",
    iqrFence: "20,5 h",
    aPrioriFull:
      "La nube de puntos se concentra mayoritariamente entre 1 y 15 horas semanales con notas repartidas entre 4,0 y 7,0. A priori se observa una alta dispersión vertical y una tendencia ascendente muy leve, con dos casos extremos (48 h y 67 h).",
    aPrioriFiltered:
      "Al aplicar el filtro de sensibilidad visual y excluir los casos extremos (> 40 h: 48 h y 67 h), el rango observado queda entre 1 y 30 horas semanales (n = 98). Persiste una amplia dispersión vertical de calificaciones entre 4,0 y 7,0 y una tendencia lineal positiva leve.",
    pertinenciaLead:
      "El modelo lineal simple NO es pertinente para predecir el promedio de notas.",
    pertinenciaTail:
      "demuestra que las horas de uso de IA por sí solas no explican el rendimiento académico; estudiantes con igual dedicación horaria obtienen calificaciones muy distintas.",
  },
  consultas: {
    key: "consultas",
    badge: "Modelo de Regresión 2",
    title: "Consultas diarias a la IA vs. Promedio de notas",
    xLabel: "Consultas diarias enviadas a la IA",
    xShort: "consultas/día",
    unit: "consultas",
    accent: "#0d9488",
    accentSoft: "#f0fdfa",
    accentBorder: "#99f6e4",
    defaultSim: 15,
    extremeDetail: "67 consultas (1 registro)",
    iqrFence: "32,5 consultas",
    aPrioriFull:
      "Los puntos muestran una inclinación positiva algo más visible que en el Modelo 1, especialmente entre 2 y 39 consultas diarias, junto a un valor extremo de 67 consultas. Sin embargo, persiste una amplia dispersión vertical de notas.",
    aPrioriFiltered:
      "Al aplicar el filtro de sensibilidad visual y excluir el caso extremo (> 40 consultas: 67 consultas), el rango observado queda entre 2 y 39 consultas diarias (n = 99). Aunque la inclinación positiva es algo mayor que en el Modelo 1, se mantiene una alta dispersión vertical de notas.",
    pertinenciaLead:
      "Aunque presenta una asociación ligeramente superior al primer modelo, el modelo lineal simple sigue siendo INADECUADO como predictor confiable.",
    pertinenciaTail:
      "de la variabilidad de las notas depende de otros factores ajenos a la cantidad de mensajes enviados a la IA.",
  },
};

function computeRegression(points, xKey) {
  if (!points || points.length <= 2) {
    return {
      valid: false,
      n: points ? points.length : 0,
      meanX: 0,
      meanY: 0,
      slope: 0,
      intercept: 0,
      r: 0,
      r2: 0,
      r2Adj: 0,
      stdError: 0,
    };
  }

  const n = points.length;
  const meanX = points.reduce((acc, p) => acc + p[xKey], 0) / n;
  const meanY = points.reduce((acc, p) => acc + p.nota, 0) / n;

  let sxy = 0;
  let sxx = 0;
  let syy = 0;

  for (const p of points) {
    const dx = p[xKey] - meanX;
    const dy = p.nota - meanY;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }

  if (sxx === 0 || syy === 0) {
    return {
      valid: false,
      n,
      meanX,
      meanY,
      slope: 0,
      intercept: meanY,
      r: 0,
      r2: 0,
      r2Adj: 0,
      stdError: 0,
    };
  }

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const r = sxy / Math.sqrt(sxx * syy);
  const r2 = r * r;
  const r2Adj = 1 - ((1 - r2) * (n - 1)) / (n - 2);

  let sse = 0;
  for (const p of points) {
    const pred = intercept + slope * p[xKey];
    sse += (p.nota - pred) ** 2;
  }
  const stdError = Math.sqrt(sse / (n - 2));

  return { valid: true, n, meanX, meanY, slope, intercept, r, r2, r2Adj, stdError };
}

function getCorrelationStrength(r) {
  const abs = Math.abs(r);
  const dir = r >= 0 ? "positiva" : "negativa";
  if (abs < 0.2) return `Muy débil (${dir})`;
  if (abs < 0.4) return `Débil (${dir})`;
  if (abs < 0.6) return `Moderada (${dir})`;
  if (abs < 0.8) return `Fuerte (${dir})`;
  return `Muy fuerte (${dir})`;
}

function formatNum(num, decimals = 2) {
  return num.toFixed(decimals).replace(".", ",");
}

function getClippedLineSegment(stats, minX, maxX, yFloor = 1.0, yCeiling = 7.0) {
  if (!stats.valid || maxX <= minX) return null;

  let x1 = minX;
  let y1 = stats.intercept + stats.slope * x1;
  let x2 = maxX;
  let y2 = stats.intercept + stats.slope * x2;

  if (stats.slope > 0) {
    if (y2 < yFloor || y1 > yCeiling) return null;
    if (y1 < yFloor) {
      x1 = (yFloor - stats.intercept) / stats.slope;
      y1 = yFloor;
    }
    if (y2 > yCeiling) {
      x2 = (yCeiling - stats.intercept) / stats.slope;
      y2 = yCeiling;
    }
  } else if (stats.slope < 0) {
    if (y1 < yFloor || y2 > yCeiling) return null;
    if (y1 > yCeiling) {
      x1 = (yCeiling - stats.intercept) / stats.slope;
      y1 = yCeiling;
    }
    if (y2 < yFloor) {
      x2 = (yFloor - stats.intercept) / stats.slope;
      y2 = yFloor;
    }
  } else if (y1 < yFloor || y1 > yCeiling) {
    return null;
  }

  if (x2 <= x1) return null;
  return { x1, y1, x2, y2 };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("horas"); // "horas" | "consultas" | "comparativa"
  const [showLine, setShowLine] = useState(true);
  const [showResiduals, setShowResiduals] = useState(false);
  const [excludeOutliers, setExcludeOutliers] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [simValues, setSimValues] = useState({
    horas: MODELS.horas.defaultSim,
    consultas: MODELS.consultas.defaultSim,
  });

  const currentModel = MODELS[activeTab === "comparativa" ? "horas" : activeTab];

  const filteredData = useMemo(() => {
    if (!excludeOutliers) return SURVEY_DATA;
    return SURVEY_DATA.filter((d) => d[currentModel.key] <= 40);
  }, [excludeOutliers, currentModel.key]);

  // Agrupación por coordenada exacta para informar cuando hay puntos superpuestos
  const coordCounts = useMemo(() => {
    const counts = new Map();
    for (const d of filteredData) {
      const key = `${d[currentModel.key]}-${d.nota.toFixed(1)}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return counts;
  }, [filteredData, currentModel.key]);

  const { minObservedX, maxObservedX } = useMemo(() => {
    if (filteredData.length === 0) return { minObservedX: 0, maxObservedX: 40 };
    const xs = filteredData.map((d) => d[currentModel.key]);
    return {
      minObservedX: Math.min(...xs),
      maxObservedX: Math.max(...xs),
    };
  }, [filteredData, currentModel.key]);

  const stats = useMemo(
    () => computeRegression(filteredData, currentModel.key),
    [filteredData, currentModel.key]
  );

  // Estadísticas completas para la vista comparativa
  const fullHorasStats = useMemo(() => computeRegression(SURVEY_DATA, "horas"), []);
  const fullConsultasStats = useMemo(
    () => computeRegression(SURVEY_DATA, "consultas"),
    []
  );

  // Rango visual del eje X y valor acotado del simulador dentro del rango muestral real
  const axisMaxX = excludeOutliers ? 40 : 70;
  const simX = Math.min(
    maxObservedX,
    Math.max(minObservedX, simValues[currentModel.key])
  );

  const rawPredictedNote = stats.intercept + stats.slope * simX;
  const isTruncatedHigh = rawPredictedNote > 7.0;
  const isTruncatedLow = rawPredictedNote < 1.0;
  const predictedNote = Math.min(7.0, Math.max(1.0, rawPredictedNote));

  // Dimensiones del gráfico SVG
  const width = 680;
  const height = 390;
  const pad = { top: 24, right: 26, bottom: 52, left: 56 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const yMin = 3.8;
  const yMax = 7.2;

  const scaleX = (val) => pad.left + (val / axisMaxX) * plotW;
  const scaleY = (val) => pad.top + ((yMax - val) / (yMax - yMin)) * plotH;

  const xTicks = excludeOutliers
    ? [0, 5, 10, 15, 20, 25, 30, 35, 40]
    : [0, 10, 20, 30, 40, 50, 60, 70];
  const yTicks = [4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0];

  // Calcular los 3 tramos (extrapolación izq., rango observado, extrapolación der.)
  const observedLine = getClippedLineSegment(stats, minObservedX, maxObservedX);
  const leftExtrapLine = getClippedLineSegment(stats, 0, minObservedX);
  const rightExtrapLine = getClippedLineSegment(stats, maxObservedX, axisMaxX);
  const unexplainedPct = (1 - stats.r2) * 100;

  return (
    <div className="app-shell">
      <style>{styles}</style>

      {/* Encabezado alineado con el título oficial del proyecto */}
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-top">
            <span className="pill-tag">Estadística · Evaluación Sumativa 4</span>
            <span className="sample-pill">Muestra: n = 100 estudiantes</span>
          </div>
          <h1>
            Relación entre las horas de uso semanal de Inteligencia Artificial, la frecuencia
            de consultas diarias y el promedio de notas en estudiantes de educación superior
          </h1>
          <p className="subtitle">
            Exploración interactiva de correlación y regresión lineal simple sobre hábitos de
            uso de IA generativa y rendimiento académico en escala chilena (1,0 a 7,0).
          </p>
          <div className="team-row">
            <span>Sergio Cortez · Fabián Díaz · Matías Guzmán · Esteban Lillo</span>
            <span className="dot">•</span>
            <span>Ingeniería Informática</span>
          </div>
        </div>
      </header>

      <main className="container">
        {/* Navegación principal */}
        <nav className="tabs-bar" aria-label="Selector de modelo">
          <button
            className={`tab-btn ${activeTab === "horas" ? "active indigo" : ""}`}
            onClick={() => {
              setActiveTab("horas");
              setHoveredPoint(null);
            }}
          >
            <span className="tab-num">01</span>
            <span>Modelo 1: Horas semanales vs. Notas</span>
          </button>

          <button
            className={`tab-btn ${activeTab === "consultas" ? "active teal" : ""}`}
            onClick={() => {
              setActiveTab("consultas");
              setHoveredPoint(null);
            }}
          >
            <span className="tab-num">02</span>
            <span>Modelo 2: Consultas diarias vs. Notas</span>
          </button>

          <button
            className={`tab-btn ${activeTab === "comparativa" ? "active slate" : ""}`}
            onClick={() => {
              setActiveTab("comparativa");
              setHoveredPoint(null);
            }}
          >
            <span className="tab-num">VS</span>
            <span>Comparativa y Alternativas</span>
          </button>
        </nav>

        {activeTab !== "comparativa" ? (
          <>
            {/* Tarjetas KPI */}
            <section className="kpi-grid">
              <div className="card kpi-card">
                <span className="kpi-label">Coeficiente de Correlación (r)</span>
                <div className="kpi-value" style={{ color: currentModel.accent }}>
                  {formatNum(stats.r, 4)}
                </div>
                <span className="kpi-sub">{getCorrelationStrength(stats.r)}</span>
              </div>

              <div className="card kpi-card">
                <span className="kpi-label">Coeficiente de Determinación (R²)</span>
                <div className="kpi-value" style={{ color: currentModel.accent }}>
                  {formatNum(stats.r2 * 100, 2)}%
                </div>
                <div className="mini-bar-track">
                  <div
                    className="mini-bar-fill"
                    style={{
                      width: `${Math.min(100, stats.r2 * 100)}%`,
                      background: currentModel.accent,
                    }}
                  />
                </div>
                <span className="kpi-sub">
                  R² ajustado: {formatNum(stats.r2Adj * 100, 2)}% · Sin explicar:{" "}
                  {formatNum(unexplainedPct, 2)}%
                </span>
              </div>

              <div className="card kpi-card">
                <span className="kpi-label">Ecuación de la Recta</span>
                <div className="kpi-eq">
                  ŷ = {formatNum(stats.intercept, 4)} + {formatNum(stats.slope, 4)}x
                </div>
                <span className="kpi-sub">
                  1 error estándar residual (sₑ): ±{formatNum(stats.stdError, 2)} puntos
                </span>
              </div>

              <div className="card kpi-card verdict-card">
                <span className="kpi-label">Pertinencia del Modelo Lineal</span>
                <div className="verdict-badge">Inadecuado para predecir</div>
                <span className="kpi-sub">
                  n = {stats.n} observaciones{" "}
                  {excludeOutliers ? "(filtro visual ≤ 40)" : "(muestra completa)"}
                </span>
              </div>
            </section>

            {/* Bloque principal: Gráfico + Simulador */}
            <section className="main-grid">
              {/* Gráfico de dispersión */}
              <div className="card chart-card">
                <div className="card-header">
                  <div>
                    <span
                      className="model-chip"
                      style={{
                        background: currentModel.accentSoft,
                        color: currentModel.accent,
                        borderColor: currentModel.accentBorder,
                      }}
                    >
                      {currentModel.badge}
                    </span>
                    <h2>{currentModel.title}</h2>
                  </div>

                  <div className="controls-row">
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={showLine}
                        onChange={(e) => setShowLine(e.target.checked)}
                      />
                      <span>Recta de regresión</span>
                    </label>
                    <label className="toggle">
                      <input
                        type="checkbox"
                        checked={showResiduals}
                        onChange={(e) => setShowResiduals(e.target.checked)}
                      />
                      <span>Ver residuos</span>
                    </label>
                    <label
                      className="toggle"
                      title="Filtro de sensibilidad visual para excluir los valores más extremos (>40); no corresponde al umbral estándar Q3 + 1,5·RIC"
                    >
                      <input
                        type="checkbox"
                        checked={excludeOutliers}
                        onChange={(e) => setExcludeOutliers(e.target.checked)}
                      />
                      <span>Filtro visual: ocultar &gt;40</span>
                    </label>
                  </div>
                </div>

                <div className="filter-note">
                  <strong>Nota metodológica del filtro (&gt;40):</strong> es un umbral de
                  sensibilidad visual para evaluar el efecto de los casos más extremos (
                  {currentModel.extremeDetail}), distinto al criterio estándar de rango
                  intercuartílico (Q₃ + 1,5·RIC = {currentModel.iqrFence}).
                </div>

                <div className="svg-wrap">
                  <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="scatter-svg"
                    role="img"
                    aria-label={`Diagrama de dispersión de ${currentModel.title}`}
                  >
                    {/* Grilla horizontal */}
                    {yTicks.map((yt) => {
                      const yPos = scaleY(yt);
                      const isCeiling = yt === 7.0;
                      return (
                        <g key={`y-${yt}`}>
                          <line
                            x1={pad.left}
                            x2={width - pad.right}
                            y1={yPos}
                            y2={yPos}
                            stroke={isCeiling ? "#cbd5e1" : "#e2e8f0"}
                            strokeWidth={isCeiling ? "1.3" : "1"}
                            strokeDasharray={yt === 4.0 || isCeiling ? "none" : "4 4"}
                          />
                          <text
                            x={pad.left - 10}
                            y={yPos + 4}
                            textAnchor="end"
                            className="axis-tick"
                          >
                            {formatNum(yt, 1)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Etiqueta sutil del tope de escala 7,0 */}
                    <text
                      x={width - pad.right - 4}
                      y={scaleY(7.0) - 6}
                      textAnchor="end"
                      className="ceiling-label"
                    >
                      Nota máxima (7,0)
                    </text>

                    {/* Grilla vertical */}
                    {xTicks.map((xt) => {
                      const xPos = scaleX(xt);
                      return (
                        <g key={`x-${xt}`}>
                          <line
                            x1={xPos}
                            x2={xPos}
                            y1={pad.top}
                            y2={height - pad.bottom}
                            stroke="#f1f5f9"
                          />
                          <text
                            x={xPos}
                            y={height - pad.bottom + 20}
                            textAnchor="middle"
                            className="axis-tick"
                          >
                            {xt}
                          </text>
                        </g>
                      );
                    })}

                    {/* Ejes */}
                    <line
                      x1={pad.left}
                      x2={width - pad.right}
                      y1={height - pad.bottom}
                      y2={height - pad.bottom}
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />
                    <line
                      x1={pad.left}
                      x2={pad.left}
                      y1={pad.top}
                      y2={height - pad.bottom}
                      stroke="#94a3b8"
                      strokeWidth="1.5"
                    />

                    {/* Etiquetas de ejes */}
                    <text
                      x={pad.left + plotW / 2}
                      y={height - 10}
                      textAnchor="middle"
                      className="axis-title"
                    >
                      {currentModel.xLabel} (X)
                    </text>
                    <text
                      x={16}
                      y={pad.top + plotH / 2}
                      textAnchor="middle"
                      transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
                      className="axis-title"
                    >
                      Promedio de notas (Y)
                    </text>

                    {/* Líneas de residuos */}
                    {showResiduals &&
                      stats.valid &&
                      filteredData.map((d) => {
                        const xVal = d[currentModel.key];
                        const pred = Math.min(7.0, Math.max(1.0, stats.intercept + stats.slope * xVal));
                        return (
                          <line
                            key={`res-${d.id}`}
                            x1={scaleX(xVal)}
                            x2={scaleX(xVal)}
                            y1={scaleY(d.nota)}
                            y2={scaleY(pred)}
                            stroke="#f97316"
                            strokeOpacity="0.35"
                            strokeWidth="1.2"
                          />
                        );
                      })}

                    {/* Recta de regresión acotada al rango observado y al tope 7,0 */}
                    {/* Tramos de extrapolación (fuera del rango observado) en gris y punteados */}
                    {showLine && stats.valid && leftExtrapLine && (
                      <line
                        x1={scaleX(leftExtrapLine.x1)}
                        y1={scaleY(leftExtrapLine.y1)}
                        x2={scaleX(leftExtrapLine.x2)}
                        y2={scaleY(leftExtrapLine.y2)}
                        stroke="#94a3b8"
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                    )}
                    {showLine && stats.valid && rightExtrapLine && (
                      <line
                        x1={scaleX(rightExtrapLine.x1)}
                        y1={scaleY(rightExtrapLine.y1)}
                        x2={scaleX(rightExtrapLine.x2)}
                        y2={scaleY(rightExtrapLine.y2)}
                        stroke="#94a3b8"
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Tramo principal dentro del rango observado */}
                    {showLine && stats.valid && observedLine && (
                      <line
                        x1={scaleX(observedLine.x1)}
                        y1={scaleY(observedLine.y1)}
                        x2={scaleX(observedLine.x2)}
                        y2={scaleY(observedLine.y2)}
                        stroke={currentModel.accent}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Puntos de datos */}
                    {filteredData.map((d) => {
                      const xVal = d[currentModel.key];
                      const cx = scaleX(xVal);
                      const cy = scaleY(d.nota);
                      const isExtreme = xVal > 40;
                      const isHovered = hoveredPoint?.id === d.id;

                      return (
                        <circle
                          key={d.id}
                          cx={cx}
                          cy={cy}
                          r={isHovered ? 7.5 : isExtreme ? 6 : 4.8}
                          fill={isExtreme ? "#f97316" : currentModel.accent}
                          fillOpacity={isHovered ? 1 : 0.72}
                          stroke="#ffffff"
                          strokeWidth={isHovered ? 2.2 : 1.2}
                          style={{ cursor: "pointer", transition: "r 0.15s ease" }}
                          onMouseEnter={() => setHoveredPoint(d)}
                          onMouseLeave={() => setHoveredPoint(null)}
                        />
                      );
                    })}

                    {/* Marcador interactivo del simulador */}
                    {showLine && stats.valid && (
                      <g>
                        <line
                          x1={scaleX(simX)}
                          x2={scaleX(simX)}
                          y1={scaleY(predictedNote)}
                          y2={height - pad.bottom}
                          stroke="#f97316"
                          strokeDasharray="4 3"
                          strokeWidth="1.4"
                        />
                        <line
                          x1={pad.left}
                          x2={scaleX(simX)}
                          y1={scaleY(predictedNote)}
                          y2={scaleY(predictedNote)}
                          stroke="#f97316"
                          strokeDasharray="4 3"
                          strokeWidth="1.4"
                        />
                        <circle
                          cx={scaleX(simX)}
                          cy={scaleY(predictedNote)}
                          r="7"
                          fill="#f97316"
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                      </g>
                    )}

                    {/* Tooltip SVG con ancho suficiente y aviso de puntos superpuestos */}
                    {hoveredPoint && (() => {
                      const xVal = hoveredPoint[currentModel.key];
                      const cx = scaleX(xVal);
                      const cy = scaleY(hoveredPoint.nota);
                      const pred = stats.intercept + stats.slope * xVal;
                      const diff = hoveredPoint.nota - pred;
                      const sameCoordCount =
                        coordCounts.get(`${xVal}-${hoveredPoint.nota.toFixed(1)}`) || 1;
                      const boxW = 242;
                      const boxH = sameCoordCount > 1 ? 88 : 74;
                      const tx = cx + boxW + 18 > width ? cx - boxW - 12 : cx + 12;
                      const ty = cy - boxH - 8 < pad.top ? cy + 12 : cy - boxH - 8;

                      return (
                        <g style={{ pointerEvents: "none" }}>
                          <rect
                            x={tx}
                            y={ty}
                            width={boxW}
                            height={boxH}
                            rx="10"
                            fill="#0f172a"
                            fillOpacity="0.95"
                          />
                          <text x={tx + 12} y={ty + 20} fill="#94a3b8" fontSize="11" fontWeight="600">
                            Estudiante #{hoveredPoint.id} {xVal > 40 ? "(Extremo >40)" : ""}
                          </text>
                          <text x={tx + 12} y={ty + 38} fill="#ffffff" fontSize="12" fontWeight="600">
                            X = {xVal} {currentModel.unit} · Nota real ={" "}
                            {formatNum(hoveredPoint.nota, 1)}
                          </text>
                          <text x={tx + 12} y={ty + 56} fill="#cbd5e1" fontSize="11">
                            Recta: {formatNum(pred, 2)} (Residuo: {diff >= 0 ? "+" : ""}
                            {formatNum(diff, 2)})
                          </text>
                          {sameCoordCount > 1 && (
                            <text x={tx + 12} y={ty + 74} fill="#fbbf24" fontSize="10.5" fontWeight="600">
                              {sameCoordCount} estudiantes comparten este punto
                            </text>
                          )}
                        </g>
                      );
                    })()}
                  </svg>
                </div>

                <div className="legend-row">
                  <span>
                    <i className="dot-legend" style={{ background: currentModel.accent }} />
                    Estudiantes encuestados (rango X: {minObservedX}–{maxObservedX})
                  </span>
                  <span>
                    <i className="dot-legend" style={{ background: "#f97316" }} />
                    {excludeOutliers ? "Punto simulado" : "Casos extremos (>40) / Punto simulado"}
                  </span>
                  {showLine && (
                    <span>
                      <i
                        style={{
                          display: "inline-block",
                          width: 18,
                          borderTop: "2.4px dashed #94a3b8",
                          marginRight: 6,
                          verticalAlign: "middle",
                        }}
                      />
                      Proyección fuera de rango (extrapolación)
                    </span>
                  )}
                  <span className="legend-tip">
                    Pasa el cursor sobre cualquier punto para ver su residuo
                  </span>
                </div>
              </div>

              {/* Panel derecho: Simulador interactivo */}
              <aside className="card sim-card">
                <h3>Simulador de Predicción</h3>
                <p className="sim-desc">
                  Desliza dentro del rango real observado ({minObservedX} a {maxObservedX}{" "}
                  {currentModel.unit}) para evaluar la recta y verificar sus limitaciones.
                </p>

                <div className="slider-box">
                  <div className="slider-header">
                    <span>Valor de X ({currentModel.xShort})</span>
                    <strong style={{ color: currentModel.accent }}>
                      {simX} {currentModel.unit}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={minObservedX}
                    max={maxObservedX}
                    step="1"
                    value={simX}
                    onChange={(e) =>
                      setSimValues((prev) => ({
                        ...prev,
                        [currentModel.key]: Number(e.target.value),
                      }))
                    }
                    style={{ accentColor: currentModel.accent }}
                  />
                  <div className="slider-scale">
                    <span>Mín: {minObservedX}</span>
                    <span>Máx: {maxObservedX}</span>
                  </div>
                </div>

                <div className="pred-result">
                  <span className="pred-label">Promedio estimado en escala chilena (ŷ)</span>
                  <div className="pred-number">{formatNum(predictedNote, 2)}</div>
                  <code className="pred-formula">
                    ŷ = {formatNum(stats.intercept, 4)} + {formatNum(stats.slope, 4)} × {simX} ={" "}
                    {formatNum(rawPredictedNote, 2)}
                  </code>

                  {(isTruncatedHigh || isTruncatedLow) && (
                    <div className="truncate-alert">
                      {isTruncatedHigh
                        ? `Nota: la ecuación lineal supera el máximo de la escala chilena (${formatNum(rawPredictedNote, 2)}), por lo que el valor mostrado se acota a 7,00.`
                        : `Nota: la ecuación lineal cae bajo el mínimo de la escala chilena (${formatNum(rawPredictedNote, 2)}), por lo que el valor mostrado se acota a 1,00.`}
                    </div>
                  )}
                </div>

                <div className="warning-box">
                  <strong>Lectura crítica del simulador:</strong>
                  <p>
                    Aunque el modelo estima una nota de <b>{formatNum(predictedNote, 2)}</b>,
                    presenta <b>1 error estándar residual (sₑ) de ±{formatNum(stats.stdError, 2)}</b>{" "}
                    puntos (no confundir con un intervalo de confianza al 95%) y un R² de apenas{" "}
                    <b>{formatNum(stats.r2 * 100, 2)}%</b>. Esto confirma que predecir notas solo
                    con esta variable es estadísticamente poco confiable.
                  </p>
                </div>
              </aside>
            </section>

            {/* Análisis estructurado para la rúbrica */}
            <section className="analysis-grid">
              <div className="card info-card">
                <h3>1. Interpretación del Diagrama de Dispersión (A priori)</h3>
                <p>
                  {excludeOutliers ? currentModel.aPrioriFiltered : currentModel.aPrioriFull}
                </p>
              </div>

              <div className="card info-card">
                <h3>2. Interpretación de r y R²</h3>
                <p>
                  El coeficiente de correlación <strong>r = {formatNum(stats.r, 4)}</strong>{" "}
                  evidencia una relación lineal{" "}
                  <strong>{getCorrelationStrength(stats.r).toLowerCase()}</strong>. Por su parte,{" "}
                  <strong>R² = {formatNum(stats.r2 * 100, 2)}%</strong> indica que solo esa
                  pequeña fracción de la variación en las calificaciones se explica por{" "}
                  {currentModel.xLabel.toLowerCase()}, mientras que el{" "}
                  <strong>{formatNum(unexplainedPct, 2)}%</strong> restante responde a otros
                  factores.
                </p>
              </div>

              <div className="card info-card">
                <h3>3. Análisis de Pertinencia</h3>
                <p>
                  {currentModel.pertinenciaLead} Un coeficiente de determinación de{" "}
                  <strong>{formatNum(stats.r2 * 100, 2)}%</strong> (con{" "}
                  <strong>{formatNum(unexplainedPct, 2)}%</strong> sin explicar){" "}
                  {currentModel.pertinenciaTail}
                </p>
              </div>

              <div className="card info-card highlight-card">
                <h3>4. Alternativas para Mejorar el Modelamiento</h3>
                <ul>
                  <li>
                    <strong>Regresión lineal múltiple:</strong> incorporar horas totales de estudio,
                    asistencia a clases y promedio previo.
                  </li>
                  <li>
                    <strong>Enfoque cualitativo de uso:</strong> segmentar según <em>cómo</em> se usa
                    la IA (pedir explicaciones paso a paso vs. copiar respuestas).
                  </li>
                  <li>
                    <strong>Modelos no lineales:</strong> evaluar rendimientos decrecientes donde un
                    uso excesivo no produce mejoras adicionales en la nota.
                  </li>
                </ul>
              </div>
            </section>
          </>
        ) : (
          /* Vista Comparativa de ambos modelos */
          <section className="compare-section">
            <div className="card">
              <h2>Comparativa directa de ambos modelos (muestra completa, n = 100)</h2>
              <p className="compare-intro">
                Al contrastar las dos variables cuantitativas de uso de Inteligencia Artificial
                frente al promedio de notas, la frecuencia de consultas diarias muestra un ajuste
                levemente mayor que las horas semanales, pero ninguno alcanza un nivel explicativo
                suficiente para un modelo lineal simple confiable.
              </p>

              <div className="table-wrap">
                <table className="compare-table">
                  <thead>
                    <tr>
                      <th>Indicador</th>
                      <th>Modelo 1: Horas IA/semana</th>
                      <th>Modelo 2: Consultas IA/día</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Correlación lineal (r)</strong></td>
                      <td>
                        {formatNum(fullHorasStats.r, 4)} (
                        {getCorrelationStrength(fullHorasStats.r)})
                      </td>
                      <td>
                        <strong>{formatNum(fullConsultasStats.r, 4)}</strong> (
                        {getCorrelationStrength(fullConsultasStats.r)})
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Determinación (R²)</strong></td>
                      <td>{formatNum(fullHorasStats.r2 * 100, 2)}%</td>
                      <td><strong>{formatNum(fullConsultasStats.r2 * 100, 2)}%</strong></td>
                    </tr>
                    <tr>
                      <td><strong>R² Ajustado</strong></td>
                      <td>{formatNum(fullHorasStats.r2Adj * 100, 2)}%</td>
                      <td>{formatNum(fullConsultasStats.r2Adj * 100, 2)}%</td>
                    </tr>
                    <tr>
                      <td><strong>Error estándar residual (sₑ)</strong></td>
                      <td>±{formatNum(fullHorasStats.stdError, 2)} puntos</td>
                      <td>±{formatNum(fullConsultasStats.stdError, 2)} puntos</td>
                    </tr>
                    <tr>
                      <td><strong>Ecuación estimada</strong></td>
                      <td>
                        ŷ = {formatNum(fullHorasStats.intercept, 4)} +{" "}
                        {formatNum(fullHorasStats.slope, 4)}x
                      </td>
                      <td>
                        ŷ = {formatNum(fullConsultasStats.intercept, 4)} +{" "}
                        {formatNum(fullConsultasStats.slope, 4)}x
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Variabilidad NO explicada</strong></td>
                      <td>{formatNum((1 - fullHorasStats.r2) * 100, 2)}%</td>
                      <td>{formatNum((1 - fullConsultasStats.r2) * 100, 2)}%</td>
                    </tr>
                    <tr>
                      <td><strong>¿Es pertinente la recta lineal simple?</strong></td>
                      <td><span className="badge-no">No pertinente</span></td>
                      <td><span className="badge-no">No pertinente</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Barras visuales comparativas */}
              <div className="bars-compare">
                <div className="bar-item">
                  <div className="bar-head">
                    <span>Modelo 1: Varianza explicada por Horas semanales (R²)</span>
                    <strong>{formatNum(fullHorasStats.r2 * 100, 2)}%</strong>
                  </div>
                  <div className="big-bar-track">
                    <div
                      className="big-bar-fill"
                      style={{ width: `${fullHorasStats.r2 * 100}%`, background: "#4f46e5" }}
                    />
                  </div>
                </div>

                <div className="bar-item">
                  <div className="bar-head">
                    <span>Modelo 2: Varianza explicada por Consultas diarias (R²)</span>
                    <strong>{formatNum(fullConsultasStats.r2 * 100, 2)}%</strong>
                  </div>
                  <div className="big-bar-track">
                    <div
                      className="big-bar-fill"
                      style={{ width: `${fullConsultasStats.r2 * 100}%`, background: "#0d9488" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card conclusion-banner">
              <h3>Conclusión clave de los modelos de regresión</h3>
              <p>
                Usar más horas o enviar más consultas a la Inteligencia Artificial se asocia solo
                levemente con mejores promedios. Lo determinante para el rendimiento académico no es
                la cantidad bruta de uso de IA, sino la <strong>calidad del método de estudio</strong>{" "}
                y variables académicas complementarias (esfuerzo individual, asistencia y hábitos
                previos).
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const styles = `
  :root {
    --bg: #f6f8fc;
    --surface: #ffffff;
    --text: #0f172a;
    --muted: #475569;
    --border: #e2e8f0;
    --shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .app-shell {
    min-height: 100vh;
    background: radial-gradient(circle at top right, #e0e7ff 0%, #f6f8fc 42%, #f0fdfa 100%);
    padding-bottom: 56px;
  }

  .hero {
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
    padding: 28px 20px 24px;
  }

  .hero-inner {
    max-width: 1180px;
    margin: 0 auto;
  }

  .hero-top {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    margin-bottom: 10px;
  }

  .pill-tag {
    background: #eef2ff;
    color: #4338ca;
    font-size: 12px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 999px;
    letter-spacing: 0.02em;
  }

  .sample-pill {
    background: #f0fdfa;
    color: #0f766e;
    font-size: 12px;
    font-weight: 600;
    padding: 5px 12px;
    border-radius: 999px;
  }

  .hero h1 {
    margin: 0;
    font-size: clamp(1.35rem, 2.3vw, 1.9rem);
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: -0.02em;
    color: #0f172a;
    max-width: 980px;
  }

  .subtitle {
    margin: 10px 0 12px;
    max-width: 820px;
    color: var(--muted);
    font-size: 0.96rem;
    line-height: 1.5;
  }

  .team-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 0.85rem;
    color: #64748b;
    font-weight: 500;
  }

  .container {
    max-width: 1180px;
    margin: 24px auto 0;
    padding: 0 20px;
  }

  .tabs-bar {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-bottom: 22px;
  }

  .tab-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 13px 16px;
    background: var(--surface);
    border: 1.5px solid var(--border);
    border-radius: 14px;
    color: var(--muted);
    font-weight: 600;
    font-size: 0.92rem;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
    text-align: left;
  }

  .tab-btn:hover {
    transform: translateY(-1px);
    border-color: #cbd5e1;
  }

  .tab-num {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: 8px;
    background: #f1f5f9;
    font-size: 0.78rem;
    font-weight: 800;
    flex-shrink: 0;
  }

  .tab-btn.active.indigo {
    background: #4f46e5;
    border-color: #4f46e5;
    color: #ffffff;
    box-shadow: 0 10px 20px rgba(79, 70, 229, 0.22);
  }
  .tab-btn.active.indigo .tab-num {
    background: rgba(255, 255, 255, 0.2);
    color: #ffffff;
  }

  .tab-btn.active.teal {
    background: #0d9488;
    border-color: #0d9488;
    color: #ffffff;
    box-shadow: 0 10px 20px rgba(13, 148, 136, 0.22);
  }
  .tab-btn.active.teal .tab-num {
    background: rgba(255, 255, 255, 0.2);
    color: #ffffff;
  }

  .tab-btn.active.slate {
    background: #1e293b;
    border-color: #1e293b;
    color: #ffffff;
    box-shadow: 0 10px 20px rgba(30, 41, 59, 0.2);
  }
  .tab-btn.active.slate .tab-num {
    background: rgba(255, 255, 255, 0.18);
    color: #ffffff;
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 20px 22px;
    box-shadow: var(--shadow);
  }

  .kpi-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 20px;
  }

  .kpi-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .kpi-label {
    font-size: 0.78rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
  }

  .kpi-value {
    font-size: 1.9rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    line-height: 1.1;
  }

  .kpi-eq {
    font-size: 1.08rem;
    font-weight: 700;
    color: #0f172a;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    padding: 6px 10px;
    border-radius: 10px;
    margin: 2px 0;
  }

  .kpi-sub {
    font-size: 0.81rem;
    color: var(--muted);
    line-height: 1.35;
  }

  .mini-bar-track {
    width: 100%;
    height: 7px;
    background: #f1f5f9;
    border-radius: 999px;
    overflow: hidden;
    margin: 2px 0;
  }

  .mini-bar-fill {
    height: 100%;
    border-radius: 999px;
    transition: width 0.35s ease;
  }

  .verdict-card {
    background: linear-gradient(135deg, #fff7ed 0%, #ffffff 70%);
    border-color: #fed7aa;
  }

  .verdict-badge {
    display: inline-block;
    width: fit-content;
    background: #ffedd5;
    color: #c2410c;
    font-weight: 700;
    font-size: 0.88rem;
    padding: 6px 12px;
    border-radius: 10px;
    margin: 4px 0;
  }

  .main-grid {
    display: grid;
    grid-template-columns: 1.85fr 1fr;
    gap: 20px;
    margin-bottom: 20px;
    align-items: start;
  }

  .card-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 10px;
  }

  .card-header h2 {
    margin: 6px 0 0;
    font-size: 1.18rem;
    font-weight: 700;
  }

  .model-chip {
    display: inline-block;
    font-size: 0.75rem;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid;
  }

  .controls-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 0.82rem;
    font-weight: 600;
    color: var(--muted);
    background: #f8fafc;
    border: 1px solid var(--border);
    padding: 6px 10px;
    border-radius: 10px;
    cursor: pointer;
    user-select: none;
  }

  .toggle input {
    cursor: pointer;
  }

  .filter-note {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    padding: 8px 12px;
    margin-bottom: 12px;
    font-size: 0.79rem;
    color: #475569;
    line-height: 1.45;
  }

  .svg-wrap {
    width: 100%;
    overflow: hidden;
  }

  .scatter-svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .axis-tick {
    font-size: 11px;
    fill: #64748b;
  }

  .axis-title {
    font-size: 12px;
    font-weight: 700;
    fill: #334155;
  }

  .ceiling-label {
    font-size: 10px;
    font-weight: 600;
    fill: #64748b;
  }

  .legend-row {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
    margin-top: 10px;
    padding-top: 12px;
    border-top: 1px solid #f1f5f9;
    font-size: 0.8rem;
    color: var(--muted);
  }

  .dot-legend {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: middle;
  }

  .legend-tip {
    margin-left: auto;
    color: #94a3b8;
    font-style: italic;
  }

  .sim-card h3 {
    margin: 0 0 6px;
    font-size: 1.1rem;
  }

  .sim-desc {
    margin: 0 0 18px;
    font-size: 0.88rem;
    color: var(--muted);
    line-height: 1.45;
  }

  .slider-box {
    background: #f8fafc;
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 14px;
    margin-bottom: 16px;
  }

  .slider-header {
    display: flex;
    justify-content: space-between;
    font-size: 0.88rem;
    margin-bottom: 10px;
  }

  .slider-box input[type="range"] {
    width: 100%;
    cursor: pointer;
  }

  .slider-scale {
    display: flex;
    justify-content: space-between;
    font-size: 0.75rem;
    color: #94a3b8;
    margin-top: 4px;
  }

  .pred-result {
    text-align: center;
    background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    margin-bottom: 16px;
  }

  .pred-label {
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--muted);
  }

  .pred-number {
    font-size: 2.5rem;
    font-weight: 800;
    color: #f97316;
    line-height: 1.15;
    margin: 6px 0;
  }

  .pred-formula {
    display: inline-block;
    font-size: 0.78rem;
    background: #f1f5f9;
    color: #334155;
    padding: 5px 10px;
    border-radius: 8px;
  }

  .truncate-alert {
    margin-top: 10px;
    padding: 8px 10px;
    border-radius: 10px;
    background: #fff7ed;
    border: 1px solid #fed7aa;
    color: #9a3412;
    font-size: 0.78rem;
    line-height: 1.4;
    text-align: left;
  }

  .warning-box {
    background: #fffbeb;
    border: 1px solid #fde68a;
    border-radius: 12px;
    padding: 12px 14px;
    font-size: 0.84rem;
    color: #78350f;
    line-height: 1.45;
  }

  .warning-box p {
    margin: 6px 0 0;
  }

  .analysis-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px;
  }

  .info-card h3 {
    margin: 0 0 8px;
    font-size: 1rem;
    color: #0f172a;
  }

  .info-card p,
  .info-card li {
    margin: 0;
    font-size: 0.91rem;
    color: var(--muted);
    line-height: 1.55;
  }

  .info-card ul {
    margin: 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .highlight-card {
    background: linear-gradient(135deg, #f0fdfa 0%, #ffffff 75%);
    border-color: #99f6e4;
  }

  .compare-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .compare-section h2 {
    margin: 0 0 8px;
    font-size: 1.3rem;
  }

  .compare-intro {
    margin: 0 0 18px;
    color: var(--muted);
    font-size: 0.95rem;
    line-height: 1.55;
  }

  .table-wrap {
    overflow-x: auto;
  }

  .compare-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.92rem;
  }

  .compare-table th,
  .compare-table td {
    text-align: left;
    padding: 13px 14px;
    border-bottom: 1px solid var(--border);
  }

  .compare-table th {
    background: #f8fafc;
    color: #334155;
    font-weight: 700;
  }

  .badge-no {
    display: inline-block;
    background: #ffedd5;
    color: #c2410c;
    font-weight: 700;
    font-size: 0.8rem;
    padding: 4px 10px;
    border-radius: 999px;
  }

  .bars-compare {
    display: flex;
    flex-direction: column;
    gap: 14px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid var(--border);
  }

  .bar-head {
    display: flex;
    justify-content: space-between;
    font-size: 0.88rem;
    margin-bottom: 6px;
  }

  .big-bar-track {
    width: 100%;
    height: 12px;
    background: #f1f5f9;
    border-radius: 999px;
    overflow: hidden;
  }

  .big-bar-fill {
    height: 100%;
    border-radius: 999px;
  }

  .conclusion-banner {
    background: linear-gradient(135deg, #eef2ff 0%, #f0fdfa 100%);
    border-color: #c7d2fe;
  }

  .conclusion-banner h3 {
    margin: 0 0 8px;
    font-size: 1.08rem;
  }

  .conclusion-banner p {
    margin: 0;
    color: #334155;
    line-height: 1.6;
  }

  @media (max-width: 980px) {
    .kpi-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    .main-grid,
    .analysis-grid,
    .tabs-bar {
      grid-template-columns: 1fr;
    }
  }
`;