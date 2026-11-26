import React, { useMemo, useRef, useState } from 'react';

const COST_PER_METER = 100;

const START_NODES = [
  { id: 'central', name: 'Central', kind: 'central', x: 45, y: 48 },
  { id: 'norte', name: 'Zona Norte', kind: 'building', x: 48, y: 15 },
  { id: 'sur', name: 'Zona Sur', kind: 'building', x: 82, y: 45 },
  { id: 'comercial', name: 'Centro Comercial', kind: 'business', x: 23, y: 78 },
  { id: 'universidad', name: 'Universidad', kind: 'education', x: 73, y: 82 },
];

const START_EDGES = [
  { id: 'e1', from: 'central', to: 'norte', distance: 400 },
  { id: 'e2', from: 'central', to: 'sur', distance: 600 },
  { id: 'e3', from: 'central', to: 'comercial', distance: 300 },
  { id: 'e4', from: 'norte', to: 'sur', distance: 250 },
  { id: 'e5', from: 'sur', to: 'universidad', distance: 250 },
  { id: 'e6', from: 'comercial', to: 'universidad', distance: 200 },
  { id: 'e7', from: 'norte', to: 'comercial', distance: 450 },
  { id: 'e8', from: 'sur', to: 'comercial', distance: 500 },
  { id: 'e9', from: 'norte', to: 'universidad', distance: 550 },
];

const money = (value) => new Intl.NumberFormat('es-BO', {
  style: 'currency', currency: 'BOB', maximumFractionDigits: 0,
}).format(value).replace('BOB', 'Bs');

function kruskal(nodes, edges) {
  const parent = new Map(nodes.map((node) => [node.id, node.id]));
  const rank = new Map(nodes.map((node) => [node.id, 0]));

  const find = (id) => {
    if (parent.get(id) !== id) parent.set(id, find(parent.get(id)));
    return parent.get(id);
  };

  const union = (a, b) => {
    let rootA = find(a);
    let rootB = find(b);
    if (rootA === rootB) return false;
    if (rank.get(rootA) < rank.get(rootB)) [rootA, rootB] = [rootB, rootA];
    parent.set(rootB, rootA);
    if (rank.get(rootA) === rank.get(rootB)) rank.set(rootA, rank.get(rootA) + 1);
    return true;
  };

  const selected = [];
  const sorted = [...edges].sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));
  for (const edge of sorted) {
    if (union(edge.from, edge.to)) selected.push(edge);
    if (selected.length === nodes.length - 1) break;
  }
  return {
    selected,
    totalDistance: selected.reduce((sum, edge) => sum + edge.distance, 0),
    connected: nodes.length <= 1 || selected.length === nodes.length - 1,
    sorted,
  };
}

function findTreePath(nodes, treeEdges, destinationId) {
  const adjacency = new Map(nodes.map((node) => [node.id, []]));
  treeEdges.forEach((edge) => {
    adjacency.get(edge.from)?.push({ id: edge.to, edge });
    adjacency.get(edge.to)?.push({ id: edge.from, edge });
  });
  const queue = [['central', []]];
  const visited = new Set(['central']);
  while (queue.length) {
    const [current, path] = queue.shift();
    if (current === destinationId) return path;
    for (const next of adjacency.get(current) || []) {
      if (!visited.has(next.id)) {
        visited.add(next.id);
        queue.push([next.id, [...path, next.edge]]);
      }
    }
  }
  return null;
}

function Logo({ compact = false }) {
  return (
    <div className={`brand ${compact ? 'brand-compact' : ''}`}>
      <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>Fibra<span className="brand-accent">Plan</span></span>
    </div>
  );
}

