# Geometría del Espaciotiempo

[Abre el curso en GitHub Pages](https://fernandoferrer.github.io/geometria-espacio-tiempo/)

## Lección 1 · Fundamentos

- [Geometría euclídea](https://fernandoferrer.github.io/geometria-espacio-tiempo/#euclidea). Mueve A y B para ver el vector, sus componentes y su longitud.
- [Geometría lorentziana](https://fernandoferrer.github.io/geometria-espacio-tiempo/#lorentziana). Compara el tiempo disponible con el que necesita la luz para viajar entre dos posiciones.

En el plano, las coordenadas se miden en metros. En el diagrama de Minkowski, la posición se mide en segundos-luz (sl) y el tiempo en segundos (s). Con estas unidades, c = 1 sl/s. Usamos Δs² = Δx² − (cΔt)².

## Desarrollo

Descarga el repositorio y abre `index.html`. La lección funciona sin conexión. No requiere instalación ni compilación.

- `index.html` contiene la navegación, el laboratorio y la explicación.
- `curso.css` contiene los estilos compartidos.
- `fundamentos.js` gestiona las coordenadas, los ejemplos, los cálculos y la interpretación.
- `diagrama.js` dibuja el gráfico SVG y controla el arrastre.
- `assets/` contiene la ilustración, el icono y las fuentes locales DM Sans y Cormorant Garamond con sus licencias OFL.

Para añadir otra lección, crea una página HTML con su propio archivo de cálculo. Reutiliza la cabecera y los estilos. Añade el enlace al menú «Lecciones» y usa rutas relativas para que el sitio funcione dentro de la ruta del repositorio.

## Comprobaciones

1. El triángulo inicial tiene catetos de 4 m y 3 m. La distancia es 5 m. Si los puntos coinciden, la distancia es 0 m.
2. En la geometría lorentziana, los ejemplos temporal, luminoso y espacial dan −7, 0 y +12 sl², respectivamente. El ejemplo de sucesos coincidentes da 0 sl² sin identificarlo como una trayectoria de luz.
3. Con A en (0, 0) y B en (3, −4), B está en el pasado de A y una señal puede viajar de B a A.
4. Amplía el gráfico, mueve un punto y cierra la vista. Comprueba que se conservan las coordenadas. Cambia de geometría y vuelve. «Restablecer» solo afecta al laboratorio activo.
