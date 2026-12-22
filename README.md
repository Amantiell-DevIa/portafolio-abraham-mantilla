# Portafolio · Abraham Mantilla

Web personal de una página. Vende dos cosas: funnels de lanzamiento (opt-in, thank you page, GoHighLevel y email) y webs de empresa en código puro. El público son equipos de lanzamiento y colegas de marketing de España y LATAM, que casi siempre llegan por un enlace de WhatsApp en el móvil, y empresas que quieren una web seria.

HTML, CSS y JS sin compilación y sin librerías. Todo se sirve desde el propio sitio, también la fuente.

La idea, los colores y los límites de diseño están en [CONCEPTO.md](CONCEPTO.md). Lo que falta, en [PENDIENTES.md](PENDIENTES.md).

## Estructura

```
index.html              la página entera: se lee completa sin JS y con movimiento reducido
legal.html              aviso legal y privacidad (en producción, /legal)
assets/css/style.css    tokens oscuro/claro y todos los estilos
assets/js/main.js       tema, perfil, hero, casos, hoja de precio y cotizador
assets/fonts/           Geist variable, subconjunto latino
assets/img/webs/        pantallas de los casos: {slug}-1-{720,960,1280} (portada) y {slug}-resto-{…} (las demás, en tira)
assets/img/brand/       foto (abraham-96 en la cabecera, abraham-400 en «Hablas siempre conmigo»), og-ruta.jpg (vista previa al compartir), favicon-am.png y apple-touch-am.png
vercel.json             cabeceras de seguridad, caché y URL sin .html
```

## Cómo funciona

- **El titular es el funnel (hero).** El punto de «leads.» es un lead: cae al opt-in, escribe su nombre, pasa por la thank you page, GoHighLevel y el email, se convierte en una notificación de venta y vuelve al titular como punto final de «ventas.». La palabra «ventas» se va llenando en cada parada. En «Empresa» el recorrido es Google, web, ficha y WhatsApp, y el titular pasa a «Entran visitas. Salen clientes.». Arranca solo una vez y dura unos 8 segundos.
- **El opt-in funciona de verdad.** Quien escribe su nombre lo ve crecer en el titular («Entra Marta. Sale una venta.») y hace el recorrido. El botón de la banda dice en cada momento lo que hace: Pruébalo, Ver demo, Saltar, Ahora tú o Repetir.
- **Modo escritura en el móvil.** Al tocar el campo se recogen el subtítulo y los botones (clase `escribe` en `<html>`) para que el teclado no tape ni el titular ni el campo. Al cerrarlo, vuelve todo a su sitio.
- **Un solo perfil.** «Lanzamiento / Empresa» se elige en el hero o en las tarifas y cambia las dos cosas, también el titular y el botón principal.
- **El nombre vuelve.** Lo que se escribe en el opt-in aparece en el cierre («Marta, ¿lanzamos esta semana?») y en el cotizador. No se guarda ni se envía.
- **Casos.** Salen en el orden del HTML; las dos primeras tarjetas son las grandes (El Mercado Invisible y Menigar). Cada web pasa sus propias pantallas al bajar por la página o al poner el ratón encima. En móvil es un carrusel.
- **Hoja de precio.** Los extras discontinuos se vuelven sólidos al elegirlos y viajan al mensaje de WhatsApp.
- **Cotizador.** Cuatro pasos y abre WhatsApp con el mensaje escrito. En el último, el botón va pegado al campo y el mensaje debajo: así, en el móvil, el teclado no lo tapa. Sin JS, los mismos botones abren WhatsApp directamente.

## Cambiar cosas

| Qué | Dónde |
| --- | --- |
| Precio y lista de lo que incluye | `index.html`, `data-hoja="lanzamiento"`. El rango con extras (190–400 €) está en `initHoja()`, en `main.js` |
| Extras | `index.html`, `.sheet__add`: el `value` es lo que se lee en WhatsApp |
| Preguntas del cotizador | `index.html`, `<dialog>`: cada `value` es lo que se lee en WhatsApp |
| Titular, estados y botón del hero | `main.js`, constante `MODO`. El titular y los textos iniciales están también en `index.html`: cambia los dos sitios |
| Pantallas del recorrido | `index.html`, `data-recorrido`. `data-ancla` marca dónde aterriza el lead en cada pantalla |
| Ritmo del recorrido | `main.js`: `pausas` (lo que se detiene en cada parada, en ms) y `CARGA` (cuánto se llena la palabra) |
| Las palabras «ventas» y «clientes» del titular | `index.html`, `.sells`. Van como texto y, además, como trazo dibujado (la versión discontinua), para que Google lea el titular una sola vez. Si cambias la palabra, hay que volver a dibujar el trazo: contornos de Geist 680 en milésimas de em, con la línea base en 858 y el espaciado de −0,055 em |
| Tamaño del titular | Lo calcula `ajustar()` con el ancho real de las letras. Si cambias la frase, actualiza en `style.css` los anchos de partida: 11.72 (una línea) y 5.88 (dos líneas) |
| Vista previa al compartir | `assets/img/brand/og-ruta.jpg`, 1200 × 630. Es una captura del propio hero terminado |
| Barras de velocidad | `index.html`, `.bars`: cambia `--v` y el número a la vez |
| Colores | `style.css`, los dos bloques de tokens del principio |