function IntroScreen({ onStart }) {
  return (
    <main className="intro-screen">
      <div className="intro-topbar">
        <Logo />
        <span className="topbar-tag">ANÁLISIS DE ALGORITMOS</span>
      </div>

      <section className="hero-grid">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> PLANIFICACIÓN INTELIGENTE DE REDES</div>
          <h1>Conectamos la ciudad de forma <span>más inteligente.</span></h1>
          <p className="hero-lead">Diseña una red de fibra óptica que conecte todos los puntos necesarios utilizando la menor cantidad de cable posible.</p>
          <button className="primary-button hero-button" onClick={onStart}>Explorar el simulador <span>→</span></button>
          <div className="hero-proof">
            <div className="proof-icon">⌁</div>
            <div><strong>Una red. Menor distancia. Menor costo.</strong><span>Optimización de infraestructura mediante teoría de grafos.</span></div>
          </div>
        </div>

        <div className="hero-visual" aria-label="Ilustración de una ciudad conectada por fibra óptica">
          <div className="visual-glow" />
          <div className="city-skyline">
            <div className="tower tower-one"><b /><b /><b /><b /><b /><b /></div>
            <div className="tower tower-two"><b /><b /><b /><b /><b /><b /><b /></div>
            <div className="tower tower-three"><b /><b /><b /><b /><b /></div>
            <div className="tower tower-four"><b /><b /><b /><b /><b /><b /><b /><b /></div>
            <div className="tower tower-five"><b /><b /><b /><b /><b /></div>
            <div className="tower tower-six"><b /><b /><b /><b /><b /><b /></div>
          </div>
          <svg className="hero-network" viewBox="0 0 700 500" role="img" aria-label="Conexiones de fibra óptica entre edificios">
            <path d="M62 325 L190 240 L315 290 L420 145 L555 200 L640 95 M190 240 L240 95 L420 145 M315 290 L390 395 L555 200 M62 325 L110 420 L390 395" />
            {[ [62,325],[190,240],[315,290],[420,145],[555,200],[640,95],[240,95],[390,395],[110,420] ].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />)}
          </svg>
          <div className="visual-caption"><span className="caption-pulse" /> Infraestructura conectada</div>
        </div>
      </section>

      <section className="intro-info-grid">
        <article className="info-panel objective-panel">
          <div className="panel-icon">◎</div>
          <div><span className="panel-kicker">OBJETIVO DEL PROYECTO</span><h2>Optimizar el cableado</h2><p>Encontrar una forma económica de conectar una central con diferentes zonas de una ciudad, reduciendo la distancia total de fibra óptica que se necesita instalar.</p></div>
        </article>
        <article className="info-panel algorithm-panel">
          <div className="panel-icon">⌘</div>
          <div><span className="panel-kicker">ALGORITMO UTILIZADO</span><h2>¿Qué hace Kruskal?</h2><p>Kruskal ordena las conexiones de menor a mayor distancia y las selecciona siempre que no formen un ciclo. El resultado es un árbol de expansión mínima.</p></div>
          <div className="mini-graph" aria-hidden="true"><svg viewBox="0 0 140 100"><path d="M18 50 L65 15 L116 42 L94 85 L38 83 Z M18 50 L94 85 M65 15 L94 85"/><circle cx="18" cy="50" r="6"/><circle cx="65" cy="15" r="6"/><circle cx="116" cy="42" r="6"/><circle cx="94" cy="85" r="6"/><circle cx="38" cy="83" r="6"/></svg></div>
        </article>
      </section>
            <section className="intro-learning-section">
        <div className="intro-section-heading">
          <span className="panel-kicker">RECURSOS DE APRENDIZAJE</span>
          <h2>Aprende más sobre el algoritmo de Kruskal</h2>
          <p>
            Antes de utilizar el simulador, puedes revisar estos recursos
            para comprender cómo funciona el algoritmo y cómo encuentra
            un árbol de expansión mínima.
          </p>
        </div>

        <div className="learning-video-grid">
          <a
            className="learning-video-card"
            href="https://www.youtube.com/watch?v=7fLZxshhUEQ"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="learning-video-icon">
              <span>▶</span>
            </div>

            <div className="learning-video-copy">
              <span className="learning-video-label">
                EXPLICACIÓN DEL ALGORITMO
              </span>

              <h3>Algoritmo de Kruskal</h3>

              <p>
                Facultad de Informática - Universidad Complutense de Madrid.
                Introducción al funcionamiento del algoritmo y al árbol
                de expansión mínima.
              </p>

              <span className="learning-video-link">
                Ver video en YouTube ↗
              </span>
            </div>
          </a>

          <a
            className="learning-video-card"
            href="https://www.youtube.com/watch?v=A_XPyyHr51k"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="learning-video-icon">
              <span>▶</span>
            </div>

            <div className="learning-video-copy">
              <span className="learning-video-label">
                EJERCICIO PRÁCTICO
              </span>

              <h3>Kruskal: ejercicio resuelto paso a paso</h3>

              <p>
                Divulgación Matemática. Un ejercicio práctico para observar
                cómo se seleccionan las conexiones de menor peso y se evitan
                los ciclos.
              </p>

              <span className="learning-video-link">
                Ver video en YouTube ↗
              </span>
            </div>
          </a>
        </div>
      </section>

      <section className="intro-guide-section">
        <div className="intro-section-heading">
          <span className="panel-kicker">CONOCE FIBRAPLAN</span>
          <h2>¿Para qué sirve esta aplicación?</h2>
          <p>
            Una herramienta educativa que conecta la teoría de grafos
            con un problema que podemos encontrar en el mundo real.
          </p>
        </div>

        <div className="intro-guide-grid">

          <article className="intro-guide-card intro-guide-purpose">
            <div className="intro-guide-icon">◎</div>

            <span className="panel-kicker">
              PROPÓSITO DEL PROYECTO
            </span>

            <h3>¿Por qué fue creada FibraPlan?</h3>

            <p>
              FibraPlan fue creada como un proyecto académico de la materia
              Análisis de Algoritmos. Su finalidad es demostrar cómo un
              algoritmo estudiado en clase puede utilizarse para resolver
              un problema relacionado con la instalación de redes de fibra
              óptica.
            </p>

            <p>
              Imagina que una empresa de telecomunicaciones necesita conectar
              diferentes barrios, edificios y establecimientos a una central
              de distribución. Para realizarlo debe instalar cables entre
              distintos puntos, procurando utilizar la menor distancia
              posible y reducir los costos.
            </p>

            <h4>¿Cómo representa este problema la aplicación?</h4>

            <ul className="intro-purpose-list">
              <li>
                <strong>Nodos:</strong> representan la central, barrios,
                edificios y otros puntos que necesitan conexión.
              </li>

              <li>
                <strong>Conexiones:</strong> representan los posibles
                recorridos del cable de fibra óptica.
              </li>

              <li>
                <strong>Pesos:</strong> representan la distancia en metros
                entre dos puntos.
              </li>

              <li>
                <strong>Algoritmo de Kruskal:</strong> selecciona las
                conexiones necesarias para unir todos los puntos con la
                menor distancia total posible, sin formar ciclos.
              </li>
            </ul>

            <div className="intro-purpose-note">
              <strong>Objetivo:</strong> obtener una propuesta de red que
              permita conectar todos los puntos utilizando la menor
              cantidad total de cable posible.
            </div>
          </article>

          <article className="intro-guide-card intro-guide-how">
            <div className="intro-guide-icon">⌘</div>

            <span className="panel-kicker">
              GUÍA DE UTILIZACIÓN
            </span>

            <h3>¿Cómo utilizar FibraPlan?</h3>

            <p>
              La aplicación está dividida en una introducción y un simulador.
              Sigue estos pasos para realizar tu primera simulación.
            </p>

            <div className="intro-guide-steps">

              <div className="intro-guide-step">
                <span className="intro-step-number">01</span>

                <div>
                  <strong>Ingresa al simulador</strong>
                  <p>
                    Presiona el botón «Explorar el simulador» para acceder
                    al área de trabajo.
                  </p>
                </div>
              </div>

              <div className="intro-guide-step">
                <span className="intro-step-number">02</span>

                <div>
                  <strong>Agrega los nodos</strong>
                  <p>
                    Registra los diferentes lugares que necesitas conectar.
                    La Central ya está creada y será siempre el punto
                    de origen.
                  </p>
                </div>
              </div>

              <div className="intro-guide-step">
                <span className="intro-step-number">03</span>

                <div>
                  <strong>Establece las conexiones</strong>
                  <p>
                    Selecciona dos nodos y registra la distancia en metros
                    que tendría el cable entre ellos.
                  </p>
                </div>
              </div>

              <div className="intro-guide-step">
                <span className="intro-step-number">04</span>

                <div>
                  <strong>Ejecuta Kruskal y revisa los resultados</strong>
                  <p>
                    La aplicación seleccionará las conexiones de menor
                    distancia y calculará el costo estimado de la red.
                    También podrás consultar el recorrido desde Central
                    hasta el destino elegido.
                  </p>
                </div>
              </div>

            </div>

            <button
              className="primary-button intro-guide-button"
              onClick={onStart}
            >
              Comenzar a utilizar FibraPlan <span>→</span>
            </button>
          </article>

        </div>

        <div className="intro-disclaimer">
          <strong>Importante:</strong> FibraPlan es una simulación académica.
          El costo de 100 Bs por metro es un valor de ejemplo y el mapa urbano
          es esquemático. Los resultados no representan un presupuesto ni
          un diseño técnico definitivo de instalación.
        </div>
      </section>
      <footer className="intro-footer"><span>FibraPlan</span><span>Proyecto académico · Análisis de Algoritmos</span></footer>
    </main>
  );
}

