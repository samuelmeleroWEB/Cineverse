# Auditoría final del rediseño de Cineverse

## Validación del frontend

Chrome 158, con el ancho de la ventana emulado a 320, 375, 768, 1024, 1440 y 1920 px. La compilación de producción se recorrió con 3G simulada (450 ms de latencia, 50 000 B/s de bajada y 22 500 B/s de subida). Se midió CLS con el mayor grupo de desplazamientos sin interacción reciente.

| Vista o estado | CLS máximo observado |
| --- | ---: |
| Inicio | 0,0015 |
| Cartelera | 0 |
| Ficha | 0,0051 |
| Plano público de butacas | 0 |
| Carrito vacío | 0,0002 |
| Menús y Promociones | 0 |
| Perfil como visitante y error de Reservas por falta de sesión | 0 |
| Redirección de Administración como visitante | 0,0012 |
| Componentes administrativos aislados con respuestas de error controladas | 0,0085 |

- Sin desbordamiento horizontal de página en los seis anchos. El plano y las tablas mantienen su desplazamiento horizontal dentro del componente.
- Se comprobó la selección de butacas por teclado, el arrastre táctil del plano y del carrusel, la selección de fechas y la llegada a la agenda, la búsqueda en Cartelera, el foco de modales y la vuelta al control de apertura con Escape. Se probó añadir y quitar una entrada del carrito local.
- Con movimiento reducido los skeletons públicos observados a 320 px permanecieron estáticos. Las vistas administrativas se montaron como componentes aislados para revisar geometría, formularios, skeletons y foco de tablas. Las capturas administrativas anteriores con datos simulados amplían la evidencia sobre el contenido de esas vistas.
- Se comprobaron los errores de Inicio, Cartelera, Ficha y Butacas con la red del catálogo bloqueada y el estado vacío de Reservas con una respuesta controlada. Una sesión pública real mostró una butaca ocupada deshabilitada.
- Contrastes medidos de la paleta. Texto principal sobre fondo, 16,88:1. Texto secundario sobre superficie, 6,92:1. Texto oscuro sobre dorado, 10,05:1. Borde de control sobre superficie, 3,35:1. Estas combinaciones alcanzan los umbrales AA aplicables. La revisión no constituye una certificación WCAG de todos los estados.
- Los ocho WebP servidos para Menús y Promociones pesan entre 24 y 99 kB. Los PNG originales de `public/` pesan hasta 6,14 MB y siguen disponibles como archivos heredados. Las páginas auditadas usan los WebP. Las imágenes secundarias usan carga diferida. Se eliminaron las peticiones de fuentes externas sin uso. La compilación de producción no repitió peticiones API por vista en el recorrido medido.
- TypeScript y Vite completaron la compilación. `git diff --check` pasó. ESLint registra 37 errores que ya estaban presentes al comenzar la auditoría (38 al inicio). El 401 de Reservas con una sesión de visitante reproduce el estado de error esperado.

## Incidencias pendientes

| Incidencia | Evidencia y alcance |
| --- | --- |
| Fondo de Avatar | La API devuelve un fondo alojado en localhost. La portada usa el cartel válido como alternativa y la ficha conserva su cartel y la superficie de fondo. Sustituir la URL de origen requiere actualizar el dato del catálogo. |
| Selector de fechas de Cartelera | La Cartelera del historial de Git solo tenía búsqueda y catálogo. El selector del rediseño lleva a Inicio, enfoca la agenda y conserva el día elegido. Confirmado por tecla y clic. |
| Carteles en Reservas | El tipo de respuesta de Reservas no incluye carteles. Añadirlos requiere ampliar el contrato de datos o acordar otra fuente. |
| Contraseña | El control de Mis datos está deshabilitado y la pantalla indica su indisponibilidad. Cambiar la contraseña requiere una funcionalidad de cuenta. |
| Club y boletín | «Unirme al Club Cineverse» carece de controlador. «Suscribirme» en Promociones solo cancela el envío y el botón del pie carece de controlador. Los enlaces sociales y de secciones del pie apuntan a `#`. Faltan los destinos o integraciones correspondientes. |
| Usuarios | «Editar» y «Bloquear» eran botones sin manejador, formulario ni enlace asociado en la versión anterior a este rediseño. La tabla actual es de consulta. |
| Plano administrativo | El plano interactivo está en el flujo público de compra. El panel administrativo carece de una vista equivalente. |
| Verificación con sesión autorizada | Quedan pendientes el perfil y las reservas con cuenta real, la caducidad completa de la sesión, Administración con datos reales y el flujo de compra efectiva. También queda pendiente una sesión real completamente agotada. |

## Capturas para el portfolio

La carpeta contiene pares a 375 y 1440 px de Inicio, Cartelera, ficha, butacas, carrito, Menús y Promociones. El formulario de alta de película se capturó vacío en un montaje aislado del componente. Las capturas nuevas no contienen datos personales.
