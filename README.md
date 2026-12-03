# Calificar en Moodle con el marcador

Guía web, paso a paso, para el equipo docente. Mientras el botón «Calificar» de las tareas de
formacion.empoderatech.com se queda cargando con «undefined», un marcador de Chrome llamado
**calificar moodle** abre el formulario clásico de calificación, con la entrega y la rúbrica.

La página tiene:

- un botón para arrastrar el marcador a la barra, y la opción de copiar o descargar el código exacto;
- tres recorridos con capturas reales que se acercan al lugar donde hay que hacer clic: crear el
  marcador, calificar una entrega y qué hacer si sale «undefined»;
- las tablas de botones que no se usan y de problemas frecuentes.

## Archivos

| Archivo | Qué es |
|---|---|
| `index.html` | La página |
| `css/estilos.css` | Diseño y animaciones de las señales |
| `js/pasos.js` | Los pasos: imagen, zona de clic, zonas que no se usan y textos |
| `js/guia.js` | Visor: zoom, cursor, etiquetas, copiar código |
| `js/codigo.js` | El código del marcador (igual a `marcador-calificar-moodle.txt`) |
| `img/` | Capturas con nombres, correos y archivos de estudiantes difuminados |

Las zonas de `js/pasos.js` van en píxeles de cada captura: `[x0, y0, x1, y1]`.

## Publicar

Es un sitio estático sin compilación. En Vercel se importa el repositorio tal cual
(Framework: Other, sin comando de build). Para verlo en local:

```
python -m http.server 5178
```

## Cuándo retirarlo

Cuando el servidor de Moodle quede reparado y «Calificar» vuelva a funcionar, se avisa al equipo
para borrar el marcador.