function GraphSvg({
  nodes,
  edges,
  selectedIds,
  result,
  editMode,
  onMoveNode,
  onDeleteNode,
  onDeleteEdge,
  onMoveEnd,
}) {
  const [draggingNodeId, setDraggingNodeId] = useState(null);

  const byId = new Map(nodes.map((node) => [node.id, node]));

  const handlePointerMove = (event) => {
    if (!draggingNodeId || editMode !== 'move') return;

    const svg = event.currentTarget;
    const matrix = svg.getScreenCTM();

    if (!matrix) return;

    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;

    const position = point.matrixTransform(matrix.inverse());

    const x = Math.max(6, Math.min(94, position.x / 9));
    const y = Math.max(8, Math.min(90, position.y / 5.7));

    onMoveNode(draggingNodeId, x, y);
  };

  const finishMove = () => {
    if (draggingNodeId) {
      setDraggingNodeId(null);
      onMoveEnd();
    }
  };

  return (
    <svg
      className={`network-svg ${editMode === 'move' ? 'mode-move' : ''} ${editMode === 'delete' ? 'mode-delete' : ''}`}
      viewBox="0 0 900 570"
      role="img"
      aria-label="Grafo de nodos y conexiones de fibra óptica"
      onPointerMove={handlePointerMove}
      onPointerUp={finishMove}
      onPointerCancel={finishMove}
    >
      <defs>
        <pattern
          id="graph-grid"
          width="30"
          height="30"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 30 0 L 0 0 0 30"
            fill="none"
            stroke="#e8eef7"
            strokeWidth="1"
          />
        </pattern>

        <filter
          id="node-shadow"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="4"
            stdDeviation="5"
            floodColor="#1d3557"
            floodOpacity=".16"
          />
        </filter>
      </defs>

      <rect width="900" height="570" fill="url(#graph-grid)" />

      {/* Conexiones */}
      {edges.map((edge) => {
        const a = byId.get(edge.from);
        const b = byId.get(edge.to);

        if (!a || !b) return null;

        const isSelected = selectedIds.has(edge.id);

        const mx = ((a.x + b.x) / 2) * 9;
        const my = ((a.y + b.y) / 2) * 5.7;

        return (
          <g
            key={edge.id}
            className={isSelected ? 'edge-selected' : 'edge-normal'}
            onClick={() => {
              if (editMode === 'delete') {
                onDeleteEdge(edge.id);
              }
            }}
          >
            <line
              x1={a.x * 9}
              y1={a.y * 5.7}
              x2={b.x * 9}
              y2={b.y * 5.7}
            />

            <rect
              x={mx - 31}
              y={my - 14}
              width="62"
              height="27"
              rx="8"
              className="edge-label-bg"
            />

            <text
              x={mx}
              y={my + 5}
              textAnchor="middle"
              className="edge-label"
            >
              {edge.distance} m
            </text>
          </g>
        );
      })}

      {/* Nodos */}
      {nodes.map((node) => {
        const cx = node.x * 9;
        const cy = node.y * 5.7;

        const fill =
          node.kind === 'central'
            ? '#1458d4'
            : node.kind === 'business'
              ? '#8b5bd7'
              : node.kind === 'education'
                ? '#e14d59'
                : '#20a36b';

        return (
          <g
            key={node.id}
            transform={`translate(${cx} ${cy})`}
            filter="url(#node-shadow)"
            className={`graph-node ${editMode === 'move' ? 'draggable-node' : ''} ${editMode === 'delete' ? 'deletable-node' : ''}`}
            onPointerDown={(event) => {
              if (editMode !== 'move') return;

              event.preventDefault();

              setDraggingNodeId(node.id);

              const svg = event.currentTarget.ownerSVGElement;

              if (svg?.setPointerCapture) {
                svg.setPointerCapture(event.pointerId);
              }
            }}
            onClick={(event) => {
              if (editMode === 'delete') {
                event.stopPropagation();
                onDeleteNode(node.id);
              }
            }}
          >
            <circle
              r={node.kind === 'central' ? 27 : 23}
              fill={fill}
              stroke="white"
              strokeWidth="4"
            />

            <text
              textAnchor="middle"
              y="7"
              className="node-symbol"
            >
              {node.kind === 'central'
                ? '⌂'
                : node.kind === 'education'
                  ? '✦'
                  : node.kind === 'business'
                    ? '▦'
                    : '●'}
            </text>

            <rect
              x={-Math.max(42, node.name.length * 4.2)}
              y="31"
              width={Math.max(84, node.name.length * 8.4)}
              height="26"
              rx="8"
              className="node-label-bg"
            />

            <text
              y="49"
              textAnchor="middle"
              className="node-label"
            >
              {node.name}
            </text>
          </g>
        );
      })}

      {/* Mensajes cuando el grafo está vacío */}
      {nodes.length === 0 && (
        <>
          <text
            x="450"
            y="265"
            textAnchor="middle"
            className="canvas-hint"
          >
            Tu grafo está vacío.
          </text>

          <text
            x="450"
            y="295"
            textAnchor="middle"
            className="canvas-hint"
          >
            Agrega Central para comenzar a construir tu red.
          </text>
        </>
      )}

      {nodes.length === 1 && (
        <text
          x="450"
          y="530"
          textAnchor="middle"
          className="canvas-hint"
        >
          Agrega más nodos y conexiones para construir tu red.
        </text>
      )}

      {result && !result.connected && (
        <text
          x="450"
          y="545"
          textAnchor="middle"
          className="canvas-warning"
        >
          La red todavía tiene puntos desconectados.
        </text>
      )}
    </svg>
  );
}

