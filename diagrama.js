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

    const [ax, ay, bx, by] = puntos;
    const plano = modo === "euclidea";
    // Amplía los triángulos pequeños sin recortar los puntos ni deformar los ángulos.
    const rango = plano && !svg.closest("dialog") ? Math.max(arrastre?.rango || 2.8, Math.abs(ax)+.75, Math.abs(ay)+.75, Math.abs(bx)+.75, Math.abs(by)+.75) : 5.6;
    escala = Math.min(w - 2 * margen,h - 28)/(2*rango);
    const a = X(ax), b = Y(ay), x = X(bx), y = Y(by);
    const dx = x - a, dy = y - b, largo = Math.hypot(dx, dy);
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

    const etiquetaX = [(a+x)/2, limitar(b+(dy>0 ? -12 : 24),20,h-6)];
    const etiquetaY = [limitar(x+Math.sign(dx)*24,17,w-17),(b+y)/2+5];
    const catetos = plano && dx && dy;
    const nombres = [[a,b,-1],[x,y,1]].map(([px,py,signo]) => {
      const lado = dx < 0 ? -signo : signo;
      const abajo = py < 35 || (py < h-34 && py > cy && py < cy+38);
      return [limitar(px+lado*17,12,w-12), py+(abajo ? 25 : -12)];
    });
    const ocupados = [[a,b+5],[x,y+5],...nombres];
    if (catetos) ocupados.push(etiquetaX,etiquetaY);
    function marca(px,py,n) {
      // Oculta las cifras que quedarían detrás de un punto, una letra o un cateto.
      if (ocupados.some(([tx,ty]) => Math.abs(px-tx)<22 && Math.abs(py-ty)<19)) return;
      if (catetos && ((Math.abs(px-x)<10 && (py-y)*(py-b)<=0) ||
          (Math.abs(py-b)<11 && (px-x)*(px-a)<=0))) return;
      const t = largo ? limitar(((px-a)*dx+(py-5-b)*dy)/(largo*largo),0,1) : 0;
      if (Math.hypot(px-a-t*dx,py-5-b-t*dy) < 12) return;
      texto(px,py,formato(n),"tick");
    }
    const gridX = Math.floor((cx - margen) / escala);
    const gridY = Math.floor((cy - 12) / escala);
    for (let n = -gridX; n <= gridX; n++) {
      if (!n) continue;
      linea(X(n),12,X(n),h-12,"#25364d");
      if (Math.abs(n) <= 5 && (escala > 28 || n % 2 === 0)) marca(X(n),cy+19,n);
    }
    for (let n = -gridY; n <= gridY; n++) {
      if (!n) continue;
      linea(margen,Y(n),w-margen,Y(n),"#25364d");
      if (Math.abs(n) <= 5 && (escala > 28 || n % 2 === 0)) marca(cx-16,Y(n)+4,n);
    }
    linea(margen,cy,w-margen+3,cy,"#b5c5dd",1.3,'marker-end="url(#punta)"');
    linea(cx,h-12,cx,9,"#b5c5dd",1.3,'marker-end="url(#punta)"');
    texto(w-margen,compacto && plano ? cy+26 : cy-11,plano ? "x (m)" : "x (sl)","label","end");
    texto(cx+11,21,plano ? "y (m)" : "t (s)","label","start");
    marca(cx-14,cy+18,0);

    if (catetos) {
      partes.push(`<path d="M${a} ${b}H${x}V${y}" stroke="#c3deff" stroke-width="1.7" fill="none" stroke-dasharray="6 5"/>`);
      if (Math.abs(dx) > 40) texto(...etiquetaX,"Δx");
      if (Math.abs(dy) > 38) texto(...etiquetaY,"Δy");
    }
    if (largo > 17) {
      linea(a,b,x-11*dx/largo,y-11*dy/largo,"#f3f8ff",2.4,largo>33 ? 'marker-end="url(#punta)"' : "");
    }
    const radio = compacto ? 6.5 : 8;
    for (const [nombre,px,py,i] of [["A",a,b,0],["B",x,y,1]]) {
      const color = nombre === "A" ? "#61efff" : "#ffc398";
      const [tx,ty] = nombres[i];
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
    arrastre = {id:e.pointerId, i, escala, rango: Math.max(2.8, ...puntos.map(v => Math.abs(v)+.75)), x:e.clientX, y:e.clientY, ax:puntos[i], ay:puntos[i+1]};
    svg.setPointerCapture(e.pointerId);
    svg.classList.add("dragging");
  });
  svg.addEventListener("pointermove", e => {
    if (arrastre?.id !== e.pointerId) return;
    const {i,x,y,ax,ay,escala} = arrastre;
    alMover(i, ax+(e.clientX-x)/escala, ay-(e.clientY-y)/escala);
  });
  svg.addEventListener("lostpointercapture", () => {
    arrastre = null;
    svg.classList.remove("dragging");
    dibujar();
  });
  new ResizeObserver(dibujar).observe(svg);
  return (geometria, valores) => {
    modo = geometria;
    puntos = valores;
    dibujar();
  };
}