El Mercado Invisible se enseña en su modo claro (22 dic 2026). Para repetir la captura, pulsa «Claro» en la propia web y exporta con `quality=90`: con 78, los fondos claros se ven a cuadros.

### Añadir un caso

1. Captura 3 o 4 pantallas de la web a 1440 × 900 (que no se lean matrículas, teléfonos ni datos de personas).
2. Exporta la portada y la tira con las demás:

```python
from PIL import Image
slug, fotos = 'nueva-web', ['1.png', '2.png', '3.png']
ims = [Image.open(f).convert('RGB').resize((1280, 800), Image.LANCZOS) for f in fotos]
tira = Image.new('RGB', (1280, 800 * (len(ims) - 1)))
for i, im in enumerate(ims[1:]): tira.paste(im, (0, 800 * i))
for nombre, im in (('1', ims[0]), ('resto', tira)):
    for w in (720, 960, 1280):
        im.resize((w, im.height * w // 1280), Image.LANCZOS).save(f'assets/img/webs/{slug}-{nombre}-{w}.webp', quality=78, method=6)
```

3. Copia un `<article class="case">` y cambia `data-cat`, `data-visor` (el slug), `data-pantallas` (el total, con la portada), el enlace, la cifra, el nombre y la línea (8 palabras como mucho).

## Verlo en local

```bash
python3 -m http.server 4380 --directory ~/Documents/PORTAFOLIO
```

Y abre http://127.0.0.1:4380.

## Publicar

Vercel publica solo cada vez que se sube un commit a la rama `main`. No hay entorno de pruebas intermedio: lo que se sube a `main` es lo que ve la gente.

## Verificación (22 de diciembre de 2026)

| Prueba | Resultado |
| --- | --- |
| Funciones, con ratón, dedo y teclado reales | 117 de 117: hero, perfil, filtros, cotizador, teclado, tema, sin JS y movimiento reducido |
| Consola y red | 0 errores |
| Lo que lee Google | un solo `h1`, titulares en orden, todas las imágenes con texto alternativo y medidas, ninguna ancla rota |
| Desbordamiento | 0 px en 14 anchos, de 320 a 2560 px |
| La banda no salta | misma altura en 14 anchos con nombres de 1 a 18 letras |
| Fluidez del hero | 60 fps y ningún fotograma de más de 25 ms, también con el procesador frenado ×4 |
| Contraste | AA en 32 estados (dos temas, móvil y escritorio, con el cotizador abierto y la página legal). Durante la animación del hero, el peor momento es 5,0:1 |
| Safari de escritorio (WebKit) | 8 cargas del hero a 390 y 1440 px, en los dos temas y con nombre propio: 0 errores |
| Safari de iPhone (iPhone 17 simulado, iOS 27.2) | los dos perfiles con el dedo: escribir con el teclado, cerrarlo sin enviar, enviar, deslizar y llegar al último paso del cotizador con el nombre puesto. El salto a WhatsApp se probó con el hero anterior |
| Primera vista en móvil | 247 KB y 12 peticiones (antes, 462 KB y 18) |
| LCP en móvil con 4G lento | 1,6 s en tres cargas (antes, 1,7 s) |
| Texto | 342 palabras a la vista (antes, 416) |

### De dónde salen las barras de velocidad

LCP medido el 22 de diciembre de 2026 en Chrome, a 390 px, con 4G rápido (165 ms y 9 Mbps) y el procesador frenado ×4. Tres cargas por web; la página enseña la peor.

| Web | 4G rápido, tres cargas (ms) | 4G lento, una carga (ms) |
| --- | --- | --- |
| Menigar | 1000 · 904 · 972 | 2592 |
| El Mercado Invisible | 1288 · 904 · 840 | 1552 |
| Círculo Gold | 1448 · 1064 · 948 | 2644 |
| LáminasPro | 1452 · 904 · 896 | 3228 |
| AutoglassBox | 1464 · 876 · 832 | 2384 |

Con 4G lento, tres de las cinco pasan de los 2,5 s que recomienda Google. Por eso el texto dice siempre con qué red se midió.
