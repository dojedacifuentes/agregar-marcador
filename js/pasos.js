// Coordenadas en píxeles de cada imagen: [x0, y0, x1, y1].
// tipo "clic" = dónde hacer clic; "no" = lo que no se usa.
window.IMAGENES = {
  "a-menu":        { src: "img/a-menu.webp",        w: 1920, h: 1080 },
  "b-editar":      { src: "img/b-editar.webp",      w: 1920, h: 1080 },
  "1-actividades": { src: "img/1-actividades.webp", w: 1536, h: 695 },
  "3-entregas":    { src: "img/3-entregas-barra.webp", w: 1536, h: 731 },
  "4-menu":        { src: "img/4-menu-calificar.webp", w: 1536, h: 695 },
  "5-estudiante":  { src: "img/5-estudiante.webp",  w: 1536, h: 695 },
  "6-archivo":     { src: "img/6-archivo.webp",     w: 1536, h: 695 },
  "7-rubrica":     { src: "img/7-rubrica.webp",     w: 1536, h: 695 },
  "8-retro":       { src: "img/8-retro.webp",       w: 1536, h: 695 },
  "9-guardar":     { src: "img/9-guardar.webp",     w: 1536, h: 695 },
  "x-undefined":   { src: "img/x-undefined-barra.webp", w: 1536, h: 731 }
};

