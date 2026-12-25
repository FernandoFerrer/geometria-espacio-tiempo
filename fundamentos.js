"use strict";

const $ = id => document.getElementById(id);
const ejemplos = {
  euclidea: {
    "Triángulo 3–4–5": [-2,-1,2,2],
    "Horizontal": [-3,1,3,1],
    "Coincidentes": [1,1,1,1]
  },
  lorentziana: {
    "Temporal": [0,0,3,4],
    "Luminoso": [0,0,4,4],
    "Espacial": [0,0,4,2],
    "Coincidentes": [0,0,0,0]
  }
};
const inicial = modo => Object.values(ejemplos[modo])[0].slice();
const estado = {euclidea: inicial("euclidea"), lorentziana: inicial("lorentziana")};
let modo;
const esPlano = () => modo === "euclidea";
const ajustar = n => Math.round(Math.min(5,Math.max(-5,n))*4)/4;
const decimal = new Intl.NumberFormat("es-ES", {maximumFractionDigits:4});
const fmt = n => decimal.format(n || 0).replace("-", "−");
const texto = (id,valor) => { $(id).textContent = valor; };

const dibujar = crearDiagrama($("diagram"), (i,x,y) => {
  estado[modo][i] = ajustar(x);
  estado[modo][i+1] = ajustar(y);
  actualizar();
}, fmt);

function controles() {
  const par = esPlano() ? [["x","m"],["y","m"]] : [["x","sl"],["t","s"]];
  $("coordinates").innerHTML = ["A","B"].map((letra,k) => {
    const nombre = (esPlano() ? "Punto " : "Suceso ") + letra;
    const filas = par.map(([eje,unidad],j) => {
      const i = 2*k+j;
      const attrs = `min="-5" max="5" step="0.25" data-i="${i}"`;
      const etiqueta = `${nombre}, ${eje} (${unidad})`;
      return `<div class="coord">
        <label for="slider-${i}">${eje}</label>
        <input type="range" id="slider-${i}" ${attrs} aria-label="${etiqueta}">
        <input type="number" id="valor-${i}" ${attrs} aria-label="${etiqueta}, valor">
        <span>${unidad}</span>
      </div>`;
    }).join("");
    return `<div class="point"><h3>${nombre}</h3>${filas}</div>`;
  }).join("");
  $("presets").innerHTML = Object.keys(ejemplos[modo])
    .map(nombre => `<button type="button">${nombre}</button>`).join("");
}

function sincronizar() {
  estado[modo].forEach((valor,i) => {
    const barra = $("slider-"+i), campo = $("valor-"+i);
    barra.value = valor;
    barra.style.setProperty("--progress", (valor+5)*10+"%");
    if (campo !== document.activeElement) campo.value = valor;
  });
  for (const boton of $("presets").children) {
    const activo = ejemplos[modo][boton.textContent].every((v,i) => v === estado[modo][i]);
    boton.setAttribute("aria-pressed",activo);
  }
}

function comparar(a, b, unidad) {
  const max = Math.max(a,b,0.01);
  texto("value1", fmt(a)+" "+unidad);
  texto("value2", fmt(b)+" "+unidad);
  $("bar1").style.width = 100*a/max+"%";
  $("bar2").style.width = 100*b/max+"%";
}

function distancia(dx,dy) {
  const d2 = dx*dx + dy*dy;
  const d = Math.sqrt(d2);
  const resultado = fmt(Number(d.toFixed(2)))+" m";
  const igual = Number(d.toFixed(2))**2 === d2;
  texto("answer", (igual ? "" : "≈ ")+resultado);
  texto("quick-result", "d "+(igual ? "= " : "≈ ")+resultado);
  texto("explanation", `De A a B, el cambio horizontal es Δx = ${fmt(dx)} m y el vertical es Δy = ${fmt(dy)} m. Al elevarlos al cuadrado y sumarlos obtienes ${fmt(d2)} m².`);
  texto("interpretation", d2 === 0
    ? "Los dos puntos coinciden. El vector es nulo y la distancia vale cero."
    : `La distancia es la raíz cuadrada de esa suma y nunca es negativa. Prueba a juntar los puntos.`);
  comparar(dx*dx,dy*dy,"m²");
}