function CityMap({ nodes, pathEdges, destination, pathDistance }) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const pathIds = new Set(pathEdges.map((edge) => edge.id));
  const pathNodes = new Set(['central', destination]);
  pathEdges.forEach((edge) => { pathNodes.add(edge.from); pathNodes.add(edge.to); });
  return (
    <div className="city-map-wrap">
      <svg className="city-map-svg" viewBox="0 0 900 570" role="img" aria-label="Mapa urbano esquemático con el recorrido de fibra óptica desde Central hasta el destino">
        <defs>
          <pattern id="city-blocks" width="180" height="145" patternUnits="userSpaceOnUse">
            <rect x="12" y="12" width="62" height="43" rx="7" fill="#e2e9dd" />
            <rect x="86" y="12" width="80" height="43" rx="7" fill="#e9e2d6" />
            <rect x="12" y="68" width="80" height="63" rx="7" fill="#e5e9e0" />
            <rect x="105" y="68" width="61" height="63" rx="7" fill="#e9e4db" />
            <path d="M21 22 h42 M21 31 h30 M96 22 h58 M96 32 h40 M22 82 h56 M115 82 h40" stroke="#c9d3c6" strokeWidth="3" strokeLinecap="round" />
          </pattern>
          <filter id="route-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#1261d6" floodOpacity=".25" /></filter>
        </defs>
        <rect width="900" height="570" fill="#edf2e8" />
        <rect width="900" height="570" fill="url(#city-blocks)" />
        <path d="M0 105 H900 M0 285 H900 M0 455 H900 M140 0 V570 M340 0 V570 M545 0 V570 M745 0 V570" stroke="#fff" strokeWidth="27" fill="none" />
        <path d="M0 105 H900 M0 285 H900 M0 455 H900 M140 0 V570 M340 0 V570 M545 0 V570 M745 0 V570" stroke="#d5ddd5" strokeWidth="2" strokeDasharray="12 12" fill="none" />
        <path d="M560 18 C630 10 650 75 640 130 C630 180 580 190 565 148 C545 98 515 45 560 18Z" fill="#c9e4c8" stroke="#a9cfa9" strokeWidth="2" />
        <path d="M28 370 C80 335 125 355 143 405 C160 452 112 482 65 462 C24 445 2 402 28 370Z" fill="#c9e4c8" stroke="#a9cfa9" strokeWidth="2" />
        <text x="22" y="32" className="map-area-label">MAPA URBANO ESQUEMÁTICO</text>
        {pathEdges.map((edge) => {
          const a = byId.get(edge.from); const b = byId.get(edge.to);
          if (!a || !b) return null;
          return <line key={`under-${edge.id}`} x1={a.x * 9} y1={a.y * 5.7} x2={b.x * 9} y2={b.y * 5.7} className="route-underlay" />;
        })}
        {pathEdges.map((edge) => {
          const a = byId.get(edge.from); const b = byId.get(edge.to);
          if (!a || !b) return null;
          return <line key={edge.id} x1={a.x * 9} y1={a.y * 5.7} x2={b.x * 9} y2={b.y * 5.7} className="route-line" filter="url(#route-shadow)" />;
        })}
        {nodes.map((node) => {
          const cx = node.x * 9; const cy = node.y * 5.7;
          const inPath = pathNodes.has(node.id);
          const isDestination = node.id === destination;
          return <g key={node.id} transform={`translate(${cx} ${cy})`} className={inPath ? 'map-node-active' : 'map-node-muted'}>
            <circle r={node.id === 'central' || isDestination ? 23 : 16} className="map-node-ring" />
            <circle r={node.id === 'central' || isDestination ? 15 : 10} className="map-node-dot" />
            <text y="-30" textAnchor="middle" className="map-node-label">{node.name}{node.id === 'central' ? ' · ORIGEN' : isDestination ? ' · DESTINO' : ''}</text>
          </g>;
        })}
      </svg>
      <div className="map-legend"><span><i className="legend-route" /> Ruta de fibra</span><span><i className="legend-node" /> Puntos de conexión</span></div>
      <div className="map-distance-pill">Recorrido: <strong>{pathDistance.toLocaleString('es-BO')} m</strong></div>
    </div>
  );
}

