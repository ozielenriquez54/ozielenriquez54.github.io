# Búsqueda de productos compartidos — piloto

Base publicada indicada por el usuario y confirmada en la copia local: `a37731f22bdee4673f916f6b18006541cdb8dac9`.
Implementación local; sin aplicación remota, commit, push ni despliegue.

## Recorrido

El mismo campo de búsqueda de Diario y Catálogo de Mis alimentos consulta nombres y marcas de etiquetas compartidas. Los alimentos propios mantienen su filtro local. Buscar no crea copias, no selecciona inventario ni registra consumo.

Cada resultado conserva nombre original, marca, fuente, cantidad/unidad de referencia y macros. «Usar esta etiqueta» completa el formulario existente; el guardado sigue siendo explícito. Una copia propia con igual código, marca, referencia y macros ofrece «Usar mi alimento guardado». Variantes distintas permanecen separadas.

La búsqueda ignora mayúsculas y acentos, admite palabras combinadas de nombre y marca, y utiliza equivalencias explícitas:

- maple syrup / miel de maple / jarabe de maple / jarabe de arce / sirope de arce;
- peanut butter / crema de cacahuate / crema de cacahuete / mantequilla de maní.

No traduce automáticamente cualquier nombre comercial ni cambia valores nutricionales. Los demás nombres y marcas se buscan según los textos guardados. Las equivalencias sirven también al filtro local de copias propias.

## Activación pendiente

Preparar un paquete nuevo sobre la base indicada. Requiere activar por separado `complex-label-product-search.sql`, que agrega una función de lectura autenticada sobre la tabla ya existente. No altera datos, RLS existente ni funciones de guardado. Activación autorizada únicamente en el piloto. El comando publicar-busqueda-etiquetas.ps1 solicitará la contraseña privada, comprobará la instalación y después preparará commit y push; Render permanece manual.

Destino exclusivo `twogramms-preprod-test`; Auto-Deploy Off; conservar `node server/isolated-pilot.cjs --nutrition-pilot`. No utilizar el paquete anterior de etiquetas para publicar este cambio.

La función valida el ámbito propio, recibe consultas parametrizadas y devuelve como máximo 21 filas: 20 visibles y señal para afinar la búsqueda. No consulta proveedores externos. Solo el rol de servidor tiene permiso de ejecución; no hay acceso directo a la tabla desde clientes.

El componente espera brevemente al escribir y reemplaza solo su sección de resultados. Conserva el campo de búsqueda y descarta consultas antiguas, errores de sesión y respuestas de otro ámbito. Los errores permiten reintentar manteniendo disponible el listado local.

## Evidencia

Ocho casos específicos aprobados: tres de integración con PGlite y cinco de interfaz/servicio, incluyendo ES/EN, nombre/marca/equivalencias, metadatos intactos, copias privadas, límite de resultados, búsqueda sin escrituras, guardado explícito, errores/reintentos, respuesta tardía, cambio de usuario, marca distinta y ruta/archivo servido por HTTP local.

Se extrajo el fixture de etiquetas existente a `tests/helpers/shared-label-fixture.cjs` para reutilizarlo. Los tests previos no se repitieron. Primer intento falló por una ruta relativa incorrecta del helper; corregida antes de ejecutar los casos nuevos. La vista sintética local también carga la consulta y el componente nuevos; no se publicará como parte del producto.

Reversión de aplicación a la base indicada: conservar tabla, función de lectura, copias e históricos; no requiere borrar registros. Pendiente prueba real en dos cuentas después de activar y publicar.