function intervalo(dx,dt) {
  // x se mide en segundos-luz (sl), t en segundos. Así c = 1 sl/s.
  const [ax,at,bx,bt] = estado.lorentziana;
  const luz = Math.abs(dx), tiempo = Math.abs(dt);
  const s2 = dx*dx - dt*dt;
  const resultado = (s2>0 ? "+" : "")+fmt(s2)+" sl²";
  const recorrido = dt>0 ? "de A a B" : "de B a A";
  const cono = dt>0 ? "futuro" : "pasado";
  let tipo, posicion, lectura;
  if (!luz && !tiempo) {
    tipo = "Coincidentes";
    posicion = "A y B son el mismo suceso. Coinciden en el espacio y en el tiempo.";
    lectura = "El intervalo vale cero, pero no hay dos sucesos distintos que conectar.";
  } else if (s2 === 0) {
    tipo = "Luminoso";
    posicion = `B está en la frontera del cono ${cono} de A.`;
    lectura = `La luz puede viajar ${recorrido} y llegar justo a tiempo. Una señal más lenta llegaría tarde.`;
  } else if (s2 < 0) {
    tipo = "Temporal";
    posicion = `B está dentro del cono ${cono} de A.`;
    lectura = `Hay ${fmt(tiempo-luz)} s de margen. Una señal puede ir ${recorrido} sin superar la velocidad de la luz.`;
  } else {
    tipo = "Espacial";
    posicion = "B está fuera del cono de luz de A.";
    lectura = (tiempo ? `La luz necesitaría ${fmt(luz-tiempo)} s más.` : "Aquí los sucesos son simultáneos y están separados en el espacio.")+" Ninguno puede influir en el otro.";
  }
  texto("answer",resultado);
  texto("kind",tipo);
  texto("quick-result",`Δs² = ${resultado} · ${tipo}`);
  texto("explanation",`${posicion} La luz necesita ${fmt(luz)} s para cubrir la separación. El tiempo entre los sucesos es de ${fmt(tiempo)} s.`);
  texto("interpretation",lectura);
  comparar(luz,tiempo,"s");
  const donde = dx ? `a la ${dx>0 ? "derecha" : "izquierda"} de A` : "en el mismo lugar que A";
  const cuando = dt ? `${fmt(tiempo)} s ${dt>0 ? "después" : "antes"}` : "en el mismo instante";
  texto("events", `A ocurre en x = ${fmt(ax)} sl y t = ${fmt(at)} s. B ocurre en x = ${fmt(bx)} sl y t = ${fmt(bt)} s, ${donde} y ${cuando}.`);
  texto("journey", luz
    ? `La separación espacial es de ${fmt(luz)} sl, unos ${fmt(Math.round(luz*299792.458))} km.`
    : "La separación espacial es nula.");
}

function actualizar() {
  sincronizar();
  const puntos = estado[modo];
  texto("zoom-points", `A (${fmt(puntos[0])}, ${fmt(puntos[1])})  ·  B (${fmt(puntos[2])}, ${fmt(puntos[3])})`);
  const dx = puntos[2]-puntos[0], dy = puntos[3]-puntos[1];
  const cuadrado = v => v < 0 ? "("+fmt(v)+")²" : fmt(v)+"²";
  const operacion = cuadrado(dx)+(esPlano() ? " + " : " − ")+cuadrado(dy);
  texto("substitution",(esPlano() ? "d² = " : "Δs² = ")+operacion);
  if (esPlano()) distancia(dx,dy);
  else intervalo(dx,dy);
  dibujar(modo,puntos);
}