function SimulatorScreen({ onHome }) {
  const [nodes, setNodes] = useState(START_NODES);
  const [edges, setEdges] = useState(START_EDGES);
  const [nodeName, setNodeName] = useState('');
  const [nodeKind, setNodeKind] = useState('building');
  const [from, setFrom] = useState('central');
  const [to, setTo] = useState('norte');
  const [distance, setDistance] = useState('350');
  const [result, setResult] = useState(null);
  const [destination, setDestination] = useState('universidad');
  const [showCity, setShowCity] = useState(false);
  const [notice, setNotice] = useState('');
  const [showGuide, setShowGuide] = useState(true);
  const fileInputRef = useRef(null);
  const [editMode, setEditMode] = useState('none');

  const selectedIds = useMemo(() => new Set(result?.selected.map((edge) => edge.id) || []), [result]);
  const pathEdges = useMemo(() => result?.connected ? (findTreePath(nodes, result.selected, destination) || []) : [], [nodes, result, destination]);
  const pathDistance = pathEdges.reduce((sum, edge) => sum + edge.distance, 0);
  const destinationNode = nodes.find((node) => node.id === destination);

const addNode = (event) => {
  event.preventDefault();

  // Si el grafo está vacío, el primer nodo será Central.
  if (nodes.length === 0) {
    const centralNode = {
      id: 'central',
      name: 'Central',
      kind: 'central',
      x: 45,
      y: 48,
    };

    setNodes([centralNode]);
    setFrom('central');
    setTo('');
    setDestination('central');
    setNodeName('');
    setResult(null);
    setShowCity(false);

    setNotice(
      'Central se creó correctamente. Ahora puedes agregar los demás nodos.'
    );

    return;
  }

  const cleanName = nodeName.trim();

  if (!cleanName) {
    return setNotice('Escribe un nombre para el nuevo punto.');
  }

  if (
    nodes.some(
      (node) => node.name.toLowerCase() === cleanName.toLowerCase()
    )
  ) {
    return setNotice('Ya existe un nodo con ese nombre.');
  }

  const index = nodes.length;
  const angle = (index * 137.5 * Math.PI) / 180;
  const radius = Math.min(28, 13 + Math.floor(index / 4) * 5);

  const x = Math.max(
    10,
    Math.min(90, 50 + Math.cos(angle) * radius)
  );

  const y = Math.max(
    12,
    Math.min(88, 50 + Math.sin(angle) * radius)
  );

  const newNode = {
    id: `node-${Date.now()}`,
    name: cleanName,
    kind: nodeKind,
    x,
    y,
  };

  setNodes((current) => [...current, newNode]);

  setNodeName('');
  setTo(newNode.id);
  setResult(null);
  setShowCity(false);

  setNotice(`Se agregó "${cleanName}" a la red.`);
};

// Restaurar el grafo original
const resetExample = () => {
  setNodes(START_NODES);
  setEdges(START_EDGES);
  setResult(null);
  setDestination('universidad');
  setShowCity(false);
  setEditMode('none');

  setNotice('Se restauró la red de ejemplo.');

  setFrom('central');
  setTo('norte');
  setDistance('350');
};

// Eliminar una conexión
const removeEdge = (id) => {
  setEdges((current) =>
    current.filter((edge) => edge.id !== id)
  );

  setResult(null);
  setShowCity(false);

  setNotice(
    'Conexión eliminada. Ejecuta nuevamente Kruskal para actualizar los resultados.'
  );
};

// Eliminar un nodo y todas sus conexiones
const removeNode = (id) => {
  if (id === 'central') {
    setNotice(
      'Central es el origen obligatorio de la red y no se puede eliminar individualmente.'
    );
    return;
  }

  const nodeToRemove = nodes.find((node) => node.id === id);

  if (!nodeToRemove) return;

  const remainingNodes = nodes.filter((node) => node.id !== id);

  setNodes(remainingNodes);

  setEdges((current) =>
    current.filter(
      (edge) => edge.from !== id && edge.to !== id
    )
  );

  setFrom((current) =>
    current === id ? 'central' : current
  );

  setTo((current) =>
    current === id
      ? remainingNodes.find((node) => node.id !== 'central')?.id || 'central'
      : current
  );

  setDestination((current) =>
    current === id
      ? remainingNodes.find((node) => node.id !== 'central')?.id || 'central'
      : current
  );

  setResult(null);
  setShowCity(false);

  setNotice(
    `Se eliminó "${nodeToRemove.name}" y sus conexiones relacionadas.`
  );
};

// Limpiar completamente la graficadora
const clearGraph = () => {
  const confirmClear = window.confirm(
    '¿Estás seguro de que deseas eliminar todos los nodos y conexiones? Esta acción no se puede deshacer.'
  );

  if (!confirmClear) return;

  setNodes([]);
  setEdges([]);

  setFrom('');
  setTo('');
  setDestination('');

  setResult(null);
  setShowCity(false);
  setEditMode('none');

  setNotice(
    'El grafo está completamente vacío. Agrega Central para comenzar nuevamente.'
  );
};

// Mover un nodo dentro del grafo
const moveNode = (id, x, y) => {
  setNodes((current) =>
    current.map((node) =>
      node.id === id
        ? { ...node, x, y }
        : node
    )
  );
};

// Aviso al terminar de mover un nodo
const finishMovingNode = () => {
  setNotice(
    'Posición actualizada. Las conexiones mantienen sus distancias registradas.'
  );
};

// Descargar el proyecto actual en formato JSON
const saveAsJSON = () => {
  const project = {
    application: 'FibraPlan',
    version: 1,
    exportedAt: new Date().toISOString(),
    configuration: {
      costPerMeter: COST_PER_METER,
      currency: 'BOB',
    },
    nodes,
    edges,
  };

  const jsonContent = JSON.stringify(project, null, 2);

  const blob = new Blob(
    [jsonContent],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  link.download = `fibraplan-red-${date}.json`;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  setNotice(
    'Tu proyecto se descargó correctamente en formato JSON.'
  );
};

// Cargar un proyecto guardado en formato JSON
const loadJSON = async (event) => {
  const input = event.target;
  const file = input.files?.[0];

  if (!file) return;

  try {
    // Evitar archivos demasiado grandes
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('El archivo supera el límite permitido de 5 MB.');
    }

    // Leer y convertir el archivo
    const content = await file.text();
    const project = JSON.parse(content);

    // Comprobar que sea un proyecto de FibraPlan
    if (
      !project ||
      project.application !== 'FibraPlan' ||
      project.version !== 1
    ) {
      throw new Error(
        'El archivo no pertenece a FibraPlan o tiene una versión incompatible.'
      );
    }

    // Comprobar la estructura principal
    if (
      !Array.isArray(project.nodes) ||
      !Array.isArray(project.edges)
    ) {
      throw new Error(
        'El archivo no contiene una lista válida de nodos y conexiones.'
      );
    }

    // Verificar que el costo sea compatible
    const importedCost = project.configuration?.costPerMeter;

    if (
      importedCost !== undefined &&
      importedCost !== COST_PER_METER
    ) {
      throw new Error(
        'El archivo utiliza una tarifa diferente. La aplicación trabaja actualmente con 100 Bs por metro.'
      );
    }

    // Validar nodos
    const validKinds = [
      'central',
      'building',
      'business',
      'education',
    ];

    const nodeIds = new Set();
    const nodeNames = new Set();

    const importedNodes = project.nodes.map((node) => {
      if (!node || typeof node !== 'object') {
        throw new Error('Se encontró un nodo con datos inválidos.');
      }

      const id = typeof node.id === 'string' ? node.id.trim() : '';
      const name = typeof node.name === 'string' ? node.name.trim() : '';

      if (!id || !name) {
        throw new Error('Todos los nodos deben tener identificador y nombre.');
      }

      if (nodeIds.has(id)) {
        throw new Error(`El identificador "${id}" está repetido.`);
      }

      if (nodeNames.has(name.toLowerCase())) {
        throw new Error(`El nombre "${name}" está repetido.`);
      }

      if (!validKinds.includes(node.kind)) {
        throw new Error(`El tipo del nodo "${name}" no es válido.`);
      }

      if (
        typeof node.x !== 'number' ||
        typeof node.y !== 'number' ||
        !Number.isFinite(node.x) ||
        !Number.isFinite(node.y) ||
        node.x < 0 ||
        node.x > 100 ||
        node.y < 0 ||
        node.y > 100
      ) {
        throw new Error(
          `Las coordenadas del nodo "${name}" no son válidas.`
        );
      }

      nodeIds.add(id);
      nodeNames.add(name.toLowerCase());

      return {
        id,
        name,
        kind: node.kind,
        x: node.x,
        y: node.y,
      };
    });

    // Si hay nodos, debe existir exactamente una Central
    if (importedNodes.length > 0) {
      const centralNodes = importedNodes.filter(
        (node) => node.id === 'central'
      );

      if (
        centralNodes.length !== 1 ||
        centralNodes[0].name !== 'Central' ||
        centralNodes[0].kind !== 'central'
      ) {
        throw new Error(
          'El proyecto debe tener un único nodo Central como origen.'
        );
      }

      if (
        importedNodes.some(
          (node) =>
            node.id !== 'central' &&
            node.kind === 'central'
        )
      ) {
        throw new Error(
          'No se permiten otros nodos de tipo Central.'
        );
      }
    }

    // Validar conexiones
    const edgeIds = new Set();
    const edgePairs = new Set();

    const importedEdges = project.edges.map((edge) => {
      if (!edge || typeof edge !== 'object') {
        throw new Error('Se encontró una conexión inválida.');
      }

      const id = typeof edge.id === 'string' ? edge.id.trim() : '';

      if (!id || edgeIds.has(id)) {
        throw new Error(
          'Las conexiones deben tener identificadores únicos.'
        );
      }

      if (
        typeof edge.from !== 'string' ||
        typeof edge.to !== 'string' ||
        !nodeIds.has(edge.from) ||
        !nodeIds.has(edge.to)
      ) {
        throw new Error(
          'Una conexión hace referencia a un nodo inexistente.'
        );
      }

      if (edge.from === edge.to) {
        throw new Error(
          'No se permiten conexiones de un nodo hacia sí mismo.'
        );
      }

      if (
        typeof edge.distance !== 'number' ||
        !Number.isFinite(edge.distance) ||
        edge.distance <= 0
      ) {
        throw new Error(
          'Todas las conexiones deben tener una distancia positiva.'
        );
      }

      const pair = JSON.stringify(
        [edge.from, edge.to].sort()
      );

      if (edgePairs.has(pair)) {
        throw new Error(
          'El archivo contiene conexiones duplicadas.'
        );
      }

      edgeIds.add(id);
      edgePairs.add(pair);

      return {
        id,
        from: edge.from,
        to: edge.to,
        distance: edge.distance,
      };
    });

    // Actualizar toda la aplicación
    const firstDestination = importedNodes.find(
      (node) => node.id !== 'central'
    );

    setNodes(importedNodes);
    setEdges(importedEdges);

    setNodeName('');
    setNodeKind('building');

    setFrom(importedNodes.length > 0 ? 'central' : '');
    setTo(firstDestination?.id || '');
    setDestination(firstDestination?.id || '');

    setDistance('350');

    setResult(null);
    setShowCity(false);
    setEditMode('none');

    setNotice(
      `Proyecto "${file.name}" cargado correctamente: ${importedNodes.length} nodos y ${importedEdges.length} conexiones.`
    );

  } catch (error) {
    setNotice(
      error instanceof Error
        ? error.message
        : 'No se pudo cargar el archivo JSON.'
    );

  } finally {
    // Permitir volver a seleccionar el mismo archivo
    input.value = '';
  }
};

  const addEdge = (event) => {
    event.preventDefault();
    if (
      !nodes.some((node) => node.id === from) ||
      !nodes.some((node) => node.id === to)
    ) {
      return setNotice('Primero debes tener dos nodos disponibles.');
    }
    const meters = Number(distance);
    if (from === to) return setNotice('Selecciona dos nodos diferentes.');
    if (!Number.isFinite(meters) || meters <= 0) return setNotice('La distancia debe ser un número mayor que cero.');
    if (edges.some((edge) => (edge.from === from && edge.to === to) || (edge.from === to && edge.to === from))) return setNotice('Esa conexión ya existe.');
    const newEdge = { id: `edge-${Date.now()}`, from, to, distance: meters };
    setEdges((current) => [...current, newEdge]);
    setResult(null); setShowCity(false); setNotice('Conexión agregada correctamente.');
  };

  const runKruskal = () => {
    if (nodes.length < 2) return setNotice('Agrega al menos dos nodos para ejecutar Kruskal.');
    const nextResult = kruskal(nodes, edges);
    setResult(nextResult);
    setShowCity(false);
    if (nextResult.connected) {
      const totalCost = nextResult.totalDistance * COST_PER_METER;
      setNotice(`Red optimizada: ${nextResult.selected.length} conexiones seleccionadas.`);
    } else {
      setNotice('No se pudieron conectar todos los nodos. Agrega conexiones entre los grupos separados.');
    }
  };



  return (
    <main className="app-screen">
      <header className="app-header">
        <Logo compact />
        <div className="header-center"><span className="header-dot" /> SIMULADOR DE REDES</div>
        <button className="home-button" onClick={onHome}><span>⌂</span> Inicio</button>
      </header>

      <div className="simulator-content">
        <div className="page-heading">
          <div><span className="section-kicker">DISEÑO DE INFRAESTRUCTURA</span><h1>Simulador de redes de fibra óptica</h1><p>Agrega puntos, define distancias y encuentra una conexión económica con Kruskal.</p></div>
          <div className="cost-card"><span className="cost-icon">Bs</span><div><small>COSTO POR METRO</small><strong>{money(COST_PER_METER)} <em>/ m</em></strong><span>1 metro = 100 Bs</span></div></div>
        </div>

        {showGuide && <section className="guide-banner">
          <div className="guide-symbol">i</div>
          <div className="guide-copy"><strong>¿Cómo funciona el simulador?</strong><p><b>1.</b> Agrega los puntos que quieres conectar. <b>2.</b> Crea conexiones y asigna su distancia en metros. <b>3.</b> Ejecuta Kruskal para seleccionar las conexiones que forman la red de menor distancia total.</p></div>
          <button className="guide-close" onClick={() => setShowGuide(false)} aria-label="Ocultar guía">×</button>
        </section>}

        <section className="workspace">
          <aside className="control-panel">
            <div className="panel-section">
              <div className="control-title"><span className="control-icon plus-icon">＋</span><div><strong>Agregar nodo</strong><small>Nuevo punto de conexión</small></div></div>
              <form onSubmit={addNode} className="control-form">
                <label htmlFor="node-name">Nombre del nodo</label>
                <input id="node-name" value={nodeName} onChange={(event) => setNodeName(event.target.value)} placeholder="Ej. Barrio Miraflores" maxLength={24} />
                <label htmlFor="node-kind">Tipo de punto</label>
                <select id="node-kind" value={nodeKind} onChange={(event) => setNodeKind(event.target.value)}><option value="building">Zona / edificio</option><option value="business">Comercio / empresa</option><option value="education">Centro educativo</option></select>
                <button className="small-primary" type="submit">Agregar nodo</button>
              </form>
            </div>

            <div className="panel-divider" />
            <div className="panel-section">
              <div className="control-title"><span className="control-icon link-icon">⌁</span><div><strong>Agregar conexión</strong><small>Une dos puntos existentes</small></div></div>
              <form onSubmit={addEdge} className="control-form">
                <label htmlFor="from-node">Origen</label>
                <select
                  id="from-node"
                  value={from}
                  onChange={(event) => setFrom(event.target.value)}
                  disabled={nodes.length < 2}
                >
                  {nodes.length === 0 && (
                    <option value="">Sin nodos disponibles</option>
                  )}

                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name}
                    </option>
                  ))}
                </select>
                <label htmlFor="to-node">Destino</label>
                <select
                  id="to-node"
                  value={to}
                  onChange={(event) => setTo(event.target.value)}
                  disabled={nodes.length < 2}
                >
                  {nodes.length === 0 && (
                    <option value="">Sin nodos disponibles</option>
                  )}

                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name}
                    </option>
                  ))}
                </select>
                <label htmlFor="distance">Distancia entre puntos (metros)</label>
                <div className="input-suffix"><input id="distance" type="number" min="1" step="1" value={distance} onChange={(event) => setDistance(event.target.value)} /><span>m</span></div>
                <button
                  className="small-secondary"
                  type="submit"
                  disabled={nodes.length < 2}
                >
                  ＋ Crear conexión
                </button>
              </form>
            </div>

            <div className="panel-divider" />
            <div className="panel-section node-list-section">
              <div className="list-heading"><strong>Nodos actuales</strong><span>{nodes.length}</span></div>
              <div className="node-list">
                {nodes.length === 0 ? (
                  <span className="empty-graph-list">
                    No hay nodos registrados.
                  </span>
                ) : (
                  nodes.map((node) => (
                    <div className="node-list-item" key={node.id}>
                      <span className={`node-color ${node.kind}`} />

                      <span>{node.name}</span>

                      {node.id === 'central' && (
                        <em>ORIGEN</em>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>

          <section className="graph-panel">
            <div className="graph-toolbar">
              <div>
                <strong>Grafo de conexiones</strong>
                <span>Visualización de nodos y distancias</span>
              </div>

              <div className="graph-legend">
                <span>
                  <i className="legend-line normal" />
                  Disponible
                </span>

                <span>
                  <i className="legend-line selected" />
                  Seleccionada por Kruskal
                </span>
              </div>
            </div>

            {/* Herramientas de edición */}
            <div className="graph-edit-toolbar">
              <div className="graph-edit-heading">
                <strong>Herramientas del grafo</strong>
                <span>Administra y guarda tu red</span>
              </div>

              <div className="graph-tool-buttons">

                <button
                  type="button"
                  className={`graph-tool-button ${editMode === 'move' ? 'active' : ''}`}
                  onClick={() => {
                    setEditMode((current) =>
                      current === 'move' ? 'none' : 'move'
                    );
                  }}
                  aria-pressed={editMode === 'move'}
                >
                  <span>↕</span>
                  Mover nodos
                </button>

                <button
                  type="button"
                  className={`graph-tool-button ${editMode === 'delete' ? 'active delete-active' : ''}`}
                  onClick={() => {
                    setEditMode((current) =>
                      current === 'delete' ? 'none' : 'delete'
                    );
                  }}
                  aria-pressed={editMode === 'delete'}
                >
                  <span>⌫</span>
                  Eliminar elemento
                </button>

                <button
                  type="button"
                  className="graph-tool-button clear-tool"
                  onClick={clearGraph}
                >
                  <span>▤</span>
                  Limpiar grafo
                </button>

                <button
                  type="button"
                  className="graph-tool-button save-tool"
                  onClick={saveAsJSON}
                >
                  <span>↓</span>
                  Guardar JSON
                </button>

                <button
                  type="button"
                  className="graph-tool-button load-tool"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <span>↑</span>
                  Cargar JSON
                </button>

              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={loadJSON}
                style={{ display: 'none' }}
              />
            </div>

            {/* Instrucciones del modo seleccionado */}
            {editMode !== 'none' && (
              <div className={`graph-mode-hint ${editMode}`}>
                {editMode === 'move' ? (
                  <>
                    <strong>Modo mover:</strong> mantén presionado un nodo
                    y arrástralo hasta la posición deseada.
                    Presiona nuevamente el botón para salir.
                  </>
                ) : (
                  <>
                    <strong>Modo eliminar:</strong> haz clic en un nodo
                    o en una conexión para eliminarlo.
                    Central está protegido porque es el origen de la red.
                  </>
                )}
              </div>
            )}

            {/* Graficadora */}
            <div className="graph-canvas">
              <GraphSvg
                nodes={nodes}
                edges={edges}
                selectedIds={selectedIds}
                result={result}
                editMode={editMode}
                onMoveNode={moveNode}
                onDeleteNode={removeNode}
                onDeleteEdge={removeEdge}
                onMoveEnd={finishMovingNode}
              />
            </div>

            {/* Acciones de Kruskal */}
            <div className="graph-actions">
              <button
                className="run-button"
                onClick={runKruskal}
                disabled={nodes.length < 2}
              >
                <span>✳</span>
                Ejecutar algoritmo de Kruskal
              </button>

              <button
                className="reset-button"
                onClick={resetExample}
              >
                Restaurar ejemplo
              </button>
            </div>

            {/* Lista de conexiones */}
            <div className="edge-list-area">
              <div className="edge-list-heading">
                <strong>Conexiones registradas</strong>
                <span>{edges.length} conexiones</span>
              </div>

              <div className="edge-chips">

                {edges.length === 0 ? (
                  <p className="empty-graph-list">
                    No hay conexiones registradas.
                  </p>
                ) : (
                  edges.map((edge) => (
                    <div className="edge-chip" key={edge.id}>

                      <span>
                        {nodes.find((node) => node.id === edge.from)?.name}
                      </span>

                      <b>↔</b>

                      <span>
                        {nodes.find((node) => node.id === edge.to)?.name}
                      </span>

                      <strong>{edge.distance} m</strong>

                      <button
                        onClick={() => removeEdge(edge.id)}
                        aria-label="Eliminar conexión"
                        title="Eliminar conexión"
                      >
                        ×
                      </button>

                    </div>
                  ))
                )}

              </div>
            </div>
          </section>
        </section>

        {notice && <div className="notice" role="status"><span>●</span>{notice}<button onClick={() => setNotice('')} aria-label="Cerrar aviso">×</button></div>}

        {result && <section className={`result-panel ${result.connected ? 'result-success' : 'result-warning'}`}>
          <div className="result-heading"><div><span className="section-kicker">RESULTADO DEL ALGORITMO</span><h2>{result.connected ? 'Red de expansión mínima encontrada' : 'La red no está completamente conectada'}</h2><p>{result.connected ? 'Kruskal seleccionó las conexiones necesarias sin formar ciclos.' : 'Hay nodos que no tienen un camino de conexión hasta Central.'}</p></div><span className="result-status">{result.connected ? '✓ Optimizada' : 'Revisar conexiones'}</span></div>
          {result.connected && <div className="metrics-grid"><div className="metric-card"><small>DISTANCIA TOTAL DE CABLE</small><strong>{result.totalDistance.toLocaleString('es-BO')} <em>m</em></strong></div><div className="metric-card"><small>COSTO ESTIMADO TOTAL</small><strong>{money(result.totalDistance * COST_PER_METER)}</strong></div><div className="metric-card"><small>CONEXIONES SELECCIONADAS</small><strong>{result.selected.length} <em>de {edges.length}</em></strong></div></div>}
          {result.connected && <div className="result-bottom"><div className="selected-edge-list"><strong>Conexiones elegidas</strong><div>{result.selected.map((edge) => <span key={edge.id}>{nodes.find((node) => node.id === edge.from)?.name} ↔ {nodes.find((node) => node.id === edge.to)?.name} <b>{edge.distance} m</b></span>)}</div></div><div className="destination-action"><label htmlFor="destination">Mostrar recorrido desde Central hasta:</label><select id="destination" value={destination} onChange={(event) => { setDestination(event.target.value); setShowCity(false); }}>{nodes.filter((node) => node.id !== 'central').map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select><button className="city-button" onClick={() => setShowCity((current) => !current)} disabled={!pathEdges.length}>{showCity ? 'Ocultar mapa urbano' : 'Ver recorrido en la ciudad'} <span>→</span></button></div></div>}
          {result.connected && <p className="result-note">El costo es una estimación académica: distancia total × 100 Bs por metro. No incluye excavación, permisos, equipos ni otros costos reales de instalación.</p>}
        </section>}

        {showCity && result?.connected && <section className="city-panel"><div className="city-panel-heading"><div><span className="section-kicker">VISTA URBANA</span><h2>Recorrido de Central a {destinationNode?.name}</h2><p>Representación esquemática de cómo se distribuiría la fibra óptica en la ciudad.</p></div><div className="route-summary"><strong>{pathDistance.toLocaleString('es-BO')} m</strong><span>{money(pathDistance * COST_PER_METER)} estimados</span></div></div><CityMap nodes={nodes} pathEdges={pathEdges} destination={destination} pathDistance={pathDistance} /><div className="path-steps"><strong>Recorrido de la red</strong><div className="path-step-list"><span className="path-stop origin-stop">Central</span>{pathEdges.map((edge, index) => { const nextId = edge.from === (index === 0 ? 'central' : (pathEdges[index - 1].from === edge.from ? pathEdges[index - 1].to : pathEdges[index - 1].from)) ? edge.to : edge.from; const nextNode = nodes.find((node) => node.id === nextId); return <span className="path-segment" key={edge.id}><i />{edge.distance} m<i /> <b>{nextNode?.name || 'Punto'}</b></span>; })}</div></div><p className="map-disclaimer">El mapa es una ilustración conceptual. Las posiciones representan puntos de conexión y no coordenadas geográficas reales.</p></section>}

        <footer className="simulator-footer"><span>FibraPlan · Proyecto académico</span><span>Algoritmo de Kruskal · Árbol de expansión mínima</span></footer>
      </div>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState('intro');
  return screen === 'intro'
    ? <IntroScreen onStart={() => { setScreen('simulator'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    : <SimulatorScreen onHome={() => { setScreen('intro'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />;
}