window.RECORRIDOS = {
  marcador: {
    nombre: "Crear el marcador",
    pasos: [
      {
        n: "A", img: "a-menu", clic: [1285, 110, 1372, 140], derecho: true,
        etiqueta: "Clic derecho aquí",
        titulo: "Clic derecho en un espacio vacío de la barra de marcadores",
        texto: "La barra de marcadores es la franja que está bajo la barra de direcciones. Si no la ves, pulsa <kbd>Ctrl</kbd> + <kbd>Mayús</kbd> + <kbd>B</kbd>."
      },
      {
        n: "B", img: "a-menu", clic: [1392, 546, 1776, 574],
        etiqueta: "Añadir página…",
        titulo: "En el menú, elige «Añadir página…»",
        texto: "Se abre la ventana «Editar marcador»."
      },
      {
        n: "C", img: "b-editar", clic: [781, 180, 1216, 224],
        etiqueta: "calificar moodle",
        titulo: "En «Nombre», escribe: calificar moodle",
        texto: "Borra «Nueva pestaña» y escribe el nombre. Es el texto que verás en la barra."
      },
      {
        n: "D", img: "b-editar", clic: [781, 235, 1216, 279],
        etiqueta: "Pega el código aquí",
        titulo: "En «URL», borra lo que hay y pega el código",
        texto: "Copia el código con el botón de abajo y pégalo con <kbd>Ctrl</kbd> + <kbd>V</kbd>. Revisa que empiece con <code>javascript:</code>; si Chrome lo borró al pegar, escríbelo a mano al inicio.",
        copiar: true
      },
      {
        n: "E", img: "b-editar", clic: [731, 293, 902, 318],
        etiqueta: "Debe quedar marcada",
        titulo: "Deja seleccionada la carpeta «Barra de marcadores»",
        texto: "Así el marcador queda siempre a la vista."
      },
      {
        n: "F", img: "b-editar", clic: [1001, 712, 1102, 758],
        etiqueta: "Guardar",
        titulo: "Pulsa «Guardar»",
        texto: "Listo. Esto se hace una sola vez en cada computador."
      },
      {
        n: "✓", img: "3-entregas", clic: [905, 4, 1021, 30],
        etiqueta: "Tu marcador",
        titulo: "El marcador queda en la barra",
        texto: "Lo usarás cada vez que abras la lista de entregas de una tarea. Sigue con «Calificar una entrega»."
      }
    ]
  },

  calificar: {
    nombre: "Calificar una entrega",
    pasos: [
      {
        n: "1", img: "1-actividades", clic: [639, 70, 769, 130],
        etiqueta: "Actividades",
        titulo: "En el curso, abre «Actividades» y despliega «Tareas»",
        texto: "«Actividades» está en la franja de color de arriba. La sección «Tareas» muestra todas las tareas del curso y cuántas entregas tiene cada una."
      },
      {
        n: "2", img: "1-actividades", clic: [1233, 459, 1335, 511],
        etiqueta: "Calificar",
        titulo: "Pulsa «Calificar» en la tarea que vas a revisar",
        texto: "El número rojo indica cuántas entregas esperan nota. Se abre la lista «Entregas»."
      },
      {
        n: "3", img: "3-entregas", clic: [905, 4, 1021, 30],
        no: [[1262, 501, 1351, 538]],
        etiqueta: "Pulsa el marcador",
        titulo: "Ya en la lista «Entregas», pulsa el marcador «calificar moodle»",
        texto: "Aparece un aviso como «20 botones Calificar abren ahora el formulario clásico». Pulsa <b>Aceptar</b>. El botón rojo «Calificar» de arriba <b>no</b> se usa: abre la pantalla que se queda cargando."
      },
      {
        n: "4", img: "4-menu", clic: [1446, 245, 1478, 277],
        no: [[1325, 341, 1357, 373], [1325, 438, 1357, 470], [1325, 536, 1357, 568]],
        etiqueta: "Estos tres puntos",
        titulo: "En la fila del estudiante, abre los segundos tres puntos",
        texto: "Son los de la columna «Calificación», a la derecha del guion «-». Los tres puntos junto a «Enviado para calificar» sirven para editar o bloquear la entrega: no los uses."
      },
      {
        n: "4", img: "4-menu", clic: [1322, 288, 1476, 322],
        etiqueta: "Calificar",
        titulo: "En el menú, elige «Calificar»",
        texto: "Se abre el formulario clásico de calificación, con la entrega y la rúbrica."
      },
      {
        n: "5", img: "5-estudiante", clic: [429, 245, 985, 283],
        etiqueta: "¿Es el estudiante correcto?",
        titulo: "Revisa el nombre del estudiante",
        texto: "Arriba del formulario aparecen su nombre y su correo. Confirma que es la persona que elegiste."
      },
      {
        n: "6", img: "6-archivo", clic: [727, 337, 1227, 360],
        etiqueta: "Abre el archivo",
        titulo: "Abre el archivo que envió",
        texto: "Está en «Archivos enviados». Haz clic en el nombre del archivo para verlo o descargarlo."
      },
      {
        n: "7", img: "7-rubrica", clic: [986, 302, 1259, 616],
        etiqueta: "Un nivel por criterio",
        titulo: "Marca la rúbrica",
        texto: "En cada criterio, haz clic en el nivel que corresponde y baja hasta el último. El recuadro blanco de la derecha sirve para un comentario por criterio, si quieres."
      },
      {
        n: "8", img: "8-retro", clic: [673, 163, 1376, 533],
        etiqueta: "Retroalimentación",
        titulo: "Escribe la retroalimentación",
        texto: "En «Comentarios de retroalimentación». El estudiante la verá junto con su nota."
      },
      {
        n: "9", img: "9-guardar", clic: [672, 407, 836, 445],
        etiqueta: "Guardar cambios",
        titulo: "Pulsa «Guardar cambios»",
        texto: "Está al final del formulario. Deja «Notificar a los estudiantes» en «Sí». Para salir sin guardar, pulsa «Cancelar»."
      },
      {
        n: "→", img: "3-entregas", clic: [357, 106, 464, 166],
        etiqueta: "Entregas",
        titulo: "Siguiente estudiante: vuelve a «Entregas» y pulsa otra vez el marcador",
        texto: "Cada vez que se carga la lista hay que pulsar el marcador de nuevo. Luego repite desde el paso 4. Los botones «Anterior» y «Siguiente» del formulario llevan a otra actividad, no a otro estudiante."
      }
    ]
  },

  problema: {
    nombre: "Si sale «undefined»",
    pasos: [
      {
        n: "!", img: "x-undefined", clic: [905, 4, 1021, 30],
        no: [[562, 683, 725, 719], [730, 683, 979, 719], [985, 683, 1078, 719]],
        etiqueta: "Pulsa el marcador",
        titulo: "Si ves la pantalla gris con «undefined», pulsa el marcador",
        texto: "Pasa cuando se abre «Calificar» sin haber pulsado antes el marcador. El marcador te lleva al formulario clásico del mismo estudiante. No uses los botones de abajo de esta pantalla."
      }
    ]
  }
};