function cambiar(geometria) {
  modo = geometria;
  const plano = esPlano();
  $("workspace").dataset.geometry = modo;
  $("workspace").setAttribute("aria-labelledby",modo);
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    tab.setAttribute("aria-selected",tab.id === modo);
    tab.tabIndex = tab.id === modo ? 0 : -1;
  }
  for (const link of document.querySelectorAll(".menu a")) {
    if (link.hash === "#"+modo) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  }
  texto("plot-title",plano ? "Distancia entre dos puntos" : "El cono de luz");
  texto("metric-title",plano ? "Distancia euclídea" : "Intervalo de espaciotiempo");
  texto("metric",plano ? "d² = Δx² + Δy²" : "Δs² = Δx² − (cΔt)²");
  texto("result-title",plano ? "Resultado" : "Resultado y clasificación");
  texto("question",plano ? "¿Puede la distancia ser negativa?" : "¿Puede llegar la luz a tiempo?");
  texto("measure1",plano ? "Horizontal · Δx²" : "Tiempo de la luz");
  texto("measure2",plano ? "Vertical · Δy²" : "Tiempo transcurrido");
  $("kind").hidden = plano;
  $("euclidean-story").hidden = !plano;
  $("lorentz-story").hidden = plano;
  controles();
  actualizar();
}

$("coordinates").addEventListener("input", ({target}) => {
  if (!Number.isFinite(target.valueAsNumber)) return;
  estado[modo][target.dataset.i] = ajustar(target.valueAsNumber);
  actualizar();
});
$("coordinates").addEventListener("focusout", ({target}) => {
  if (target.type === "number") target.value = estado[modo][target.dataset.i];
});
$("coordinates").addEventListener("keydown", e => {
  if (e.key === "Enter") e.target.blur();
});
$("presets").addEventListener("click", ({target}) => {
  if (target.tagName !== "BUTTON") return;
  estado[modo] = ejemplos[modo][target.textContent].slice();
  actualizar();
});
$("reset").onclick = () => { estado[modo] = inicial(modo); actualizar(); };

function ir(destino, desplazar=false) {
  if (modo !== destino) cambiar(destino);
  if (location.hash !== "#"+destino) history.replaceState(null,"","#"+destino);
  if (desplazar) {
    $(destino).focus({preventScroll:true});
    $("laboratorio").scrollIntoView();
  }
}
for (const tab of document.querySelectorAll('[role="tab"]')) {
  tab.onclick = () => ir(tab.id);
  tab.onkeydown = e => {
    const otro = esPlano() ? "lorentziana" : "euclidea";
    const destino = {ArrowRight:otro,ArrowLeft:otro,Home:"euclidea",End:"lorentziana"}[e.key];
    if (!destino) return;
    e.preventDefault();
    ir(destino);
    $(destino).focus();
  };
}
for (const link of document.querySelectorAll(".menu a, [data-go]")) {
  link.onclick = e => {
    e.preventDefault();
    $("lessons").open = false;
    ir(link.dataset.go || link.hash.slice(1),true);
  };
}
document.addEventListener("click", e => {
  if (!$("lessons").contains(e.target)) $("lessons").open = false;
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("lessons").open) {
    $("lessons").open = false;
    $("lessons").querySelector("summary").focus();
  }
});
$("lessons").onfocusout = e => {
  if (e.relatedTarget && !$("lessons").contains(e.relatedTarget)) $("lessons").open = false;
};
$("help").onclick = () => $("guide").showModal();
$("guide").onclick = e => {
  if (e.target.closest("[data-close]") || e.target === $("guide")) $("guide").close();
};

// Se mueve el mismo gráfico para conservar sus valores y el arrastre en la vista ampliada.
const expandir = $("expand");
function accionZoom(ampliado) {
  expandir.title = ampliado ? "Cerrar gráfico ampliado" : "Ampliar gráfico";
  expandir.setAttribute("aria-label",expandir.title);
  expandir.querySelector("path").setAttribute("d",ampliado
    ? "m5 5 14 14m0-14L5 19" : "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6");
}
expandir.onclick = () => {
  if ($("zoom").open) return $("zoom").close();
  $("zoom").append($("plot"));
  accionZoom(true);
  $("zoom").showModal();
};
$("zoom").onclose = () => {
  $("settings").before($("plot"));
  accionZoom(false);
  expandir.focus({preventScroll:true});
};
function abrirEnlace() {
  const destino = location.hash.slice(1);
  if (Object.hasOwn(ejemplos,destino)) cambiar(destino);
  else if (!modo) cambiar("euclidea");
}
window.addEventListener("hashchange",abrirEnlace);
abrirEnlace();
