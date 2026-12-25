"use strict";

// Una unidad tiene el mismo tamaño en ambos ejes, también al cambiar de pantalla.
function crearDiagrama(svg, alMover, formato) {
  let escala, cx, cy, puntos, modo, arrastre;
  const X = x => cx + x * escala;
  const Y = y => cy - y * escala;
  const limitar = (n, min, max) => Math.min(max, Math.max(min, n));

  function dibujar() {
    const { width: w, height: h } = svg.getBoundingClientRect();
    if (!puntos || !w || !h) return;
    const compacto = w < 500;
    const margen = compacto ? 16 : 28;
    cx = w / 2;
    cy = h / 2;
    escala = Math.min((w - 2 * margen) / 11, (h - 28) / 11);
    const [ax, ay, bx, by] = puntos;
    const a = X(ax), b = Y(ay), x = X(bx), y = Y(by);
    const dx = x - a, dy = y - b, largo = Math.hypot(dx, dy);
    const plano = modo === "euclidea";
    const partes = [];
    function linea(x1,y1,x2,y2,stroke,ancho=1,extra="") {
      partes.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${ancho}" ${extra}/>`);
    }
    function texto(px,py,valor,clase="label",ancla="middle",color="") {
      partes.push(`<text x="${px}" y="${py}" text-anchor="${ancla}" class="${clase}" fill="${color || "currentColor"}">${valor}</text>`);
    }
    partes.push(`<defs>
      <linearGradient id="luz" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop stop-color="#7c8bff" stop-opacity=".26"/><stop offset="1" stop-color="#6376ed" stop-opacity=".06"/>
      </linearGradient>
      <marker id="punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0 0 10 5 0 10 2 5Z" fill="#f3f8ff"/>
      </marker>
    </defs>`);

    if (plano) {
      partes.push(`<path d="M${a} ${b}H${x}V${y}Z" fill="#5ab5ff" fill-opacity=".17"/>`);
    } else {
      // Corte del cono de Minkowski con vértice en A, c = 1 sl/s.
      for (const borde of [0,h]) {
        const radio = Math.abs(borde - b);
        partes.push(`<path d="M${a-radio} ${borde}L${a} ${b} ${a+radio} ${borde}" fill="url(#luz)"/>`);
        linea(a-radio,borde,a,b,"#adbaff",1.6);
        linea(a+radio,borde,a,b,"#adbaff",1.6);
      }
    }

    const gridX = Math.floor((cx - margen) / escala);
    const gridY = Math.floor((cy - 12) / escala);
    for (let n = -gridX; n <= gridX; n++) {
      if (!n) continue;
      linea(X(n),12,X(n),h-12,"#25364d");
      if (Math.abs(n) <= 5 && (!compacto || n % 2 === 0)) texto(X(n),cy+19,formato(n),"tick");
    }
    for (let n = -gridY; n <= gridY; n++) {
      if (!n) continue;
      linea(margen,Y(n),w-margen,Y(n),"#25364d");
      if (Math.abs(n) <= 5 && (!compacto || n % 2 === 0)) texto(cx-9,Y(n)+4,formato(n),"tick","end");
    }
    linea(margen,cy,w-margen+3,cy,"#b5c5dd",1.3,'marker-end="url(#punta)"');
    linea(cx,h-12,cx,9,"#b5c5dd",1.3,'marker-end="url(#punta)"');
    texto(w-margen,cy-11,plano ? "x (m)" : "x (sl)","label","end");
    texto(cx+11,21,plano ? "y (m)" : "t (s)","label","start");
    texto(cx-10,cy+18,"0","tick","end");

    if (plano && dx && dy) {
      partes.push(`<path d="M${a} ${b}H${x}V${y}" stroke="#c3deff" stroke-width="1.7" fill="none" stroke-dasharray="6 5"/>`);
      if (Math.abs(dx) > 40) texto((a+x)/2,limitar(b+(dy>0 ? -10 : 22),20,h-6),"Δx");
      if (Math.abs(dy) > 38) texto(limitar(x+Math.sign(dx)*23,17,w-17),(b+y)/2+5,"Δy");
    }
    if (largo > 17) {
      linea(a,b,x-11*dx/largo,y-11*dy/largo,"#f3f8ff",2.4,largo>33 ? 'marker-end="url(#punta)"' : "");
    }
    const radio = compacto ? 6.5 : 8;
    for (const [nombre,px,py,signo] of [["A",a,b,-1],["B",x,y,1]]) {
      const color = nombre === "A" ? "#61efff" : "#ffc398";
      const lado = dx < 0 ? -signo : signo;
      const abajo = py < 35 || (py < h-34 && py > cy && py < cy+25);
      const tx = limitar(px+lado*17,12,w-12);
      const ty = py+(abajo ? 24 : -12);
      partes.push(`<circle cx="${px}" cy="${py}" r="${radio}" fill="${color}" style="filter:drop-shadow(0 0 6px ${color}aa)"/>`);
      if (nombre === "B" && !largo) {
        partes.push(`<circle cx="${x}" cy="${y}" r="${radio+3}" stroke="#61efff" stroke-width="2" fill="none"/>`);
      }
      texto(tx,ty,nombre,"point-name","middle",color);
      partes.push(`<circle cx="${px}" cy="${py}" r="22" data-point="${nombre}" fill="transparent"/>`);
    }
    svg.innerHTML = partes.join("");
    svg.setAttribute("aria-label", `${plano ? "Plano cartesiano" : "Cono de luz con vértice en A"}. A (${formato(ax)}, ${formato(ay)}), B (${formato(bx)}, ${formato(by)}). Usa los controles para cambiar las coordenadas.`);
  }

  svg.addEventListener("pointerdown", e => {
    if (arrastre || e.button !== 0 || !e.target.dataset.point) return;
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const dist = i => Math.hypot(x-X(puntos[i]), y-Y(puntos[i+1]));
    const i = dist(0) < dist(2) ? 0 : 2;
    arrastre = {id:e.pointerId, i, x:e.clientX, y:e.clientY, ax:puntos[i], ay:puntos[i+1]};
    svg.setPointerCapture(e.pointerId);
    svg.classList.add("dragging");
  });
  svg.addEventListener("pointermove", e => {
    if (arrastre?.id !== e.pointerId) return;
    const {i,x,y,ax,ay} = arrastre;
    alMover(i, ax+(e.clientX-x)/escala, ay-(e.clientY-y)/escala);
  });
  svg.addEventListener("lostpointercapture", () => {
    arrastre = null;
    svg.classList.remove("dragging");
  });
  new ResizeObserver(dibujar).observe(svg);
  return (geometria, valores) => {
    modo = geometria;
    puntos = valores;
    dibujar();
  };
}
