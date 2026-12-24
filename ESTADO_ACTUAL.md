# Estado actual — Twogramms (piloto)

## Paquete del acceso a cantidad en Diario
- [C] Paquete de seis rutas verificado en copia aislada: parche aplicado a índice temporal con árbol idéntico, manifiesto con hashes y comprobación local del publicador aprobados. Diff revisado: solo etiqueta configurable, desplazamiento/foco, prueba nueva y continuidad. Sin commit, push ni despliegue durante la preparación.
- [U] Solicitado paquete exclusivo del piloto para la corrección de Elegir cantidad.
- [C] Base confirmada en copia de publicación: caeb3174de0874b32676a3584bfbe4036ceeba91; es también la referencia de reversión. Se reutiliza la prueba específica ES/EN aprobada, sin repetirla. Alcance: dos módulos de interfaz, su prueba y tres documentos de continuidad; no requiere SQL ni contraseña de base de datos.
- [H] Pendientes ejecución del publicador, SHA nuevo, despliegue manual y validación física en iPhone. Destino exclusivo twogramms-preprod-test, Auto-Deploy Off y arranque nutricional existente.



## Acción visible para elegir cantidad en Diario
- [U] Autorizada corrección del botón de alimento propio encontrado entre productos compartidos.
- [C] En Diario, la acción ahora dice Elegir cantidad / Choose amount. Selecciona el alimento mediante la función existente, desplaza el formulario a la vista y enfoca cantidad; si no se pesa, enfoca Agregar. No registra consumo automáticamente. Mis alimentos conserva su acción previa mediante etiqueta configurable del componente compartido.
- [C] Prueba nueva y acotada ES/EN aprobada: texto, detalle visible, desplazamiento, foco, búsqueda conservada, cero escrituras al seleccionar y un registro explícito de cantidad 20 al enviar. No se repitieron casos anteriores.
- [C] Primer intento del fixture falló al enviar por ausencia de generador de identificador en la simulación; se inyectó uno sintético. El segundo detectó que la simulación no persistía idioma; se agregó almacenamiento local simulado y se comprobaron ambos idiomas efectivamente. No son fallos del servicio remoto.
- [H] Pendientes paquete/publicación de esta corrección y prueba física en iPhone. Sin SQL, commit, push ni despliegue; registros históricos intactos.



## Validación por nombre y selección visible pendiente
- [U] Usuario informó Live del paquete caeb3174de0874b32676a3584bfbe4036ceeba91 y búsqueda exitosa desde otra cuenta por miel de maple y maple. El nombre original guardado permanece visible.
- [U] Reporta que Usar mi alimento guardado parece no hacer nada; debe desplazarse hasta cantidad y Agregar.
- [C] Lectura acotada: el botón llama select(food), muestra el detalle y precarga la cantidad de referencia, pero no desplaza ni enfoca el formulario. No registra consumo; Agregar ejecuta esa operación. El formulario está después de los resultados compartidos.
- [H] Propuesta pendiente: acción clara para elegir cantidad y llevar al formulario existente; conservar confirmación explícita de consumo. Sin cambios funcionales ni pruebas nuevas en esta revisión.



## Paquete de búsqueda de etiquetas y activación autorizada
- [C] Paquete aislado de 20 rutas sobre a37731f22bdee4673f916f6b18006541cdb8dac9, también referencia de reversión. Parche aplicado a índice temporal con árbol idéntico; manifiesto con hashes, validación local del publicador y sintaxis PowerShell aprobados. Excluye vista sintética local y diagnósticos ajenos. Solo twogramms-preprod-test, Auto-Deploy Off y arranque nutricional existente. Comando en publicar-busqueda-etiquetas.ps1; imprime SHA_PARA_RENDER después de confirmar push.
- [U] Autorizada la nueva consulta únicamente en la base del piloto. Solicitados paquete, comando PowerShell y SHA exacto posterior para Render; sustituye el pendiente de autorización anterior.
- [C] Activador acotado a la función de búsqueda, con conexión al proyecto piloto por TLS verificado, contraseña privada por stdin y comprobación de identidad, definición y permisos antes de confirmar. Reanuda solo si coincide exactamente; no reemplaza funciones alteradas ni cambia productos.
- [C] Tres pruebas nuevas del activador aprobadas: instalación y reanudación con productos intactos, rechazo de otro proyecto y rechazo de función alterada. Se reutilizan los ocho casos funcionales anteriores sin repetirlos.
- [C] Intentos de preparación: Python del sistema no disponible, sustituido por Node. El primer fixture generado perdió un delimitador SQL por sustitución de texto; corregido el fixture, las tres pruebas aprobaron.
- [H] Activación remota pendiente de contraseña privada al ejecutar el comando. Commit, push, SHA nuevo y despliegue aún pendientes; no se modificó la base remota en esta sesión.



## Búsqueda de etiquetas por nombre y marca — implementación local
- [U] Solicitada búsqueda por nombre/marca en Diario y Mis alimentos, ES/EN, incluyendo maple syrup y miel de maple sin código. Usuario informó Live del paquete de etiquetas y recuperación entre cuentas por código.
- [C] Copia de publicación local confirma base a37731f22bdee4673f916f6b18006541cdb8dac9. Integrada ruta autenticada de búsqueda con consultas parametrizadas a la tabla de etiquetas, límite de 20 resultados más indicador de resultados adicionales. Normaliza mayúsculas/acentos y usa equivalencias explícitas de maple y crema de cacahuate; no traduce arbitrariamente nombres comerciales ni modifica nutrición.
- [C] Un componente compartido conecta el campo existente de ambos módulos con resultados de nombre/marca. Elegir completa el formulario existente; guardar sigue siendo explícito. Recupera copia propia solo cuando coinciden código, marca, porción y macros. Se conservan fuente, atribución y variantes; buscar no crea alimentos ni consumos. Resultados tardíos o de otro usuario/ámbito se descartan, con reintento y actualización limitada a su sección.
- [C] Ocho casos nuevos aprobados: tres de integración PGlite (idiomas/nombre/marca/privacidad/sin escrituras; HTTP/ámbito/consultas inválidas; límites/variantes/copia propia) y cinco de UI/modelos/HTTP local (formularios ES/EN; respuestas tardías/reintento/copia propia; cambio de usuario; archivo y ruta servidos; búsqueda corta/marca distinta). Sintaxis comprobada. No se repitieron pruebas anteriores.
- [C] Fixture existente extraído a tests/helpers/shared-label-fixture.cjs; primer intento falló MODULE_NOT_FOUND por un nivel de más en la ruta relativa del helper. Corregido y casos nuevos aprobados. Lectura de un test HTTP que no existía se sustituyó por revisión directa de la composición. Sin fallos funcionales pendientes detectados en estos casos.
- [C] Preparada complex-label-product-search.sql: función nueva de solo lectura con autorización de ámbito y permisos limitados; no altera tabla, datos, RLS ni funciones previas. Notas en LABEL_PRODUCT_SEARCH.md. Actualizada también la composición sintética local, excluible de publicación. Sin cambios en algoritmos, prescripciones o menú semanal.
- [H] Pendientes autorización concreta para activar la función nueva en base del piloto, paquete nuevo sobre a37731f22bdee4673f916f6b18006541cdb8dac9, publicación y prueba física con dos cuentas. No se aplicó SQL remoto, commit, push ni despliegue; producción, 3929 y base recuperada intactos.


## Paquete de etiquetas compartidas y activación autorizada
- [U] Autorizada la ampliación únicamente de la base del piloto; solicitado paquete y comando PowerShell, seguido del SHA exacto para Render. Esta autorización sustituye el pendiente de autorización de la entrada anterior.
- [C] No hay conector administrativo ni credencial de base disponible en el entorno. Se reutiliza el ingreso privado por PowerShell: publicar-etiquetas.ps1 verifica paquete, solicita contraseña sin mostrarla, aplica el SQL con conexión fijada al piloto y detiene la publicación ante cualquier error. No se solicita contraseña por chat ni se almacena.
- [C] Instalador nuevo verifica identidad del destino, hash exacto de SQL, tabla, funciones y permisos dentro de una transacción; admite instalación existente idéntica sin modificar datos. Tres pruebas específicas nuevas aprobadas en PGlite desechable: instalación/reanudación, rechazo de otro proyecto y rechazo de función alterada. Sin repetir las seis pruebas funcionales aprobadas.
- [C] Paquete etiquetas-release preparado y verificado: 18 rutas, manifiesto con hashes, parche que reproduce el árbol en índice separado, ejecutor local y sintaxis PowerShell aprobados. Base/reversión 7fae6532bd59666ca04b5f21f09d3dea80f4d367; excluye fixture visual, diagnósticos y archivos ajenos. El ejecutor de publicación exige confirmación de base para este SQL, conserva destino twogramms-preprod-test, Auto-Deploy Off y arranque nutricional. Solo al ejecutarlo con --publicar hace commit/push normal y muestra SHA_PARA_RENDER.
- [C] Revisado diff del paquete contra la base. Se corrigió el escape de normalización CRLF en el generador del ejecutor antes de su verificación final; no hubo intento remoto fallido. Sin pruebas funcionales repetidas ni commit/push.
- [H] Ampliación remota aún no aplicada desde esta sesión: falta ingreso privado de contraseña y resultado del comando en la consola del usuario. SHA nuevo pendiente de commit/push, no confundir con reversión. Sin despliegue ni cambios en producción, 3929 o base recuperada.


## Productos con etiqueta reutilizables por código — implementación local
- [U] Autorizada implementación exclusiva del piloto: reutilizar productos con etiqueta entre clientes por código, sin aprobación del coach, conservando marca, fuente y porción. El usuario confirmó guardado desde iPhone tras informar Live de 7fae6532bd59666ca04b5f21f09d3dea80f4d367.
- [C] Copia de publicación local confirma ese SHA. Alta explícita shareLabel conserva marca y procedencia LABEL; registra metadatos del producto en una tabla privada nueva, dentro de la misma transacción que el alimento personal. Consulta autenticada prioriza copia propia, luego etiquetas compartidas y finalmente proveedor externo. No comparte identificadores de clientes/gimnasios, inventarios ni consumos.
- [C] Definiciones iguales se deduplican; etiquetas distintas del mismo código se eligen como variantes. Cada cliente conserva su copia; porciones, marca, fuente y atribución se presentan en ES/EN. Reutilización desmarcable en formularios existentes. Sin aprobación del coach ni auto-registro de consumo; no cambia aprobación de prescripciones ni recetas.
- [C] Cuatro casos de integración aprobados en PGlite desechable (cinco tests contando el contenedor): reutilización entre gimnasios/relectura, variantes/Diario histórico intacto, aislamiento y HTTP sin consulta externa para productos compartidos. Dos casos nuevos de interfaz aprobados: variantes con porción exacta y formularios de inventario/Diario ES/EN, con guardado explícito y opción privada. Sintaxis de los diez módulos afectados aprobada. No se repitieron suites anteriores.
- [C] Intentos: Python no disponible en Windows; se aplicaron cambios con herramientas de edición. Lectura de un test inexistente corregida con búsqueda de rutas. Ensayo nuevo de interfaz falló porque seleccionaba la casilla de cierre del día en lugar de la del empaque; se añadió diagnóstico y luego se corrigió el selector del ensayo. La repetición del caso corregido pasó, sin cambio funcional motivado por ese fallo.
- [C] Borrador complex-label-products.sql y notas LABEL_PRODUCTS.md preparados; crea tabla y funciones nuevas con permisos limitados, sin alterar RLS existente ni exportar alimentos anteriores. No aplicado remotamente. Reversión de código prevista a 7fae6532bd59666ca04b5f21f09d3dea80f4d367 conservando datos.
- [H] Pendientes autorización concreta de ampliación de base del piloto, paquete aislado, publicación y prueba física con dos cuentas. No desplegar código antes de activar las funciones nuevas. Productos personales anteriores siguen privados; integración de esos alimentos en recetas fuera de alcance. Sin commit, push, despliegue ni cambios en producción, 3929 o base recuperada.


## Paquete de corrección del traslado de código de barras
- [U] Solicitado paquete exclusivo del piloto, comando PowerShell y SHA exacto para Render después de publicar.
- [C] Base/reversión local confirmada a143d68ebc6a1d1109515eeb185c974edf8adc4f. Paquete barras-fix-release aislado con siete rutas: lector, pausa en inventario/composición, dos regresiones en test existente y tres entradas de continuidad. Diff contra base revisado; parche reproduce el árbol en índice separado. Se reutilizan las pruebas aprobadas sin repetirlas.
- [C] Ejecutor hace commit/push solo al ejecutarlo con --publicar; no despliega. Tras confirmar el remoto imprime SHA_PARA_RENDER y guarda resultado-publicacion.json para recuperar el SHA sin pedirlo de nuevo. Mantener Auto-Deploy Off, arranque nutricional y destino exclusivo twogramms-preprod-test. Sin commit, push ni despliegue durante preparación.
- [H] SHA nuevo pendiente del commit; no confundirlo con la base de reversión. Pendiente prueba física en iPhone después de publicación. Reversión conserva alimentos e históricos.


## Corrección local del traslado de producto escaneado
- [U] Captura del Diario en iPhone: producto y macros reconocidos; confirmación marcada, unidad aún sin elegir en esa captura. Tras indicarle elegir unidad y usar datos, el usuario informa que no se llenan los campos.
- [C] Reproducción local: visibilitychange a oculto y cancelación durante revalidación incrementaban epoch; la vista previa seguía visible pero su botón retornaba silenciosamente por ticket vencido. Nueva prueba ES/EN falló antes del cambio (0 traslados en lugar de 1) y pasó después. No se comprobó el evento exacto del dispositivo remoto.
- [C] pilot-barcode.js separa pausa de cancelación: pausa apaga cámara y descarta consultas pendientes, conserva resultados ya recibidos; aplicar exige ámbito actual y nodo conectado. Cancelar borra la vista previa y anula acciones; ámbito inválido muestra aviso. Inventario y composición usan pausa durante revalidación; cambiar ámbito/cerrar conserva cancelación.
- [C] Dos pruebas específicas nuevas aprobadas: traslado tras pausa ES/EN, rechazo por ámbito cambiado/cancelación/respuesta tardía. Repetida solo la prueba de cámara afectada por el cambio, aprobada. Sin escrituras remotas, modificaciones de macros, historial o publicación.
- [H] Pendiente paquete y comprobación real del botón después de publicar; no atribuir todavía todo el incidente remoto al mecanismo reproducido.


## 2026-12-20 - Paquete aislado de código de barras
- [U] Solicitado paquete y comando PowerShell para publicar exclusivamente al piloto y probar después desde celular.
- [C] barras-release-20261220 contiene manifiesto de 19 rutas con hashes, parche, base completa aislada y ejecutor reutilizado. Base/reversión 94c663a3fd966878bb74ac847fcb1aed2dd5a47b. Aplicación a índice alternativo reproduce el árbol; ejecutor local y sintaxis del test empaquetado verificados. Sin repetir las ocho pruebas aprobadas.
- [C] Diff contra la base limitado al lector, sus conexiones y pruebas. El fixture local no existe en la base publicada: sus fuentes exactas de servidor/HTML/bootstrap se incorporan dentro del test como fixture aislado, sin publicar los archivos de la evaluación visual ni cargar ese fixture en Docker. Continuidad publicada incluye solo las entradas del lector y su paquete.
- [C] Ejecutor --publicar verifica origen y rama pilot/isolated-activation, hace commit/push normal en copia independiente y admite reanudar. No despliega. Conservar Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot, solo twogramms-preprod-test. No se realizaron commit, push ni escrituras remotas en este empaquetado.
- [H] Confirmar reversión disponible en Render antes de desplegar el SHA resultante. Pendiente escaneo físico y contraste con empaque. Revertir código no borra alimentos personales ni consumos guardados.


## 2026-12-20 - Código de barras reutilizado de Nutrika
- [U] Solicitada implementación antes de incorporar clientes; usuario recuerda que existía en Nutrika. [C] Localizado en nutrika/index.html: html5-qrcode 2.3.8, búsqueda Open Food Facts y formulario manual. Se adapta el lector existente, sin modificar ese monolito ni duplicar Diario.
- [C] Implementación local en Mis alimentos y alta personal de Diario: cámara o código escrito, vista previa, confirmación explícita de base 100 g/100 ml y revisión de etiqueta; faltantes vacíos, origen visible, guardado explícito y consumo separado. Código persistido en barcodes del alimento personal mediante JSON existente, sin migraciones. Reconsulta recupera solo alimentos accesibles al usuario/gimnasio.
- [C] Consulta externa en servidor tras autorizar ámbito; solo transmite código, sin identidad, token, imágenes o Diario. Caché pública acotada, límite 12 consultas/minuto por proceso y timeout. Lector original y licencia servidos localmente. Preview sintético bloquea consulta externa por defecto. No se modifican reglas nutricionales, RLS ni registros históricos.
- [C] Ocho pruebas específicas aprobadas: fuente/faltantes/precisión/límites, autenticación/ámbito, persistencia y porción de 50 g tras recarga, confirmación ES/EN, cancelación/respuesta tardía, permiso de cámara tardío, referencias métricas y formulario real de inventario con guardado explícito. Único fallo inicial: aserción exacta de 418.4/4.184 frente a 100; ajustada tolerancia del ensayo, sin redondear datos internos.
- [C] Descarga inicial del lector falló por DNS del sandbox; descarga autorizada posterior correcta. Consulta de prueba OFF v3.6 devolvió producto sin nutriments; v2 original devolvió producto y nutriments. Se conserva v2 soportada para este adaptador; pruebas con respuestas sintéticas y dos consultas públicas al staging, sin datos de clientes. Búsquedas iniciales con comodines PowerShell inválidos se corrigieron con rutas concretas.
- [H] Pendientes escaneo físico en Android/iPhone, contraste de producto real contra etiqueta y paquete aislado sobre última versión publicada. No se declara cámara real validada ni se ha hecho commit, push o despliegue. La API v2 tiene evolución pendiente del proveedor; las respuestas incompletas permiten captura manual y nunca se completan con ceros.


## 2026-12-19 - Aviso de periodo e historial del coach
- [C] Paquete evaluaciones-release-20261219 verificado con cinco rutas y reversión a la base. Cuatro blobs faltantes de la copia anterior recuperados únicamente en la verificación aislada, con coincidencia exacta de hash Git; el ejecutor utiliza esa copia completa. Sin commit, push ni despliegue.
- [U] Redondeo uniforme y coincidencia de alimentos/cantidades cliente-coach confirmados tras publicación informada de 0753e8409584d726a688ee9b80dc2cf4dee8d223. La evaluación propuesta termina en fecha futura; se solicita explicar el bloqueo y mantener acceso al historial.
- [C] Botón con motivo previo visible ES/EN para periodo futuro o anterior al primer cierre permitido; no envía preview inválido. Historial se lee independientemente, conserva apertura durante errores de preview y muestra estado vacío explícito. Se conserva fecha elegida al reintentar, sin modificar inicio confirmado ni registros.
- [C] Cuatro pruebas nuevas aprobadas: futuro/historial ES-EN sin escrituras, error y reintento de periodo disponible, historial vacío/respuesta tardía, GET de historial sin periodTo. Sin suites generales ni cambios de backend/SQL/permisos.
- [H] Paquete y validación remota pendientes, solo twogramms-preprod-test. Base/reversión 0753e8409584d726a688ee9b80dc2cf4dee8d223.

## 2026-12-19 - Redondeo uniforme Diario y Progreso
- [C] Paquete redondeo-release-20261219 aislado y verificado: cinco rutas, hashes, parche, árbol reproducido en índice separado y ejecutor corto. Base/reversión 4c623299824743a41f8d963c481178854d79f7e9. Sin commit, push ni despliegue; índice original intacto.
- [C] Diario deja de aplicar toFixed antes del formato visible de macros; usa la precisión original, como Progreso. Subtotales visuales suman snapshots sin redondear cada incorporación. Energía visible entera; macros con máximo un decimal. No cambia registros, datos del catálogo ni reglas nutricionales.
- [C] Una nueva prueba específica aprobada ES/EN: mismo 46.2 para 46.15, coincidencia de los tres macros, filas/subtotales, kcal enteras, ausencia de escrituras y conservación exacta de datos. Comprueba acumulación 0.04 + 0.04 antes del redondeo visible.
- [H] Publicación y comprobación remota pendientes. Base y reversión previstas: 4c623299824743a41f8d963c481178854d79f7e9; solo twogramms-preprod-test.

## 2026-12-19 - Paquete de fecha de Progreso
- [C] Paquete aislado progreso-fecha-release-20261219 sobre 235128945bbe234d3198139945c32b403cdb98ae: siete rutas, manifiesto con hashes, parche, ejecutor y reversión a la misma base. Aplicación y árbol comprobados en repositorio independiente e índice alternativo; índice original intacto. Se reutilizan cinco pruebas aprobadas, sin repetirlas.
- [C] El fixture de composición reutilizado no está publicado en la base: se incorpora su código exacto dentro del test del paquete, excluyendo los ensayos ajenos del archivo original. Sin cambios funcionales adicionales ni dependencias locales de pruebas omitidas.
- [H] Commit, push, despliegue y verificación visual pendientes. Solo twogramms-preprod-test, Auto-Deploy Off y arranque nutricional existente. Confirmar reversión disponible en Render antes del despliegue.


## 2026-12-19 - Fecha consultable en Progreso
- [U] La captura muestra el resumen del día actual vacío y el día anterior con 188 kcal en Historial; se solicita seleccionar fecha en Progreso.
- [C] Selector local con día anterior/siguiente y Volver a hoy. Consulta 30 días terminando en la fecha elegida, mantiene vínculos históricos de prescripción y no escribe registros. Las acciones de Diario y seguimiento reciben esa fecha. Fecha conservada durante refresco e idioma, reiniciada al cambiar ámbito o limpiar sesión.
- [C] Cinco pruebas específicas nuevas aprobadas en ejecuciones acotadas. Sin commit, push ni despliegue. [H] Pendientes paquete y validación visual publicada; el piloto todavía no tiene este selector.

## 2026-12-18 - Macros por alimento registrado
- [U] Publicado el ajuste de desayunos, aparecen los dos yogures y la selección persiste. Registro directo de alimento y alta personal con 50 g comprobados por el usuario en cuenta de prueba. [C] Diario muestra proteína, carbohidratos y grasa por entrada junto a la cantidad registrada, también al abrir edición. Corrección local pendiente de publicación.


## 2026-12-18 - Desayunos utilizables
- [U] El menú nuevo y la selección sobreviven a la recarga. Captura con objetivos 1971 kcal/P135/C225/G59 y un desayuno seleccionable. [C] Con inventario sintético parcial se reprodujo 1/3; el ajuste existente del día completo valida ambos yogures. Conectado antes de descartar alternativas. Se ocultan tarjetas pendientes y se conservan sugerencias con acción de agregar faltantes. Corrección local, pendiente publicación.

## 2026-12-18 - Menú por prescripción y revisión del coach
- [U] Al cambiar la prescripción el menú quedaba sin acción para renovarlo. [C] La lectura distingue cambio de prescripción de cambio de ingredientes. Generar nuevo menú requiere acción, semana y revisión. Solo READY se guarda en una nueva versión. El Diario permite registrar sin menú. El cliente ve macros del coach, fase y próxima evaluación en ES/EN. [H] Falta validar en preproducción el inventario y los macros exactos. Sin escritura remota.

## 2026-12-16 - Panel del coach y seguimiento del piloto
- [U] El usuario informa que tras actualizar opciones y recargar se mantuvo la selección de tortillas con atún. Captura de 1535 kcal, P 139.9, C 144.8, G 47.8 para 1592 kcal, P 130, C 160, G 48.
- [C] Se distingue INITIAL vinculado al objetivo vigente de un cálculo anterior, una propuesta pendiente y una aprobada. Aviso ES/EN sobre activación inicial y ajustes del coach. Sin cambios de cálculo. Cuatro pruebas de estados aprobadas.
- [C] El listado del coach usa nombres opcionales solo para pares gimnasio/cliente ya autorizados. Conserva numeración si faltan. Pasaron una prueba de servicio y una simulación local de consulta privada con roles, asignación y alcance nutricional activos. Sin cambios remotos.
- [H] Pendiente habilitar la consulta privada en el piloto con autorización y comprobar el panel publicado. La existencia de nombres en cuentas anteriores no está verificada.

## 2026-12-16 — Ampliar opciones de una semana guardada
- [U] Con nueve alimentos se observó un total de 1554 kcal para un objetivo de 1592. Consultar tras ampliar el inventario no ofreció nuevas recetas. [C] Consultar conserva la semana. Acción explícita Actualizar opciones para una semana READY compatible: completa hasta tres alternativas distintas por comida con validación diaria, sin cambiar la selección ni las cantidades actuales. Conserva los bloqueos por cambios de objetivos, alimentos retirados y conflictos de revisión. Sin escritura en Diario.
- [C] Primer ensayo local: seis fallos por datos de prueba compartidos que la interfaz enriquecía con etiquetas. Aislada la copia del selector, 7/7 pruebas de apertura y actualización aprobadas. Al pasar de 9 a 13 alimentos, 1/1/1/2 pasó a 1/2/2/2. Selección de pollo y atún y recarga con almacenamiento simulado. [H] Pendiente validación remota.

## 2026-12-15 — Marcador vacío en invitaciones
- [U] Tras informar despliegue de 2199b93 se mostró nuevamente enlace inválido. [C] Supabase Auth internal/tokens/service.go AsRedirectURL añade sb vacío. El caso sintético falló antes y pasó después. 16/16 pruebas de formatos locales. Se permite solo un marcador vacío en el flujo implícito, sin enviarlo a Auth. Se conserva la verificación de identidad. Base disponible en la copia de publicación, no en el repositorio raíz. [H] Pendiente validar el flujo real, sin inspeccionar enlaces privados.

## 2026-12-15 — Compatibilidad de invitación y recuperación
- [U] Invitación recibida, último acceso visible en Auth y error al abrir en el piloto. [C] Se admite también el formato de 12 caracteres alfanuméricos. Se conserva la verificación de identidad con Auth. 14/14 pruebas locales de formatos aprobadas, incluidas tres nuevas. [H] Falta validar con una invitación nueva. No se conoce el formato del enlace original.

## 2026-12-15 — Unidades del piloto
- [U] Base publicada 8e8a89f. En inglés Mi plan mostraba libras y el seguimiento seguía en kg. [C] Paquete local de unidades ES/EN para cliente y coach. Ocho casos específicos aprobados localmente. [H] Pendiente validar el despliegue y la reversión en el piloto aislado.

## 2026-12-15 — Correcciones conjuntas del piloto
- [U] Base publicada 43d719a. [C] Corrección conjunta local de estabilidad, Progreso, presentación bilingüe y alta de clientes. Ocho casos específicos aprobados. [H] Pendiente validar en preproducción con sesiones reales del piloto y confirmar la disponibilidad de reversión.

## 2026-12-15 — Apertura de Mi menú
- [U] La selección persistía, pero había que consultar manualmente. [C] La apertura recupera la semana y ofrece generar si falta. Paquete local apertura-release-20261215 sobre d906c56. [H] Pendiente validación remota.

## 2026-12-15 — Retiro confirmado en Mis alimentos
- [U] En 8e2dc97 se resolvió el refresco, pero tras confirmar retiros los alimentos permanecían. [C] Corregida localmente la interrupción del retiro por revalidación. [H] Sin traza del intento remoto, no se confirma que fuera su causa exacta. Sin publicación.

## 2026-12-15 — Mis alimentos durante la revalidación
- [U] Se reportaron saltos al seleccionar alimentos. [C] Corrección local sin publicar: revalidación sin vaciar la lista, selección de visibles y retiro múltiple confirmado. Seis casos de inventario y uno de revalidación pasaron en simulación. Pendiente comprobar desplazamiento en navegador real.

## 2026-12-10 - Paquete aislado de Mi menu y compatibilidad de retorno
- [C] Preparado menu-release-20261210/menu.patch sobre 79565deb6480287784d6a88fd8babd58ddd05a77: exactamente siete rutas, sin modificar el indice original. Seleccionados fixture/ayudantes y dos casos de variedad limitada; continuidad limitada a Mi menu. Cambios ajenos conservados en el workspace.
- [C] Compatibilidad por lectura de 79565de: handler carga snapshot READY/SELECTION_UNRESOLVED sin regenerar; chooseWeekly acepta menos de tres opciones, conserva ajuste y tolerancia; store acepta ambos estados y metadatos adicionales. No se ejecuto rollback. Volver al codigo anterior deja seleccionables snapshots limitados ya persistidos, pero exige tres en generaciones nuevas y pierde avisos/recetas pendientes: NO restablece por completo el comportamiento anterior.
- [C] Pruebas aprobadas reutilizadas. Comprobacion del paquete: aplicacion sobre base temporal, siete rutas, contenido exacto y dependencias locales de pruebas. Sin pruebas funcionales nuevas ni acceso remoto. Referencia de reversion condicionada a aceptar convivencia de snapshots y confirmar recuperabilidad remota por separado; no borrar datos.
- [C] Verificacion inicial detecto conversion automatica LF/CRLF del entorno, sin diferencia de codigo; paquete verificado despues con core.autocrlf=false en copia temporal.
- [C] Intento de empaquetado con Python no disponible no ejecuto cambios; usado Node existente. Lanzador preparar.cjs no ejecutado aqui: crea worktree separado y aplica parche exacto, sin commit/push/despliegue.
- [U] Publicacion futura solo twogramms-preprod-test, Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot.

## 2026-12-10 — Revisión del diff y manifiesto propuesto de Mi menú
- [C] Revisado exclusivamente diff funcional contra HEAD 79565deb6480287784d6a88fd8babd58ddd05a77 y archivos locales de pruebas relacionados; no ejecutadas pruebas ni auditorías. Dos archivos funcionales completos: nutrika/domain/weekly-menu.cjs y nutrika/pilot-menu.js. Incluyen variedad limitada, recetas completas pendientes y separación de sugerencias con faltantes. Sin cambios de arranque, handler, almacenamiento, SQL o RLS.
- [C] Evidencia reutilizada: dos casos específicos aprobados de variedad limitada, selección, persistencia simulada, retirada de salmón y UI ES/EN; pruebas anteriores de solo pollo, inventario suficiente y transición de ingredientes incompletos a completos. No se atribuye ejecución nueva ni validación remota. Referencia local de reversión: SHA completo anterior; revertir código no borra snapshots ya persistidos ni restaura datos.
- [U] Destino exclusivo twogramms-preprod-test, Auto-Deploy Off y arranque nutricional existente node server/isolated-pilot.cjs --nutrition-pilot. [H] Antes de publicar habrá que confirmar versión remota y disponibilidad de rollback a esa base; no comprobados aquí. No commit, push, despliegue ni acceso remoto. Solo actualización documental local.

## 2026-12-10 — Menú válido con variedad limitada (autorizado localmente)
- [U] Autorizado sustituir el bloqueo por menos de tres alternativas: mínimo una opción en cada una de las cuatro comidas y combinación diaria dentro de ±10 % en kcal y cada macro. Tres alternativas siguen siendo objetivo de búsqueda. Esta decisión sustituye exclusivamente el requisito anterior de tres alternativas como condición de validez.
- [C] weekly-menu.cjs conserva la búsqueda acotada de tres; al terminar habilita READY con cobertura completa y total válido. Prioriza candidatos diarios válidos antes del número de alternativas. chooseWeekly exige cobertura y selección perteneciente a las opciones; conserva ajuste de cantidades y SELECTION_UNRESOLVED si no alcanza tolerancia. pilot-menu.js muestra variedad limitada y contadores disponibles, con explicación de bloqueo actualizada. Conservadas recetas pendientes, ingredientes ausentes y VEGETABLE_ZERO.
- [C] Reutilizado menu-partial-2135.test.cjs: dos casos específicos aprobados (recorrido 2/2/3/3 y UI ES/EN). Resultado READY con 2090.82 kcal, P168.0555/C219.5765/G59.4664 frente a 2135/P176/C225/G59. Cambio de alternativa, persistencia con revisión y recarga sin nueva escritura aprobados usando handler y adaptador reales con transacción en memoria; no base de datos. Una alternativa por comida sigue válida; comida ausente bloquea; objetivos incompatibles mantienen SELECTION_UNRESOLVED.
- [C] Retirar salmón del inventario bloquea snapshot guardado con WEEK_INPUT_CHANGED, sin reemplazarlo. Semana siguiente READY 2/2/2/3 sin salmón. Handler y almacenamiento existentes aceptan READY sin requisito de tres: no fue necesario modificarlos. UI distingue opciones seleccionables de estados bloqueados.
- [H] Pendiente validación remota después de autorización independiente de publicación; pruebas locales no acreditan piloto remoto. Siguiente paso: revisar el cambio local y autorizar por separado su publicación si se acepta. La búsqueda sigue acotada y no garantiza hallar toda solución posible.

## 2026-12-09 — Receta completa oculta por validación semanal: corrección local
- [U] Piloto: tras añadir pollo/arroz blanco/brócoli/aceite y conservar arroz integral, Comida sigue 0/3, pollo desaparece y aparecen sugerencias de tilapia/sirloin; sugerencias repetidas en Cena y dos tarjetas. No se inspeccionó el inventario ni snapshot remoto.
- [C] Nueva evidencia amplía el diagnóstico previo (solo pollo e inventario completo): existe un estado intermedio no representado. generateDailyMenu retira pollo de missing al completar ingredientes, pero weekly-menu filtra options con daily.meals.every(selected) y tolerancia del total diario; mientras faltan desayuno/colación, las opciones de Comida/Cena desaparecen. No es aprobación nutricional fallida de la receta aislada, sino cobertura diaria incompleta y pérdida de información visible.
- [C] Consultar/generar usa cache no-store; handler lee inventario/perfil actuales antes y después. Menús INCOMPLETE no se guardan; solo READY/SELECTION_UNRESOLVED se persisten. Snapshot válido existente se conserva, no se regenera automáticamente por añadir alimentos; incompatibilidad de objetivo/ingredientes devuelve WEEK_INPUT_CHANGED. Sin evidencia de snapshot remoto concreto. La prueba de transición confirma lecturas frescas y cero persistencia del incompleto.
- [C] Corrección mínima en weekly-menu.cjs y pilot-menu.js: metadatos pendingRecipes para recetas con ingredientes completos filtradas como opciones semanales, sin cantidades nuevas ni aprobación. UI ES/EN separa opciones seleccionables, recetas pendientes sin botones de selección/consumo y sugerencias con faltantes. Explica cobertura diaria incompleta o validación semanal pendiente. Tolerancias, fitter, selección, handler/almacenamiento, RLS y Diario intactos; metadata necesaria para recuperar información que la UI no recibía.
- [C] Se mantienen tres recetas distintas dentro de cada comida cuando cobertura y ajuste permiten. Las dos tarjetas faltantes siguen siendo sugerencias limitadas por slice(0,2), no opciones. Catálogo marca las mismas recetas para LUNCH y DINNER; no se encontró decisión que obligue a exclusividad entre tiempos. No se inventa tercera receta, sustitución de arroz ni variedad adicional.
- [C] Ampliada prueba existente menu-inventory-availability.test.cjs con un caso de transición usando handler/generador/UI reales, servicios/store simulados y solicitudes sin sockets: solo pollo -> cinco alimentos -> inventario completo -> recarga persistida. Verifica lectura doble de inventario, pollo pendiente visible en ES/EN con opciones 0/3, cero botones de aprobación/consumo en pendientes, cero escrituras incompletas, READY 3/3 al completar inventario y recarga sin nueva versión.
- [C] Primera ejecución del caso falló por expectativa del fixture: sugerencias locales son muslo y tilapia, no tilapia y sirloin reportadas. Corregida expectativa al catálogo local; no se alteró el motor para imitar el dato remoto. Resultado final del único caso nuevo: 1/1 aprobado. Sin ejecutar los dos casos anteriores, las 81 combinaciones, auditorías o pruebas remotas. git diff --check acotado correcto.
- [H] Discrepancia exacta de sugerencias y macros/IDs/versiones remotos pendientes; la reproducción acredita el mecanismo local, no los datos reales del piloto. Corrección no desplegada. Pendiente revisar/publicar solo con autorización; sin commit, push, despliegue, modificaciones a producción, 3929/base recuperada ni datos/permisos.

## 2026-12-09 — Mi menú: disponibilidad y sugerencias con solo pollo
- [U] Usuario reporta 0/3 disponibles y dos tarjetas bloqueadas por comida con solo pechuga de pollo. Requisito: tres opciones cuando inventario permita, faltantes explícitos, sin disponibilidad ficticia ni altas automáticas.
- [C] Causa localizada: daily-menu.cjs construye options solo con recetas cuyos ingredientes están seleccionados y vigentes; missing es una lista distinta, ordenada por número de faltantes y limitada con slice(0,2). weekly-menu conserva missing y limita a tres recetas distintas compatibles por comida. La UI cuenta únicamente options; las tarjetas is-missing comparten cuadrícula visual pero no tienen selector de receta ni registro de consumo, muestran ingredientes faltantes y botón explícito Agregar faltantes.
- [C] No se comprobó incumplimiento: dos sugerencias bloqueadas no equivalen a dos opciones disponibles ni reducen la capacidad de ofrecer tres con cobertura suficiente. No se cambia el límite de sugerencias, UI, dominio, backend, reglas nutricionales o RLS.
- [C] Añadido tests/menu-inventory-availability.test.cjs: 2/2 casos nuevos aprobados, generador real y UI con DOM simulado en ES/EN. Solo pollo: INCOMPLETE, cuatro comidas 0/3, dos sugerencias exactas por faltantes, ninguna selección/consumo y cero altas automáticas. Inventario suficiente y objetivo sintético: READY, 3/3 por comida con recetas distintas, cantidades dentro de tolerancia diaria existente, cero tarjetas faltantes visibles y cero escrituras automáticas. Entradas conservadas en ambos casos.
- [C] Ejecutado únicamente node --test pilot-backend/tests/menu-inventory-availability.test.cjs; sin repetir las 81 combinaciones, suites anteriores, auditorías ni conexiones remotas. Sin fallos. Solo archivo de prueba y continuidad nuevos en esta tarea; cambios previos preservados. Sin commit, push, despliegue ni acceso a producción, 3929/base recuperada.
- [H] El resultado suficiente corresponde al fixture y objetivo documentados, no garantiza cobertura para cualquier prescripción. Observación del piloto aportada por usuario, no inspección remota nueva. Siguiente paso funcional: ampliar inventario voluntariamente según faltantes mostrados para poder generar recetas; no hay corrección pendiente de publicar por esta incidencia.


## 2026-12-08 — Publicación Mi plan autorizada; ejecución externa pendiente
- [U] Autorizados commit exclusivo de nueve archivos, push normal y despliegue manual solo en twogramms-preprod-test, rama pilot/isolated-activation; Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot.
- [C] Comprobados rama, HEAD 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2, objeto commit local e índice vacío. Recuperación en Render para ese SHA no comprobada; confirmación antigua de 6b8687f no la sustituye.
- [C] Esta sesión mantiene .git solo lectura, red restringida y aprobación never; navegador rechazado previamente. No se repitieron accesos rechazados. No se creó commit ni se ejecutaron push o despliegue.
- [C] Preparado ejecutor PowerShell dentro de MI_PLAN_FIX_20261208.md; sintaxis comprobada sin ejecutarlo. Exige confirmación manual de Rollback/configuración Render, valida nueve rutas exactas, rama/base e índice; verifica commit y push normal. Detiene ante discrepancias, sin reset ni force.
- [C] Intento de actualizar documentación mediante Python falló porque no está disponible; actualización realizada mediante PowerShell. Sin repetir pruebas aprobadas, migraciones o escrituras de perfiles; sin cambios a SQL, permisos, producción, 3929 o base recuperada.
- [H] Pendientes ejecución externa, SHA resultante, despliegue manual exacto y comprobación Live/módulos sin guardar perfiles. Lectura autenticada y aceptación cliente/coach siguen pendientes; no declarar piloto listo.

## 2026-12-08 — Publicación de corrección Mi plan preparada; lectura remota pendiente
- [U] Formulario vacío y Consultar estado ausente. Solicita lectura autenticada si hay acceso y preparar publicación, sin commit/push/despliegue ni repetir pruebas.
- [C] Sin conector Supabase disponible. Variables PGPASSWORD, PILOT_PG_PASSWORD, DATABASE_URL, PILOT_DATABASE_URL y RENDER_API_KEY ausentes (solo presencia comprobada); navegador y red mantienen impedimentos registrados, no reintentados. No se realizó lectura autenticada ni escritura remota; formulario vacío no prueba ausencia en la base.
- [C] HEAD 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2, rama pilot/isolated-activation e índice vacío. Preparados deployment/MI_PLAN_FIX_20261208.md y mi-plan-fix-20261208.files.txt bajo pilot-backend, con nueve rutas exactas: tres JS funcionales, prueba específica consolidada, tres documentos de continuidad, propuesta y lista.
- [C] Cinco bloques aprobados y helpers sintéticos copiados sin cambios a tests/mi-plan-session-save.test.cjs para no incluir los demás ensayos de los dos archivos originales sin seguimiento. node --check del nuevo archivo aprobado; cero pruebas reejecutadas, ningún cambio funcional adicional. Excluidos respaldos, secretos, SQL, previews y archivos ajenos.
- [C] Referencia de reversión local de esta corrección: 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2 con node server/isolated-pilot.cjs --nutrition-pilot; conserva datos/migraciones y recupera también defectos anteriores. Disponibilidad de ese SHA en Render aún no comprobada.
- [H] Pendiente lectura autenticada del perfil (solo existencia/revisión) antes de reintentar guardado, autorización de publicación y aceptación real posterior. Preparación terminada sin bloquearse por ese acceso; no commit, push, despliegue ni cambios a producción/3929/base recuperada.

## 2026-12-08 — Mi plan: borrador y guardado corregidos localmente
- [U] Piloto desplegado pierde formulario al volver de otra ventana y mostró No se confirmó el guardado. Solicita diagnóstico exclusivo, sin nuevas escrituras antes de consultar persistencia, ni commit/push/despliegue.
- [C] HEAD local 61f5405; sin modificaciones versionadas al iniciar. No se verificó SHA desplegado ni logs remotos. Código: SIGNED_IN/USER_UPDATED limpia composición incluso para el mismo actor; wrapper async convierte newId en Promise y serializa operationId como objeto vacío. Backend rechaza INVALID_OPERATION antes de autenticar/abrir transacción. Además la invalidación puede descartar respuestas pendientes.
- [C] Corrección acotada en pilot-auth-ui.js, pilot-client-journey.js y pilot-profile-ui.js: conservar identidad y borrador durante suspensión/revalidación; limpiar en logout/cambio de actor/cliente; ignorar fallos de lecturas obsoletas; newId síncrono; conservar formulario ante resultado incierto y bloquear otro envío hasta consulta explícita de estado. No cambia reglas, SQL, permisos o servicios backend.
- [C] Cinco pruebas específicas aprobadas (4 nuevas y 1 ampliada), sin suites generales ni escrituras reales. Regresión comprueba rechazo del operationId inválido antes de transacción, identidad, foco, borrador, resultado incierto y puente Auth. git diff --check acotado correcto.
- [H] Pendiente respuesta a consulta manual de solo lectura Consultar estado para confirmar si el perfil remoto anterior existe; no se presume que no quedó guardado a partir del mensaje genérico. No se reintentó guardado remoto. No declarar desplegada esta corrección.

## 2026-12-07 — Commit local bloqueado por escritura del índice Git
- [C] Verificadas 51 rutas únicas presentes, rama y base correctas, índice vacío y git diff --check acotado sin errores. git add --pathspec-from-file=pilot-backend/deployment/nutrition-release-20261207.files.txt falló: Unable to create .git/index.lock: Permission denied.
- [C] Comprobación posterior confirma índice vacío y HEAD sin cambios en 6b8687f600d20ed9117d123feec90008a97058b5. Ningún commit creado; no se ejecutaron push, red, despliegue, migraciones ni pruebas aprobadas. No se cambiaron permisos ni se eludió la restricción.
- [H] Requisito para completar: ejecutar preparación/commit exactos desde PowerShell normal con escritura autorizada en .git; después push normal de pilot/isolated-activation. Autorizaciones vigentes; pendiente recibir SHA/resultado y conservar verificación de los 51 archivos.

## 2026-12-07 — Recuperación disponible y commit local autorizado
- [U] Captura actual de Render confirma Rollback disponible para el despliegue 6b8687f de twogramms-preprod-test; no ejecutado. Se autoriza continuar únicamente con commit local de las 51 rutas, sin red ni despliegue; push posterior desde PowerShell del usuario.
- [C] Rama pilot/isolated-activation y HEAD 6b8687f600d20ed9117d123feec90008a97058b5 verificados; índice inicialmente vacío. Se conserva lista cerrada nutrition-release-20261207.files.txt y se actualizará únicamente su contenido autorizado, incluidos estos tres documentos.
- [C] No repetidas migraciones, pruebas aprobadas ni accesos de red/navegador. Recuperación disponible según usuario no equivale a reversión operativa ensayada.
- [H] Pendiente resultado del commit local y verificación de sus rutas exactas. Despliegue y aceptación autenticada permanecen pendientes.

## 2026-12-07 — Rama remota confirmada por usuario; recuperación Render pendiente
- [U] PowerShell normal confirmó refs/heads/pilot/isolated-activation en 6b8687f600d20ed9117d123feec90008a97058b5. Autorización de publicación vigente.
- [C] Configuración de esta sesión declara red restringida y approval_policy=never; no permite solicitar ejecución con permisos ampliados. No se reintentó Git ni navegador rechazado ni se eludieron restricciones.
- [H] El contraste con PowerShell normal es compatible con una restricción propia de esta sesión como causa del fallo anterior; el error clasificado NETWORK_OR_ACCESS no establece por sí solo su causa técnica exacta.
- [C] Se conserva precondición de recuperación antes de publicar. Siguiente acción manual: revisar en Render el despliegue 6b8687f del servicio twogramms-preprod-test y confirmar disponibilidad de recuperación/rollback sin ejecutarlo. No commit/push/despliegue, migraciones o pruebas repetidas; solo continuidad.

## 2026-12-07 — Publicación autorizada; precondiciones bloqueadas por acceso
- [U] Autorizados commit exclusivo de las 51 rutas de nutrition-release-20261207.files.txt en pilot/isolated-activation, push normal y despliegue manual solo en twogramms-preprod-test, Auto-Deploy Off, comando node server/isolated-pilot.cjs --nutrition-pilot. Comprobar antes recuperabilidad de 6b8687f. No repetir migraciones ni declarar listo sin recorrido autenticado cliente/coach.
- [C] Rama y HEAD conservan pilot/isolated-activation y 6b8687f600d20ed9117d123feec90008a97058b5. Lista: 51 rutas únicas presentes, sin rutas de respaldo/SQL/CA en la selección; índice vacío; git diff --check acotado correcto. No se ejecutaron pruebas locales.
- [C] origin apunta al repositorio GitHub esperado; git ls-remote origin refs/heads/pilot/isolated-activation falló, clasificado NETWORK_OR_ACCESS. No confirmada rama remota ni autenticación; no reintento, cambio de red/permisos ni bypass.
- [C] Sin conector Render disponible. Inventario de interfaz devolvió navegador sin host disponible (The browser access host is unavailable) y ventana Chrome titulada con el servicio aislado. Lectura de esa ventana mediante cua.getApp rechazada: Computer Use was not approved to use Google Chrome. No se leyó el panel, no se navegó ni se cambió configuración.
- [C] Detención antes de commit/push/despliegue porque no se pudo verificar recuperabilidad de 6b8687f ni estado de la rama remota. No nueva versión activa ni módulos remotos verificados. Únicas escrituras: estos tres documentos; archivos candidatos intactos e índice vacío.
- [H] Requisitos para reanudar: conectividad de esta sesión al remoto GitHub y acceso autorizado al navegador con el panel Render del servicio aislado (host de navegador operativo o autorización de Chrome). No se requieren contraseñas por chat. Recuperabilidad, Auto-Deploy Off y comando actuales pendientes de lectura efectiva; autorizaciones concedidas se conservan.
- [C] Producción, servidor 3929, base recuperada, datos y migraciones intactos. Sin secretos mostrados/guardados ni ampliación del alcance.

## 2026-12-07 — Migraciones aplicadas; publicación del candidato propuesta
- [U] JSON remoto recibido: APPLIED_4_MIGRATIONS, stage=complete, preflight=PASSED, records=PRESERVED, permissions=PASSED, migration=004-weekly-menu-storage.sql, tablesCompared=18. No repetir aplicación. Evidencia aportada por el usuario, no nueva verificación remota del agente.
- [C] Rama local pilot/isolated-activation, HEAD 6b8687f600d20ed9117d123feec90008a97058b5 e índice vacío. Revisados cambios de composición, interfaz, catálogo, empaquetado y pruebas relacionadas sin ejecutarlas.
- [C] Preparadas deployment/NUTRITION_RELEASE_20261207.md y nutrition-release-20261207.files.txt bajo pilot-backend: lista cerrada de 51 rutas (38 aplicación/catálogo, 5 pruebas, 8 empaquetado/configuración/procedencia/documentación). Excluidos respaldos, secretos, previews/herramientas locales, SQL y ejecutores de migración; archivos excluidos conservados. Dockerfile intacto.
- [C] Propuesta separa commit exacto, push normal de la rama y despliegue manual solo de twogramms-preprod-test; ninguno ejecutado. Nuevo comando node server/isolated-pilot.cjs --nutrition-pilot. Regreso propuesto al SHA anterior con node server/isolated-pilot.cjs, conservando migraciones y datos; disponibilidad de versión recuperable por verificar antes de desplegar.
- [C] Se reutiliza evidencia aprobada de imagen, composición, opciones CLI, adaptador y ensayos 15/15 y 5/5; sin repetir pruebas ni migraciones. Estado actual de Git remoto y Render no consultado. Producción, 3929 y base recuperada intactos.
- [H] Pendientes autorización concreta de commit/push/despliegue, comprobaciones actuales previas a esas escrituras y aceptación remota posterior. No declarar el piloto listo para clientes por el resultado de migraciones.

## 2026-12-07 — Coincidencia remota de columnas y reanudación autorizada
- [U] Recibido JSON COLUMNS_MATCH, stage=complete, readOnly=true, tablesCompared=17, differences=[] de la ejecución manual. Usuario autoriza retomar las cuatro migraciones mediante el ejecutor corregido y solicita únicamente el bloque PowerShell privado.
- [C] Lectura focalizada confirma COLUMN_METADATA_SQL con alias explícito, uso en preflight, transacción exterior única, locks, conservación de registros, verificación de objetos/permisos antes del commit y rollback ante errores previos al commit. Sin modificaciones al ejecutor ni SQL.
- [C] No ejecutadas pruebas locales, consultas remotas ni migraciones en esta entrega; solo continuidad y bloque privado. Sin secretos mostrados/guardados, Render, producción, 3929/base recuperada, commit/push o despliegue.
- [H] Pendiente JSON del aplicador para acreditar aplicación. La coincidencia de columnas no sustituye los demás controles del preflight ni la verificación precommit; todos se conservan.

## 2026-12-07 — Comprobación manual exclusiva de columnas en lectura
- [U] Solicita un bloque PowerShell con contraseña privada para comparar columnas remotas, sin migraciones, permisos, datos, esquema ni repetición de pruebas locales aprobadas.
- [C] Preparado check-remote-columns-readonly.cjs: reutiliza TARGET, COLUMN_METADATA_SQL corregida y lectura offline del respaldo aprobado. Importar el módulo no ejecuta su entrada de migración; no invoca loadPackage, preflight ni execute.
- [C] Conexión TLS con CA existente y contraseña solo en memoria/stdin. Configura default_transaction_read_only al conectar y transacción REPEATABLE READ READ ONLY, verifica identidad y modo de lectura; consulta exclusivamente catálogos para comparar las columnas de las 17 tablas originales. Termina con ROLLBACK; sin DDL/DML ni registros de aplicación.
- [C] Salida única JSON: COLUMNS_MATCH, COLUMNS_MISMATCH con metadatos esperados/observados, o BLOCKED_OR_FAILED con motivo sanitizado. No escribe reportes ni secretos. No necesita Docker: pg_restore nativo únicamente lee el archivo existente, sin exportación ni restauración.
- [C] node --check del nuevo archivo aprobado; no ejecutadas suites previas ni comprobación remota. Sin intentos fallidos nuevos. Aplicador y cuatro SQL sin cambios en esta preparación.
- [H] Pendiente ejecución privada del bloque y recepción del JSON. La aplicación de migraciones sigue detenida.

## 2026-12-07 — Discrepancia de columnas: alias del ejecutor corregido
- [U] Ejecución manual devolvió BLOCKED_OR_FAILED en dependencies, DEPENDENCY_COLUMNS_CHANGED y rollback CONFIRMED; registros/permisos no comprobados. Usuario pide diagnóstico exclusivo y prohíbe volver a aplicar migraciones todavía.
- [C] Primera tabla de la comparación: pilot_private.complex_macro_scope. Respaldo aprobado espera, en orden, gym_id, coach_user_id, client_id; todas uuid, notnull=true, generated=false. Reproducción aislada con esos metadatos devuelve nombres/tipos/generated iguales, pero la consulta anterior produce la clave ?column?=true en lugar de notnull.
- [C] Causa comprobada: attnotnull notnull se interpreta como operador postfix NOTNULL, no como alias. Corregido exclusivamente a attnotnull AS "notnull" en consulta compartida con la regresión; comparación estricta intacta, sin modificar SQL candidatos, esquema ni permisos.
- [C] Prueba específica column-metadata.test.cjs: 1/1; reproduce el defecto, comprueba coincidencia corregida y rechazo de una columna anulable. Sin suites anteriores ni migraciones ejecutadas.
- [C] Lectura de contenedor aprobado bloqueada por permisos Docker; no reintentada ni sorteada. Usado esquema del archivo aprobado y PostgreSQL PGlite aislado en memoria, sin registros reales ni secretos. No se obtuvo catálogo remoto nuevo.
- [H] Siguiente paso: comprobar columnas remotas únicamente en lectura con consulta corregida antes de considerar reanudación de aplicación. No volver a ejecutar el aplicador todavía.

## 2026-12-07 — Ejecutor manual de cuatro migraciones preparado
- [U] Solicita continuar la aplicación autorizada mediante un bloque PowerShell con Read-Host -AsSecureString y contraseña solo en memoria/stdin; reutilizar conexión, CA y respaldo aprobados, sin exportación nueva.
- [C] Añadido apply-remote-migrations.cjs al paquete remote-integration-20261201. Destino Session Pooler fijo del proyecto autorizado; TLS con CA existente, validación de certificado/nombre y socket autenticado. Comprueba identidad SQL; el vínculo con el proyecto se basa en el usuario de conexión calificado por proyecto y endpoint TLS fijo, no en un setting opcional ausente.
- [C] Prepara verificación del manifiesto/hashes, informes y archivos de respaldo; inspección offline del esquema con pg_restore nativo, sin exportar/restaurar ni conectar bases locales. Dependencias contrastadas con el archivo aprobado: tablas/columnas/constraints, funciones, triggers, RLS, propietarios y enum.
- [C] Una transacción exterior, locks sobre tablas del piloto, timeout de locks 5 s y de sentencias 60 s; errores impiden continuar. Antes del commit compara digests de registros de las 17 tablas originales y auth.users, secuencias y metadatos/permisos originales, y comprueba diez tablas, doce funciones y siete triggers nuevos con ACL/RLS previstos. Sin grants suplementarios ni cambios en los cuatro SQL. Una respuesta de COMMIT perdida se informa como COMMIT_OUTCOME_UNKNOWN, nunca como reversión confirmada.
- [C] Siete pruebas nuevas del ejecutor aprobadas: parsing offline y control de transacción con dobles, parada, conservación, permisos, ocultación de errores y commit incierto. No certifican ejecución PostgreSQL remota. Sin repetición de suites funcionales aprobadas ni cambios en Render, producción, 3929/base recuperada, commit/push o despliegue.
- [H] Pendiente ejecución manual del bloque privado y recepción de su JSON agregado. No se ha conectado al remoto ni aplicado ninguna migración en esta sesión.

## 2026-12-06 — Aplicación autorizada; detenida por falta de acceso protegido
- [U] Autorizada exclusivamente la aplicación de las cuatro migraciones existentes de remote-integration-20261201 a fadbkbdbpuoekolfcbjm, en una transacción, con parada al primer error y comprobación previa al commit de conservación y permisos. Reutilizar respaldo aprobado; no modificar SQL ni ampliar permisos. Excluidos producción, 3929, base recuperada, Render, commit/push y despliegue.
- [C] Manifiesto apunta al proyecto autorizado y contiene exactamente cuatro archivos; sus cuatro SHA-256 coinciden. Archivos SQL y manifiesto intactos. Verificación solicitada para esta aplicación; sin repetir pruebas funcionales.
- [C] Respaldo aprobado presente: database.dump de 526811 bytes, roles.sql de 6210 bytes e informe de restauración. Informe de comparación existente PASSED_LOCAL_RESTORE_DATA_COMPARISON: 57 tablas, 334 filas y tres secuencias. No reexportado ni restaurado nuevamente; no accedidas bases locales.
- [C] Sin conector Supabase disponible en las herramientas de esta sesión. Comprobada únicamente presencia, sin revelar valores: variables PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/PGPASSFILE/PGSERVICE/PGSERVICEFILE/DATABASE_URL/PILOT_DATABASE_URL/PILOT_DB_PASSWORD ausentes, al igual que pgpass.conf y .pg_service.conf en ubicación estándar APPDATA/postgresql.
- [C] Detención antes de conectar: cero SQL remoto y cero migraciones aplicadas. Destino efectivo, dependencias actuales, conservación y permisos remotos no verificados. No se intentó autenticación sin credencial ni se repitieron pruebas TLS fallidas. Primera salida de comprobaciones PowerShell ocultó campos por formato tabular; se emitió JSON para obtener resultados legibles, sin discrepancias.
- [H] Requisito mínimo para reanudar: acceso PostgreSQL administrativo al proyecto autorizado mediante canal local protegido, con secreto solo en memoria/entrada privada, nunca por chat ni guardado. Después verificar destino y dependencias antes de cualquier escritura; la autorización de estas cuatro migraciones permanece vigente.


## 2026-12-06 — Versión Render identificada por capturas; aplicación pendiente
- [C] Capturas aportadas muestran twogramms-preprod-test Live, rama pilot/isolated-activation, commit corto 6b8687f y despliegue exitoso del 16 de noviembre. Opción Rollback visible; no ejecutada ni comprobada operativamente.
- [C] Settings muestra Docker Command node server/isolated-pilot.cjs y Auto-Deploy Off. La evidencia procede de las capturas, no de acceso autenticado del agente.
- [C] Respaldo lógico y restauración comparada aprobados; imagen candidata y cuatro migraciones con permisos originales aprobadas localmente. No cambios remotos.
- [H] Siguiente acción sujeta a autorización específica: aplicar únicamente 001–004 del manifiesto al proyecto de prueba, en una transacción y tras comprobar destino/dependencias actuales; detenerse ante discrepancias. No incluye despliegue, commit/push ni cambio de comando Render.

## 2026-12-06 — Candidato construido y flujo delegado al usuario
- [U] Usuario solicita minimizar tokens y recibir instrucciones breves para ejecutar en Codex y devolver resultados.
- [C] Imagen local twogramms-nutrition-candidate:20261206 construida; prueba de empaquetado aprobada con módulos disponibles, usuario no root, credenciales ficticias y contenedor sin red/puertos. No publicada ni desplegada.
- [C] Cuatro migraciones aplicadas bajo SET LOCAL ROLE postgres en copia completa con permisos originales, sin grants suplementarios; ROLLBACK completado y cero tablas candidatas restantes. Primer intento no llegó a SQL por BOM del manifiesto; corregida lectura en memoria, archivo intacto.
- [C] Panel Render del navegador integrado exige inicio de sesión. Versión desplegada/rollback concreto pendientes de verificar; no autorización de aplicación remota ni commit/push.
- [H] Próxima instrucción breve para Codex: consultar únicamente versión/commit y comando actuales de twogramms-preprod-test en Render, sin cambios ni lectura de secretos. No repetir comprobaciones locales.

## 2026-12-06 — Respaldo restaurado y datos comparados satisfactoriamente
- [C] Causa del fallo anterior: cluster local inicializado con restore_admin; GRANTED BY supabase_admin requiere identidad bootstrap original para esas concesiones. Documentación PostgreSQL 17 confirma regla específica del otorgante bootstrap.
- [C] Ejecutor corregido para initdb con supabase_admin y aserción oid=10/rolsuper. Solo omite en memoria CREATE ROLE supabase_admin ya satisfecho por initdb; conserva todos los ALTER/GRANT, atributos, propietarios, ACL, políticas y extensiones. Archivo original intacto.
- [C] Nuevo contenedor twogramms-backup-restore-b76a03f7 sin red/puertos: roles y archivo completo restaurados transaccionalmente, nueve tablas public, nueve políticas public y nueve tablas public con RLS. No pruebas de Auth remoto ni certificación remota.
- [C] Comparación de datos del archivo contra restauración aprobada: 57 tablas, 334 filas y tres secuencias iguales. Comparación en memoria, sin mostrar registros. Informe privado comparison-twogramms-backup-restore-b76a03f7.json junto al respaldo; PASSED_LOCAL_RESTORE_DATA_COMPARISON.
- [C] Cerrada recuperabilidad local del archivo lógico de base/roles. No cubre objetos de Storage ni configuración externa de Auth/servicio; no comparado con cambios posteriores del remoto. No se ejecutaron migraciones nuevas ni despliegue.
- [H] Siguiente paso: verificar versión desplegada y diferencias actuales acotadas del destino aislado antes de presentar autorización concreta de aplicación. Conservar respaldos/contenedores; no repetir exportación o suites aprobadas sin cambios nuevos.

## 2026-12-06 — Exportación recibida; restauración detenida en roles
- [U] Usuario comunica EXPORTED_AWAITING_RESTORE. [C] Informe local confirma exportación: database.dump 526811 bytes y roles.sql 6210 bytes; restoreVerified=false. Archivos privados fuera del repositorio.
- [C] Catálogo del archivo: PostgreSQL origen 17.11, pg_dump 17.6; 57 entradas TABLE DATA, nueve tablas public y nueve políticas. Roles: 16 CREATE ROLE, sin cláusulas PASSWORD. No se inspeccionaron ni publicaron registros.
- [C] Nuevo contenedor twogramms-backup-restore-3358f106 con imagen Supabase existente, network=none, sin puertos publicados y PostgreSQL solo por socket local. Initdb independiente, sin usar ni cambiar bases anteriores.
- [C] Restauración transaccional de roles falló: permission denied to grant privileges as role supabase_admin. No se inició restauración del archivo de base ni comparación de registros. No se quitaron políticas/extensiones ni se modificaron SQL exportados. Informe privado restore-twogramms-backup-restore-3358f106.json junto al respaldo.
- [H] Siguiente acción concreta: revisar únicamente la identidad otorgante de los GRANT del archivo de roles y la identidad de restauración; preparar corrección local fiel a esos permisos antes de reintentar. No repetir exportación ni declarar recuperabilidad aprobada.

## 2026-12-06 — TLS verificado; listo para reintento manual de respaldo
- [C] Docker disponible; contenedor de ensayo estaba exited. Iniciado únicamente twogramms-restore-test.
- [C] Prueba sin contraseña con CA específica y verify-full superó validación de certificado/nombre y terminó en no password supplied. TLS_CA_AND_HOSTNAME_VERIFIED_PASSWORD_REQUIRED. Sin lectura de datos ni autenticación completada.
- [H] Pendiente ejecutar bloque manual existente con contraseña privada para exportar respaldo; credencial, permisos de exportación y restaurabilidad todavía no comprobados.

## 2026-12-06 — CA recibida e incorporada; Docker no disponible
- [U] Usuario proporciona certificado descargado del panel de Supabase.
- [C] Archivo X509 reconocido como Supabase Root 2021 CA, CA=true, vigente hasta abril de 2031 y sin clave privada. Copia pública normalizada en supabase-project-ca.crt junto al ejecutor.
- [C] backup-remote-readonly.cjs exige CA explícita, valida certificado y copia solo archivo público a ruta temporal única del contenedor; conserva verify-full y solo lectura. Comprobaciones locales de comandos aprobadas.
- [C] Prueba TLS sin contraseña no llegó a conectarse: LOCAL_CA_COPY_FAILED. Consulta Docker confirmó ausencia del pipe del motor Linux, no rechazo de certificado. Sin autenticación, respaldo, restauración ni modificaciones remotas. Pendiente iniciar Docker Desktop y verificar TLS antes del reintento manual.

## 2026-12-04 — Respaldo bloqueado por confianza TLS
- [U] Ejecución manual devolvió BLOCKED_OR_FAILED / TLS_VERIFICATION_FAILED; no respaldo aprobado.
- [C] Diagnóstico sin contraseña con pg_dump reprodujo certificate verify failed usando PGSSLROOTCERT=system. La autenticación no se ha comprobado. Se mantiene verify-full.
- [C] Certificado requerido desde Database Settings / SSL Configuration del proyecto según documentación oficial. URL pública alternativa devolvió 404; no se incorporó certificado ni se amplió confianza.
- [H] Próximo paso: descargar certificado público desde el panel del proyecto y validar conexión con ese certificado antes de pedir reintento del respaldo.

## 2026-12-04 — Ejecutor de respaldo preparado; falta contraseña privada
- [U] Recibidos host de Session pooler, puerto 5432, base postgres y usuario limitado al proyecto de prueba esperado.
- [C] Preparados backup-remote-readonly.cjs y backup-remote-manual.ps1. Destino fijo, TLS verify-full, transacciones remotas de solo lectura, contraseña exclusivamente por stdin y roles sin contraseñas. Archivos de respaldo fuera del repositorio; parciales conservados y fallo explícito.
- [C] Sintaxis JS y comprobaciones acotadas de destino/TLS/solo lectura/exclusión de contraseñas/clasificación de errores aprobadas. No ejecutado pg_dump remoto: pendiente entrada privada de contraseña en PowerShell. Listar archivo no equivale a validar restauración.

## 2026-12-04 — Respaldo manual autorizado; conexión pendiente
- [U] Usuario informa que Backups no ofrece copias en su plan y no autoriza gasto. Autoriza avanzar con respaldo manual sin modificar la base remota.
- [C] pg_dump 17.6 disponible en twogramms-restore-test; comprobada solo versión. Variables estándar PG/PILOT y DATABASE_URL consultadas no están configuradas; pgpass.conf y .pg_service.conf en ubicación estándar de APPDATA ausentes. No se buscaron ni imprimieron secretos.
- [C] No se creó respaldo ni se realizó conexión PostgreSQL remota. Pendientes host/puerto/usuario del panel Connect del proyecto verificado y credencial introducida por canal privado local. No solicitar contraseñas en chat.

## 2026-12-04 — Verificación pública remota y acceso administrativo pendiente
- [U] Usuario solicita avanzar y delega la revisión técnica; no se interpreta como confirmación de condiciones de despliegue todavía no comprobadas.
- [C] GET de pilot-config.json del servicio aislado respondió HTTP 200; projectRef y publicOrigin coinciden con el destino esperado, diaryAvailable=true. profileAvailable/journeyAvailable ausentes. Es evidencia de configuración pública, no verificación de conexión de escritura, versión desplegada ni RLS.
- [C] Panel Supabase abierto en navegador integrado redirige a inicio de sesión; respaldo y administración no verificados. No escrituras remotas ni despliegue. Se requiere iniciar sesión para continuar lectura administrativa.

## 2026-12-04 — Paquete de activación definido para revisión
- [U] Solicitado terminar la preparación para continuar con la aplicación; sin autorización de aplicación remota.
- [C] ACTIVACION_PILOTO.md reúne cuatro SQL existentes sin modificarlos, destinos permitidos, requisitos pendientes, secuencia transaccional, comando candidato, aceptación con Auth real y reversión operativa sin borrado.
- [C] isolated-pilot.cjs admite --nutrition-pilot explícito; comando sin opción conserva comportamiento anterior. Plantilla de configuración documentada; Dockerfile/CMD por defecto intactos. Dos pruebas nuevas de opción explícita y rechazo de destino sin configurar: 2/2 aprobadas.
- [C] Preparación local terminada; no aplicación, imagen construida, despliegue ni enlace externo nuevo validado. No se repitieron hashes, restauración ni suites aprobadas. PREPARACION.md enlaza el estado vigente para evitar repetir pasos históricos.
- [H] Antes de pedir autorización final de aplicación: verificar destino efectivo y versión desplegada mediante lectura y resolver respaldo completo restaurable. El dump de esquema no cubre registros/ACL/Auth. Después aplicar solo con autorización específica y verificar recorrido remoto ficticio.

## 2026-12-04 — Composición nutricional aislada preparada, sin activar remoto
- [U] Prioridad: terminar el piloto para clientes y coaches; usuario refiere fecha previamente comunicada del 6 de diciembre. No se confirma esa fecha como entrega validada.
- [C] prepareIsolatedPilot acepta nutritionPilot booleano, false por defecto; true conecta nutritionProfiles, clientJourney y weeklyMenus existentes. Arranque CLI conserva composición anterior; no despliegue ni cambios remotos.
- [C] Una prueba específica aprobada: composición HTTP local, indicadores profile/journey, raíces de módulos, recursos cliente, rechazo anónimo existente y cierre. No acredita Auth real, escritura SQL ni recorrido completo del navegador.
- [H] Siguiente paso: preparar activación revisable y completar Auth/permisos y recorrido entre sesiones en destino aislado, previa autorización específica para cambios remotos. No hay enlace externo nuevo validado.

## 2026-12-03 — Persistencia y concurrencia física del menú aprobadas
- [C] Siguiente brecha local comprobada sin repetir el ensayo de 15 casos: check-multisession.cjs ejecutó cinco comprobaciones nuevas sobre una base adicional creada con TEMPLATE twogramms_validation en el contenedor local. Sin restauración ni hashes nuevos.
- [C] Snapshot confirmado y reintento idempotente conservados al cerrar/reabrir conexión. Dos conexiones físicas escribieron sobre la misma revisión: exactamente un éxito y un conflicto SQL 40001. El ganador persiste tras cerrar ambas conexiones; dos versiones totales, cero consumos en Diario.
- [C] Conexiones de servicio verificadas con session_user/current_user pilot_diary_server, sin superusuario en esas operaciones. Preparación administrativa y credencial local solo en memoria; identidades ficticias, sin Auth remoto. Base de ensayo y sus datos conservados para revisión, sin eliminaciones. Migraciones confirmadas solo en la nueva base; twogramms_validation conserva ausencia de weekly_menu_versions.
- [C] Informe: local-backups/multisession-1796337635743.json, PASSED_MULTISESSION, 5/5. Sin Supabase remoto, producción, 3929/base recuperada, reinicios, commit/push ni despliegue.
- [H] Pendientes de una etapa separada: Auth real y permisos completos del entorno aislado, recorrido entre sesiones de aplicación y reversión operativa posdespliegue. Este resultado acredita reconexión PostgreSQL y concurrencia del adaptador local, no seguridad remota ni reinicio del servidor de base de datos.

## 2026-12-03 — Ensayo local aprobado: 15 comprobaciones y rollback completo
- [U] Continuar autónomamente con el ajuste mínimo del ensayo local ya autorizado; no solicitar aprobación de detalles técnicos cubiertos por el alcance.
- [C] Consulta dirigida confirmó auth.users propiedad de supabase_admin; postgres no es superusuario. Corregido solo el usuario de conexión/preparación del runner a supabase_admin y su aserción de identidad. RPC de fixture conserva postgres; servicios usan pilot_diary_server; pruebas RLS/ACL conservan roles limitados. Sin conceder permisos permanentes ni modificar SQL candidatos, reglas funcionales o servicios.
- [C] rehearse-restored.cjs: 15/15 comprobaciones aprobadas. Cuatro migraciones aplicadas tentativamente; fallo forzado y rollback del paquete; conservación exacta de fixtures previos; perfiles/inventario/revisiones; menú SQL con recarga, CAS/replay y sin consumo accidental; aislamiento mismo/otro gimnasio; RLS/ACL; vínculo histórico de Diario; revocación y sesión inválida.
- [C] Rollback final verificado: tablas candidatas ausentes y nueve tablas originales iguales al inicio. Informe local-backups/restored-rehearsal-1796335879821.json, PASSED_LOCAL_REHEARSAL_ROLLED_BACK. Credencial local solo en memoria/stdin, no mostrada ni guardada. Ninguna migración instalada permanentemente.
- [C] Actualizada guía de ejecución. Superusuario exclusivamente para preparar ensayo desechable, nunca credencial de aplicación. Permanecen limitaciones: dump solo esquema/ACL incompletas, identidades ficticias sin Auth remoto, sin concurrencia física ni reversión posdespliegue. Sin auditorías/suites anteriores, Supabase remoto, Render, reinicios, commit o despliegue.

## 2026-12-03 — Ensayo de restauración detenido en auth.users
- [U] Autorizado continuar en twogramms-piloto-limpio desde el bloqueo existente, sin repetir auditorías ni funcionalidades validadas.
- [C] Acceso Docker disponible mediante ejecución autorizada. Contenedor twogramms-restore-test activo; consulta con supabase_admin confirmó twogramms_validation y nueve tablas public. No se repitió restauración ni verificación de hashes.
- [C] Ejecutado únicamente rehearse-restored.cjs contra 127.0.0.1:55432 usando la credencial local del contenedor en memoria/stdin, sin mostrarla ni guardarla. Conexión postgres completada; creación de primera identidad sintética falló con 42501: permission denied for table users (auth.users). Cero comprobaciones completas y cuatro migraciones todavía no aplicadas.
- [C] Informe local-backups/restored-rehearsal-1796335687922.json: rollbackOnFailure=true, originalRowsPreserved=true; las nueve tablas originales estaban vacías. Roles/grants temporales del intento revertidos con la transacción. El exit code del bloque PowerShell fue 0; el informe registra BLOCKED_OR_FAILED y es la evidencia de resultado.
- [C] Detención sin cambiar permisos ni el ejecutor para forzar el ensayo. Pendiente autorizar ajuste mínimo del acceso de preparación de identidades ficticias, manteniendo pruebas bajo roles limitados. Sin cambios remotos, servidores, funcionalidades, commit o despliegue.

## 2026-12-01 — Adaptador semanal conectado en código; ensayo manual preparado
- [U] Restauración manual completada sin errores en twogramms-restore-test, 127.0.0.1:55432, base twogramms_validation, PostgreSQL 17.6 y nueve tablas originales. Esquema sin datos originales ni todos los permisos; no repetir restauración/integridad/auditorías.
- [C] Docker exec continúa denegado para esta sesión. El puerto TCP 55432 sí es accesible; conexión PostgreSQL sin contraseña local no pudo completar SCRAM. No se ejecutó SQL sobre la restauración. No se solicitaron ni guardaron credenciales en documentos.
- [C] Nuevo weekly-menu-store.cjs conecta funciones 004 mediante actor verificado, parámetros, revisiones y operationId. Handler semanal acepta almacenamiento SQL opcional y compara JSONB canónico; consulta sin cambios no crea versiones, selección con revisión obsoleta se rechaza. Transporte UI envía revisión solo cuando la entrega el backend SQL. Generador/reglas nutricionales intactos.
- [C] Composición preparada propaga weeklyMenus=false por defecto; al activar explícitamente junto a clientJourney usa adaptador semanal. Launcher remoto sin habilitar; allowlist Docker incluye dependencias nuevas. Esto es conexión en código, no integración remota ni validación contra la restauración.
- [C] Tres pruebas nuevas de contrato/adaptador/HTTP/transportes aprobadas con dobles; sintaxis del ejecutor y archivos modificados comprobada. No se repitieron suites funcionales anteriores. Pendientes resultados SQL reales de compatibilidad, preservación, rollback y RLS.
- [C] Preparados rehearse-restored.cjs y EJECUTAR_LOCAL.md en activation-drafts/remote-integration-20261201. Único bloque PowerShell pide contraseña local por entrada protegida y la pasa por stdin sin guardarla. Destino fijo; utiliza cuatro SQL existentes, dos gimnasios ficticios y tres clientes, ACL complementarias explícitas solo transaccionales y rollback total final. Reporte agregado en local-backups/restored-rehearsal-*.json. No restaura, calcula hashes ni cambia políticas RLS.
- [C] Supabase remoto, producción, 3929/base recuperada preservados. Siguiente acción: ejecutar el bloque manual y revisar el reporte antes de declarar aprobado el ensayo. Auth remoto, permisos originales completos, concurrencia física y reversión posdespliegue no quedan certificados.

## 2026-12-01 — Docker operativo según usuario; acceso bloqueado en esta sesión
- [U] Docker Desktop operativo, motor 29.9.3; solicitado retomar restauración en contenedor, adaptador, cuatro migraciones y RLS/reversión con dos gimnasios, deteniéndose ante otro impedimento.
- [C] Consulta de imágenes para seleccionar contenedor devolvió permission denied al conectar con la API Docker por npipe docker_engine y acceso denegado a su configuración. docker context show devolvió default con el mismo aviso de configuración. No se infiere que el motor esté apagado; esta sesión no pudo acceder a él.
- [C] Detención antes de crear contenedores o restaurar. Adaptador, cuatro migraciones, compatibilidad, reversión integral y RLS siguen pendientes. Sin repetir hashes, auditorías ni pruebas funcionales; no se quitaron extensiones/políticas ni se cambiaron permisos para sortear el bloqueo.
- [C] Solo continuidad actualizada; Supabase, producción, 3929 y base recuperada preservados. Siguiente requisito: disponer de una sesión autorizada que pueda acceder a la API local de Docker.

## 2026-12-01 — Exportación recibida; restauración local no completada
- [U] Archivo twogramms-pilot-schema-20261201.sql atribuido al proyecto fadbkbdbpuoekolfcbjm; solo esquema, sin registros ni todos los permisos originales. Autorizados restauración desechable, adaptador y ensayo local, sin acciones remotas ni cambios a 3929/base recuperada.
- [C] Tamaño 321150 bytes; SHA-256 calculado: 0e4cc098dd561c9e432241e4431452bfdd8078c8e8c1a6ac63541b20e5791984. Copia local idéntica y archivo de origen intacto. No se recibió hash de origen independiente: el hash fija integridad de esta copia, no autentica su procedencia. Encabezado indica servidor PostgreSQL 17.11 y pg_dump 17.12.
- [C] Cuatro migraciones coinciden con manifest.json. Ensayo del dump en PGlite persistente independiente falló por pg_stat_statements no disponible; rollback ejecutado, cero tablas en public/pilot_private/auth. Evidencia y copia: local-backups/schema-rehearsal-20261201-CYIXsc/provenance.json y source.sql. No se abrió ninguna base anterior.
- [C] Docker no tiene motor accesible. PostgreSQL 17 existe fuera de PATH; runner nativo preparado, pero PowerShell rechazó ejecutar el archivo por política de scripts. No se cambió la política ni se inició ese clúster. No se omitieron extensiones/objetos para declarar una restauración satisfactoria.
- [C] Impedidos por falta de restauración completada: conexión del adaptador semanal, aplicación de las cuatro migraciones, reversión del paquete y RLS con dos gimnasios. El rollback observado es de la restauración fallida, no de las migraciones. No repetidas pruebas funcionales aprobadas; sin acciones Supabase, producción, 3929/base recuperada o Git de escritura.
- [H] Siguiente acción: iniciar Docker Desktop para preparar un motor local compatible con las extensiones Supabase del dump. Los roles/ACL ausentes deben documentarse como limitación adicional; aun restaurando el esquema, no se podrá certificar equivalencia con todos los permisos remotos ni conservación de registros que no contiene.

## 2026-12-01 — Ensayo integral detenido por falta de restauración acreditada
- [U] Solicitados adaptador semanal y ensayo de cuatro migraciones en restauración local independiente, basada en copia verificable del esquema piloto; si no existe restauración adecuada, informar sin improvisar.
- [C] Búsqueda acotada de respaldos/manifiestos en el repositorio no localizó una restauración acreditada del proyecto remoto. transfer-3927/source.tar.gz existe y coincide con su SHA-256, pero su manifiesto identifica origen local 3927. La verificación de la base recuperada corresponde a esa demo; no acredita equivalencia con el esquema remoto actual. No se abrió ninguna base ni se ejecutó el restaurador.
- [C] Los cuatro SQL del paquete coinciden con manifest.json. Por la condición solicitada se detuvo el trabajo antes de conectar el adaptador o ensayar migraciones; no se ejecutaron pruebas ni consultas remotas. Conservación, compatibilidad y reversión integral siguen sin comprobarse en una restauración adecuada. No hay nueva validación RLS ni Auth real.
- [C] Paquete NO preparado para aplicación remota. Requisito siguiente: disponer de copia verificable del esquema piloto con procedencia, hashes, roles/permisos y dependencias, y restauración desechable independiente. 3929/base recuperada y producción preservados; solo continuidad actualizada.

## 2026-12-01 — Preparación incremental remota, sin aplicar
- [C] Configuración MCP inspeccionada sin divulgar secretos: proyecto fadbkbdbpuoekolfcbjm y read_only=true, coincidente con el piloto aislado documentado. Conexión/nueve tablas public comprobadas en turno anterior; no repetidas. Esto sustituye el impedimento previo de falta de MCP; no certifica aislamiento funcional con Auth real.
- [C] SELECT acotados confirman dependencias privadas de diario, seguimiento y alimentos personales; faltan nutrition_*, personal_inventory y almacenamiento semanal propuesto. RLS forzado en las cuatro tablas privadas consultadas y rol servidor sin superuser/BYPASSRLS. Sin lectura de registros personales ni escrituras remotas.
- [C] Preparado pilot-backend/activation-drafts/remote-integration-20261201: tres copias SQL exactas de candidatos existentes, nuevo contrato de almacenamiento semanal versionado, manifest SHA-256, procedimiento de respaldo/reversión sin borrado y matriz de validación con dos gimnasios ficticios. No se alteró manifiesto SQL histórico ni código funcional.
- [C] Ensayo nuevo del SQL semanal en PGlite en memoria aprobado: aislamiento de dos gimnasios ficticios, CAS/replay, preservación de versiones, objetivo obsoleto, revocación y denegación de acceso directo. Fixture simplificado, no Auth remoto ni prueba integral. Suites aprobadas anteriores no repetidas.
- [H] Pendientes adaptador backend de menú semanal, ensayo completo sobre respaldo restaurado desechable y validación con Auth real. No existe nuevo respaldo remoto ni migración aplicada; no declarar módulos integrados. 3929/base recuperada preservados, sin reinicios, producción, commit, push o despliegue.

## 2026-11-30 — Integración con Supabase detenida antes de escrituras
- [U] Solicitada integración de Mi plan, Mis alimentos, Mi menú y Diario con persistencia real en entorno aislado, datos ficticios, RLS y pruebas entre sesiones/accesos; detenerse si no puede verificarse aislamiento remoto.
- [C] El lanzador isolated-pilot.cjs restringe proyecto/origen mediante valores explícitos, pero no habilita nutritionProfiles/clientJourney. La composición preparada admite esos módulos mediante opciones explícitas; esto es evidencia local, no confirmación del despliegue ni del aislamiento vigente.
- [C] No están presentes en este proceso las variables de acceso/configuración Supabase/Postgres comprobadas; búsqueda acotada de archivos .env en el repositorio, excluyendo respaldos/dependencias, sin coincidencias. Plugin Supabase localizado como disponible y no instalado; sugerida su instalación/conexión, no confirmada. No hay acceso autenticado disponible para verificar el entorno.
- [C] Detención antes de escrituras remotas: ningún módulo conectado en esta sesión. No ejecutadas pruebas remotas de RLS, persistencia entre sesiones ni rechazo de accesos; no repetidas pruebas locales aprobadas. No hay enlace remoto de validación acreditado. Únicamente actualizados documentos; código, producción, 3929 y base recuperada preservados.
- [H] Pendiente disponer de acceso autenticado al entorno de prueba y verificar identidad/separación de producción antes de continuar integración o escribir datos ficticios. Las demos locales anteriores no acreditan conexión a Supabase.

## 2026-11-30 — Mi menú: selección incremental y ajuste de cantidades (vigente)
- [C] La selección semanal actualiza indicadores, cantidades, totales y estado sobre los mismos nodos; conserva orden, numeración, detalles abiertos y desplazamiento. Evita peticiones simultáneas, conserva la vista ante error y descarta respuestas tras limpiar sesión. No registra consumo ni modifica Diario.
- [C] chooseWeekly reutiliza fitRecipe/calculatePortion y las referencias originales del recetario: búsqueda acotada de cantidades entre 0.5 y 2 veces la referencia, gramos enteros o cuartos de pieza, ingredientes/estados de pesaje/VEGETABLE_ZERO intactos. Opciones e IDs quedan estables; cantidades ajustadas se guardan en selected sin acumular escalados al recargar.
- [C] READY significa ahora combinación dentro de ±10 % en kcal/P/C/G. Si la búsqueda no encuentra ajuste, SELECTION_UNRESOLVED conserva la elección como no aprobada, permite otra selección y persiste ese estado. Sustituye la interpretación anterior de READY con advertencia fuera de tolerancia.
- [C] Menú guardado de prueba: 81/81 combinaciones dentro de tolerancia, 40 requieren ajuste, 0 sin solución. Verificadas tanto en dominio (nutrientes recalculados, límites, pesaje, verduras y estabilidad) como mediante HTTP real del enlace nuevo. Al finalizar HTTP se restauró la elección inicial y se comprobó recarga y hashes del menú de origen sin cambios. Nueve casos específicos de menú aprobados; sin suites ajenas.
- [C] Enlace vigente: http://127.0.0.1:64746/preview/nutrition.html?role=CLIENT. Overlay local con handler actualizado, entradas leídas de la demo semanal 61191 y copia independiente de sus archivos de menú en local-backups/menu-interchange-preview/weekly-menus. No abre ni copia bases; servidores anteriores, 3929 y base recuperada preservados. Página/asset HTTP 200 y asset idéntico al corregido. Evidencia: local-backups/menu-interchange-preview/validation-81.json.
- [C] Límites: búsqueda discreta de hasta ocho mejoras, no prueba matemática de imposibilidad para otras prescripciones; el éxito de las 81 combinaciones corresponde a este menú. Recetario y límites culinarios existentes, sin validación sensorial nueva; mismo patrón de cuatro comidas para siete días y persistencia local. UX comprobada mediante DOM simulado, pendiente revisión visual humana del nuevo comportamiento. Sin SQL, permisos, servicios remotos, commit, push ni despliegue.

## 2026-11-30 — Orden visual estable de Mi menú
- [U] Validación manual confirmó que la selección funciona, pero movía la receta elegida a la primera posición.
- [C] pilot-menu.js presenta las opciones semanales en el orden original de meal.options, conservado por el backend existente. Seleccionar cambia el indicador sin mover ni renumerar tarjetas. Sin cambios nutricionales, backend ni otros módulos.
- [C] Prueba específica de orden aprobada: las tres posiciones en las cuatro comidas, indicador seleccionado, recreación de vista con elección conservada, opciones intactas y cero llamadas de consumo. Nueva vista: http://127.0.0.1:55868/preview/nutrition.html?role=CLIENT; proxy visual existente hacia 61191, mismos datos semanales. Página/asset HTTP 200 y código servido idéntico al corregido. Sin reiniciar ni modificar 3929/base recuperada.

## 2026-11-30 — Corrección vigente de «Elegir esta opción»
- [C] El menú semanal conserva ahora la combinación elegida aunque exceda ±10 %: actualiza totales y diferencias, guarda la elección y muestra advertencia ES/EN. Sustituye el comportamiento anterior de devolver la selección previa. La advertencia desaparece al volver a una combinación dentro de tolerancia.
- [C] Dos pruebas específicas HTTP/UI aprobadas: botones reales con DOM simulado, selección fuera de tolerancia, totales, persistencia al recrear vista/handler, regreso a combinación válida y cero llamadas al registro de consumo. Sin suites generales.
- [C] Validación local: http://127.0.0.1:61191/preview/nutrition.html?role=CLIENT — instancia semanal independiente con su almacenamiento existente. Página y asset actualizado verificados por HTTP 200; revisión visual humana pendiente. No se reinició ni modificó 3929 ni su base recuperada; sin SQL, servicios remotos, commit, push o despliegue.

## 2026-11-30 — Generador semanal local, primera implementación
- [C] Añadidos weekly-menu.cjs y weekly-menu-http.cjs: reutilizan generador diario, recetas, fuentes versionadas, calculatePortion y VEGETABLE_ZERO. Exige current.origin=COACH en esta composición; no altera el autoservicio INITIAL de Mi plan. Tres recetas distintas por cada una de cuatro comidas; propuesta READY solo con cobertura completa y totales diarios dentro de ±10 % en kcal/P/C/G.
- [C] Ajusta cantidades de ingredientes entre 0.5 y 2 veces la referencia culinaria mediante búsqueda acotada, sin cambiar nutrientes ni conversiones. Favoritos priorizan alternativas compatibles. Cada alternativa ofrecida es compatible con la selección inicial; combinaciones posteriores se revalidan y, si exceden tolerancia, se conserva la elección previa.
- [C] Menú diario repetido durante los siete días, con semana lunes-domingo y selección/opciones guardadas en archivos locales independientes. Recargar o recrear el handler conserva la semana. Cambio de prescripción o retirada/versión de ingredientes bloquea presentación como vigente, preservando el archivo anterior; no regenera silenciosamente.
- [C] Cuatro pruebas nuevas específicas weekly-menu.test.cjs aprobadas: cantidades/totales/fuentes/verduras/favoritos/tolerancia, insuficiencias, persistencia semanal/elecciones/aislamiento/cambios de insumos y UI ES/EN. No se ejecutaron suites anteriores. Instancia independiente: http://127.0.0.1:59503/preview/nutrition.html?role=CLIENT, abrir Mi menú y Consultar o generar menú.
- [C] Demo preparada con cuentas/perfil y prescripción ficticios, alimentos del catálogo verificado seleccionados; menú READY con 3/3/3/3 alternativas para 2026-11-30 a 2026-12-06. Almacenamiento propio en pilot-backend/backups/weekly-menu-preview-20261130. No se accedió a 3929 ni a la base recuperada.
- [C] Limitaciones: cobertura de recetas existente, alimentos personales sin enlace culinario pendientes, sin variación distinta por día ni regeneración manual de semana ante cambio de prescripción. Persistencia en archivos local, no integración remota definitiva. Sin SQL, Mi plan, Mis alimentos, Diario, reglas de adherencia, Git ni despliegues modificados; continuidad actualizada y respaldo previo verificado en local-backups/weekly-menu-20261130-132317.

## 2026-11-30 — Selección múltiple en Mis alimentos
- [C] UI existente ampliada con casillas y botón Agregar X alimentos, categorías del catálogo sin inferir composición, selección temporal conservada al buscar/filtrar/cambiar idioma y descarte al limpiar sesión o cambiar cliente/gimnasio. Buscador superior e iconos accesibles de favorito/retirada conservados; nombres abreviados de presentación y detalle nutricional/fuente completos.
- [C] Reutiliza ADD individual y revisión existentes; reconsulta antes del lote, evita alimentos ya seleccionados y duplicados, conserva confirmados si falla una operación y permite consultar estado para continuar pendientes. No es una transacción atómica de lote. Favoritos y alimentos personales conservados. Sin cambios SQL/backend, Diario ni generador.
- [C] Nueve casos relacionados aprobados (10/10 contando contenedor PGlite) entre inventory-layout.test.cjs e inventory.test.cjs. Respaldo SHA-256 previo: local-backups/inventory-multi-20261130-094149. Continuidad actualizada.
- [C] 3929 responde HTTP 200 pero conserva el asset anterior en memoria. No se reinició ni alteró la base persistente recuperada; la UI nueva está en disco y pendiente de recarga controlada del proceso local y revisión visual. Sin despliegue ni cambios remotos/Git.

## 2026-11-29 — Candidata integrada con acceso existente, preparada localmente
- [U] Solicitado continuar desde los documentos de continuidad y ejecutar el siguiente paso hacia el piloto ES/EN.
- [C] Añadida composición optativa clientJourney a prepareComplexServer/createDiaryInfrastructure/createPilotServer. Conecta perfil/INITIAL, inventario, menú provisional, evaluaciones y seguimiento con los servicios y verificación de sesión existentes. No se modificaron SQL, reglas nutricionales, permisos ni servicios remotos. El entrypoint isolated-pilot continúa sin activar esta opción.
- [C] Nueva pilot-client-journey.js monta módulos existentes tras autorización y mantiene un único cliente/gimnasio seleccionado. Cliente empieza en Mi plan; coach consulta perfil/evaluaciones/Diario/Progreso. Logout/revocación/cambio de cuenta o scope invalidan lectores y limpian vistas. Se conservan objetivos históricos y registro explícito de consumo; no se reconstruyeron esas funciones.
- [C] Candidata excluye rutas/assets de demostración; allowlist de empaquetado incluye sus dependencias. Siete casos nuevos de composición, transporte, ciclo de sesión/scope, textos ES/EN del selector, limpieza del observador y empaquetado aprobados; 15 regresiones de Auth UI aprobadas. Pruebas con dobles locales y despacho HTTP sin sockets, no una validación real de Supabase ni nueva certificación de RLS.
- [C] Respaldo previo verificado: local-backups/pilot-integration-20261129-3e6a5039. Vistas y bases existentes preservadas, sin reinicio ni modificaciones de datos. La URL local de continuidad sigue siendo http://127.0.0.1:3929/preview/nutrition.html?role=CLIENT (demo persistente; no es la nueva candidata autenticada).
- [H] Siguiente paso: validar compatibilidad del esquema y configuración del entorno aislado y ejecutar alta/acceso/recuperación + cliente/coach en dos gimnasios con ES/EN antes de invitar personas. La candidata no fue arrancada contra una base remota. Traducción integral del acceso/alta y etiquetas heredadas sigue pendiente; tampoco están resueltas persistencia de selección de menú, cobertura culinaria ni revisión visual. No declarar listo el piloto para clientes reales.

## 2026-11-29 — Reconciliación entre chats y preparación para clientes reales
- [U] Objetivo reafirmado: probar con clientes propios en español y otros gimnasios en inglés; revisar estado tras agotamiento de tokens, sin reconstruir funciones.
- [C] Consultados turnos recientes de los chats Revisa estado actual de Twogramms, Revisa estado actual de Twogramms (2), Audita aptitud para piloto y Documentar capa base de Twogramms. Los primeros dos usan este repositorio. El chat (2) terminó por límite de uso durante el traslado a almacenamiento persistente; su documentación quedó sin cierre. Los chats de recuperación/base en otras carpetas no representan automáticamente el estado de esta aplicación.
- [C] CORRECCIÓN de las entradas del 27: local-persistent-preview.cjs apunta a backups/persistent-preview-recovered-3927. Existe verification.json con fecha 2026-11-27T23:07:34.327Z y comprobaciones de 26 tablas. Hoy HTTP 200 en 3929 y sesión local persistent=true; lecturas autorizadas confirman perfil, objetivos, ocho alimentos seleccionados, catálogo de 41 alimentos y API de evaluaciones disponible. No se repitió una restauración ni comparación completa de tablas. 3928 y 3926 también responden HTTP 200.
- [C] Mi plan/INITIAL, inventario, menú provisional, registro explícito del menú, consulta coach, objetivos históricos de Diario/Progreso y fases/evaluaciones tienen implementación local y pruebas previas documentadas. Persistencia local duradera existe; selección de menú persistente y cobertura culinaria completa siguen pendientes.
- [C] La composición local entrega sesiones ficticias por rol y no es acceso para clientes reales. El entrypoint isolated-pilot.cjs no habilita nutritionProfiles; la composición remota existente no incorpora inventario, menú y evaluaciones locales. El empaquetado tampoco incorpora todos esos módulos. No se comprobó el estado vivo de Supabase/Render en esta revisión.
- [C] Rama pilot/isolated-activation, HEAD 6b8687f; numerosos cambios recientes modificados/sin seguimiento y sin commit. Soporte ES/EN implementado en módulos; validación integral de acceso/alta/recuperación/cliente/coach en ambos idiomas sobre versión remota integrada no acreditada.
- [C] Revisión de solo lectura de código/Git/chats y HTTP local; sin pruebas repetidas, reinicios, datos modificados, SQL o cambios remotos. Únicamente continuidad actualizada con respaldo SHA-256 previo. Siguiente prioridad propuesta: consolidar versión para piloto, conectar composición real y validar dos gimnasios separados con recorridos ES/EN antes de invitar usuarios.

## 2026-11-27 — Registros anteriores localizados tras cambio de URL
- [U] Usuario reporta registros desaparecidos al cerrar pestañas y abrir 3929.
- [C] Consultas de solo lectura confirman que 3929 está vacío y separado. 3925 conserva perfil, 15 seleccionados y 1 día de consumo; 3927 conserva perfil, 8 seleccionados, 1 día de consumo, 3 pesos y 2 días de hábitos en el periodo consultado 2026-10-28 a 2026-11-27. No hubo borrado comprobado. Vista anterior accesible mediante 3928.
- [C] Respaldados snapshots API de perfil/objetivos, inventario, seguimiento del periodo y evaluaciones disponibles en pilot-backend/backups/recovered-preview-1795820318131, con hashes SHA-256 y sin tokens. Son snapshots de lectura, no un dump completo ni una migración restaurable garantizada. 3925 no ofrece la API de evaluaciones; ausencia registrada.
- [C] Sin reinicios ni cambios de registros, SQL o servicios. Pendiente trasladar datos a persistencia con conservación verificable de identidades, versiones e historial; no indicar que ya se trasladaron ni pedir al usuario volver a capturarlos.

## 2026-11-27 — Vista local persistente
- [U] Aprobado conservar registros después de cerrar/reiniciar la aplicación, manteniendo el alcance local.
- [C] Nueva vista http://127.0.0.1:3929/preview/nutrition.html?role=CLIENT; coach con role=COACH. Guarda PGlite en pilot-backend/backups/persistent-preview/database, ruta cubierta por exclusión existente **/backups/. Base inicialmente vacía, usuarios ficticios; no se trasladaron registros de 3925/3927. Vistas 3926/3928 preservadas.
- [C] Reinicio con node pilot-backend/server/local-persistent-preview.cjs. Reabre identidad/gimnasio/cliente existentes, sin volver a sembrar datos; renueva sesiones temporales. Bloquea apertura simultánea y recupera lock de proceso inexistente; directorio incompleto se rechaza sin borrar ni reconstruir. Banner ES/EN indica persistencia local y uso exclusivo de datos ficticios.
- [C] Dos pruebas específicas aprobadas: proceso separado, guardado/reinicio/cierre inesperado/recuperación conservan perfil, objetivos y vínculos, inventario/favoritos, día cerrado, peso y fase; sesiones anteriores rechazadas, otro gimnasio rechazado, lectura coach conservada. Directorio incompleto preservado. HTTP verificó nueva vista, assets y bloqueo de origen externo; revisión visual pendiente.
- [C] Sigue siendo demostración local, sin autenticación real para prospectos ni instalación remota. Selecciones de menú aún no se guardan como menú persistente; cobertura culinaria, integración y entrega remota siguen pendientes. No se modificaron archivos SQL, permisos, Supabase, Render, producción ni Git.

## 2026-11-27 — Progreso y resumen semanal con objetivos históricos
- [U] Aprobada la conexión histórica del Diario y autorizado continuar con Progreso/resumen semanal.
- [C] Progreso local resuelve por cada día el vínculo exacto reutilizando targetForRecord del Diario. Resumen de Hoy, filas históricas y adherencia semanal usan la versión correspondiente; sin vínculo no se sustituye por current. Mi plan conserva el objetivo vigente. Días vacíos de hoy pueden mostrar current, sin evaluar adherencia.
- [C] Detalle semanal ES/EN presenta versiones/macros por día, cobertura de días cerrados evaluables, consumos promedio y seguimiento de peso/hábitos. No compara un promedio semanal con el objetivo actual. Registro diario de peso/hábitos conserva escrituras y ahora su comparación nutricional también consulta el vínculo histórico.
- [C] Cinco pruebas específicas aprobadas: tres nuevas de objetivos mezclados, UI ES/EN, ausencia de vínculos/parciales, inmutabilidad y respuestas tardías/error; dos regresiones de resúmenes/tolerancias. Assets exactos comprobados por HTTP en 3926/3928. Sin SQL ni cambios de datos/servicios. Revisión visual de este cambio pendiente.
- [C] Vista cliente: http://127.0.0.1:3928/preview/nutrition.html?role=CLIENT. Persistencia duradera, integración remota y entrega a prospectos siguen pendientes; la vista continúa siendo local con datos ficticios. Cobertura culinaria completa y persistencia de selección de menú también siguen pendientes.

## 2026-11-27 — Objetivos históricos conectados al Diario local
- [U] Aprobada la vista del coach y solicitado continuar hacia el piloto.
- [C] Diario del cliente consulta nutrition-profile y resuelve el objetivo por vínculo exacto INTAKE_DAY/fecha/revisión/recordId. Muestra versión, origen y vigencia ES/EN. Registros existentes no heredan objetivos actuales; días vacíos solo usan current si son hoy. Sin vínculo muestra ausencia, sin atribuirla a falta de aprobación del coach.
- [C] Dos casos específicos aprobados en PGlite/HTTP/DOM: alta inicial, día cerrado, cambio del coach, versión histórica conservada, objetivo nuevo en día vacío actual, ES/EN, días sin vínculo y registro original intacto. Assets exactos comprobados en 3926/3928; bases 3925/3927 conservadas. Revisión visual de este cambio pendiente.
- [C] Alcance: Diario de la composición local. Progreso del cliente y su resumen de adherencia aún usan prescripción actual; falta conectar allí los vínculos históricos. Persistencia duradera y entrega remota a prospectos continúan pendientes de integración/autorización.

## 2026-11-27 — Diario y Progreso del coach conectados localmente
- [U] El coach necesita consultar progreso y Diario del alumno; no requiere su inventario/menú.
- [C] Nueva UI de consulta ES/EN: Diario por fecha con alimentos, cantidades y snapshots nutricionales; Progreso de 14 días con pesos, agua, pasos, sueño y estrés. Fechas con registros enlazan al Diario. Sin formularios de edición ni comandos de escritura. Mi plan conserva revisión/objetivos/fases; navegación cliente intacta.
- [C] Reutiliza tracking.history con autorización vigente del coach asignado; no modifica SQL, permisos ni servicios nutricionales. Muestra consumo histórico registrado, sin compararlo con objetivos actuales ni inventar adherencia. Las versiones de objetivos siguen en Mi plan.
- [C] Dos pruebas específicas aprobadas (integración HTTP/PGlite desechable y respuestas obsoletas/error). Assets exactos y lectura autorizada de 14 días comprobados por HTTP en 3926/3928. Verificación visual humana pendiente.
- [C] Vista completa con fases: http://127.0.0.1:3928/preview/nutrition.html?role=COACH (proxy de 3927, mismos datos ficticios). Datos de pruebas anteriores: http://127.0.0.1:3926/preview/nutrition.html?role=COACH (proxy de 3925). No reiniciadas las bases; solo el proxy 3926. Continúa pendiente persistencia duradera e integración/despliegue autorizado para prospectos.

## 2026-11-27 — Fases y evaluaciones implementadas en candidato local
- [U] Autorizados SQL candidato local, backend e interfaz para fases/evaluaciones; sin acciones remotas/Git.
- [C] complex-nutrition-reviews.sql almacena eventos y recibos inmutables por cliente/gimnasio: inicio confirmado, fase, versión, objetivos vinculados, periodo de 14 días, copia exacta de registros con su objetivo histórico, decisión, observaciones y fecha del servidor. Cliente consulta; solo coach asignado con scope/membresía activos decide.
- [C] Decisiones KEEP/CONTINUE/CLOSE/ADJUST. Mantener/continuar no cambian macros; cerrar no reinicia ni borra objetivos. Ajustar exige una nueva versión aprobada mediante el flujo ya existente y registra su vínculo. La aprobación de macros y su evaluación son pasos explícitos separados; no se afirma atomicidad conjunta. Evaluación+recibo sí son atómicos.
- [C] UI ES/EN y API local conectadas. Evidencia de 14 días muestra cobertura, promedio de peso y calorías en días cerrados, sin inventar adherencia/suficiencia. Cambios de registros, revisión o target invalidan la confirmación. La guía y proyección de Mi plan siguen separadas de la fase confirmada.
- [C] Ocho casos distintos aprobados: seis SQL/servicio en PGlite y dos API/UI/sesión. Caso ficticio explícito en http://127.0.0.1:3927/preview/nutrition.html?role=COACH#review-root; cliente en la misma ruta con role=CLIENT. Tres pesos, dos días de hábitos, cero consumos, fase iniciada 13 días antes; valores de demostración, no datos trasladados del usuario. HTTP verificado. La vista 3926 y sus registros se conservaron.
- [C] Esta nueva base sigue siendo PGlite desechable; el historial persiste entre recargas durante el proceso. No instalado en Supabase/Render/producción. Pendientes revisión visual humana, almacenamiento persistente para prospectos y despliegue autorizado. No automatiza decisiones clínicas ni cambia fases por calendario.

## 2026-11-27 — Alcance necesario para evaluación de cierre
- [U] Aprobada presentación de reverse y solicitado continuar con evaluación de cierre/decisión del coach.
- [C] Revisión focalizada: tracking-service admite WEIGHT_DAY/HABITS_DAY y lectura de registros; profile-service admite PROFILE/PROPOSE/INITIAL/APPROVE. No existe contrato para fase activa, inicio real ni evaluación/decisión persistida. Proyección semanal no prueba que el reverse haya comenzado o finalizado.
- [C] Para completar la conexión hace falta SQL candidato local y contratos backend nuevos. Se detuvo implementación por restricción de autorización explícita; no se modificó código ni SQL ni se ejecutaron pruebas. Pendiente aprobación concreta del alcance local descrito en DECISIONES.

## 2026-11-27 — Referencia diaria de reverse en Mi plan
- [C] Mi plan del cliente presenta Tu reverse dieting · proyección con selector de semana y calorías/proteínas/carbohidratos/grasas diarios. Reutiliza nutrition-planning.recalculate y weeklyTimeline originales; no hay fórmula nueva ni multiplicación por siete. ES/EN.
- [C] Se basa en el perfil de la propuesta INITIAL/APPROVED vinculada a los objetivos vigentes y en sus macros actuales; no usa un perfil pendiente posterior. Sin objetivos/vínculo se explica qué falta; otros objetivos no reciben reverse inventado. Es proyección futura, sin fechas, fase activa, inicio ni cambios automáticos del Diario.
- [C] Dos pruebas específicas aprobadas: todas las semanas iguales a Nutrika, origen correcto, idioma, ausencia de escrituras y ausencia de proyección sin vínculo/otros objetivos. HTTP verificó UI, traducciones y bundle existente en 3926. Revisión visual humana pendiente.
- [C] Sigue pendiente seguimiento de reverse realmente activo, fechas y ajustes efectivos según evaluaciones; esta presentación no sustituye esos contratos ni los da por implementados.

## 2026-11-27 — Selectores claros de hábitos
- [C] Calidad del sueño y nivel de estrés usan selectores con número y significado de 1 a 5; Sin registrar mantiene null. Se retiró el texto pequeño de cinco niveles. ES/EN y valores existentes conservados.
- [C] Verificación puntual aprobada: opciones, idiomas, valores previos y guardado numérico/null. HTTP asset actual en 3926 sin reinicio ni cambio de datos. Revisión visual humana pendiente.

## 2026-11-27 — Significado de escalas de hábitos
- [C] Formulario de hábitos muestra los cinco significados junto a sueño y estrés, ES/EN y asociados mediante aria-describedby. Sueño: 1 muy mala a 5 excelente. Estrés: 1 muy bajo a 5 muy alto. Valores/rangos guardados intactos.
- [C] Prueba puntual de texto, accesibilidad, ES/EN y valores existentes aprobada. HTTP comprueba asset actual en 3926; reiniciada solo capa visual, sin tocar PGlite 3925.

## 2026-11-26 — Consumo del menú conectado al Diario
- [C] Cada opción seleccionada de Mi menú ofrece Ya lo comí · Registrar en Diario. Abre confirmación de fecha y cantidades por ingrediente; verduras sin pesar conservan su política. Al confirmar reutiliza ADD del Diario y refresca Diario/Progreso; navegación a Diario muestra consumidos, restantes y excedidos existentes. ES/EN. Elegir menú solo no registra consumo.
- [C] Identidad determinista por día/tiempo y cantidades; relectura del Diario, revisiones e idempotencia existentes evitan duplicados al recargar, reintentar y concurrir. Una comida distinta para el mismo tiempo ya registrado se deriva a revisión en Diario. Registro por ingredientes, no transacción única: si hay interrupción informa posible parcial; mismas cantidades permiten continuar sin duplicar.
- [C] Tres pruebas nuevas aprobadas (PGlite real, confirmación/cantidades/callback y cancelación), más tres regresiones de UI de menú. HTTP comprobó assets actuales en 3926 sin reiniciar ni registrar consumo en la vista del usuario. Pendiente revisión visual humana.

## 2026-11-26 — Alternativas culinarias visibles
- [C] Mi menú muestra alternativas visibles por receta: hasta 3 desayunos, 3 comidas, 3 cenas y 2 postres/colaciones. Cada alternativa tiene ingredientes/receta plegables, macros, selector de porción y botón Elegir. Las variantes de cantidad no cuentan como recetas distintas. El total solo suma una seleccionada por tiempo.
- [C] Con pocas recetas disponibles muestra cantidad disponible/requerida y tarjetas de ingredientes faltantes, incluso si ya hay una comida seleccionada. HTTP de solo lectura confirmó que el inventario actual permite solamente 1 receta por tiempo dentro de las plantillas existentes. Por tanto, la disponibilidad real 3/3/3+2 aún depende de ampliar ingredientes o cobertura culinaria; no se afirma resuelta.
- [C] Tres pruebas específicas de UI aprobadas: 3/3/3+2 distintas con inventario suficiente, selección y totales, ES/EN, pocas opciones y estados vacío/parcial. Mismo 3926, asset actualizado sin reinicio ni cambio de datos.

## 2026-11-26 — Búsqueda global sin paso adicional
- [C] Escribir en el buscador consulta automáticamente el catálogo completo, incluidos alimentos personales disponibles, desde Mi inventario o Favoritos. No requiere pulsar Catálogo. Vaciar la búsqueda devuelve la vista anterior. Agregar sigue siendo explícito mediante +; escribir no guarda ni registra consumo.
- [C] Prueba específica aprobada: alimento no seleccionado encontrado desde inventario y favoritos, ausencia de guardados por buscar, retorno al borrar, controles y ES/EN. HTTP confirma asset actual en 3926; sin reinicio ni cambios de datos.

## 2026-11-26 — Lista de alimentos y recuperación del alcance existente
- [C] Mis alimentos reemplaza tarjetas grandes por lista compacta: búsqueda superior, vistas separadas Mi inventario/Catálogo/Favoritos, referencia, calorías, macros en línea y controles accesibles. Alta personal y detalles de fuente conservados. Enlace a Diario para comidas dentro o fuera del menú. ES/EN; mismo 3926, sin reiniciar ni perder datos.
- [C] Prueba nueva de UI aprobada y seis casos existentes de inventario aprobados en PGlite (7/7 con contenedor). HTTP sirve el asset exacto. Revisión visual humana pendiente.
- [C] Revisión focalizada confirma calcPlan/calcGoalTimeline y reverse de Nutrika; nutrition-planning.cjs reutiliza esos cálculos como proyección. Falta conectar presentación diaria del reverse con estado/vigencia reales; no se deduce fase activa del calendario. Diario ya calcula consumidos, restantes y excedidos con registro libre.
- [U] Requisito previo reafirmado: tres opciones distintas de desayuno/comida/cena y dos de postre o colación, con recetas y criterio culinario. La versión por plantillas no cumple todavía esa experiencia completa.

## 2026-11-26 — Legibilidad de alimentos y dirección culinaria
- [C] Mis alimentos: tarjetas compactas con cuatro valores nutricionales visibles y referencia de cantidad, colores diferenciados, procedencia en detalles y acciones secundarias discretas. Nombres específicos y snapshots intactos. ES/EN.
- [C] Misma URL 3926, asset actual comprobado por HTTP; solo se reinició la capa UI, no PGlite 3925. Verificación puntual aprobada: render compacto, macros/referencia, ES/EN, comando favorito con revisión y nutrientes inmutados. Revisión visual humana pendiente.
- [U] Captura aportada muestra menú sumado en 2016.2 kcal. Usuario aclara que no necesita exactitud absoluta; espera comidas y recetarios con criterio culinario a partir de sus alimentos. Las 13 plantillas actuales no cubren aún ese objetivo completo.

## 2026-11-26 — Menú vacío y selección directa corregidos
- [C] Sin comidas generadas se muestra un mensaje de menú pendiente, sin total cero ni diferencias negativas. Con comidas parciales se muestra subtotal de menú incompleto; comparación solo al completar las cuatro comidas.
- [C] Botón ES/EN por receta para agregar sus ingredientes faltantes mediante el contrato de inventario existente; respeta versiones, selecciones previas y revisión de concurrencia. Después refresca inventario y genera nuevamente. Fallo parcial se informa y se consulta el estado; no se registra consumo.
- [C] Vista actual: http://127.0.0.1:3926/preview/nutrition.html. Capa local de UI sobre 3925, sin reiniciar su PGlite: sesión, perfil e inventario iguales comprobados por HTTP. Depende de que 3925 siga activo. No se copiaron ni modificaron datos para habilitarla.
- [C] Tres pruebas UI/contrato aprobadas; HTTP verificó assets, API de menú y rechazo de origen ajeno. Sin revisión visual automatizada. Respaldo verificado: local-backups/menu-empty-20261126-153937/manifest.json. Sin SQL, servicios remotos ni Git.

## 2026-11-26 — Catálogo ampliado y primera propuesta culinaria local
- [U] Continuar por terminal, con respuestas breves y ahorro de tokens. Reutilizar los alimentos con macros confirmados de Nutrika/Twogramms; no reiniciar su validación.
- [C] Catálogo local: 40 perfiles; los 30 anteriores permanecen intactos y se añadieron 10 perfiles específicos de USDA SR Legacy, con evidencia de origen, cuatro nutrientes por 100 g y preparación. La comprobación de transcripción no equivale a validación clínica. Pechuga, muslo, ribeye magro y top sirloin mantienen identidades distintas.
- [C] Mi menú conectado únicamente en composición local: 13 plantillas culinarias, cuatro comidas, alternativas/porciones y totales frente a los objetivos vigentes. Usa inventario seleccionado y calculatePortion existente; no registra consumo ni modifica objetivos. ES/EN, autorización existente y revalidación de sesión. No garantiza ajuste exacto de macros.
- [C] Vista verificada por HTTP: http://127.0.0.1:3925/preview/nutrition.html. Instancia nueva sin perfil ni selecciones precargados; configurar Mi plan, seleccionar ingredientes en Mis alimentos y abrir Mi menú. Vistas anteriores no detenidas. PGlite conserva datos durante el proceso, no entre reinicios. Sin revisión visual de navegador en esta continuación por petición de terminal.
- [C] Cuatro pruebas específicas distintas aprobadas (catálogo, cálculo/alternativas, UI ES/EN/sesión, API real con PGlite/aislamiento/Diario intacto). Respaldo de 10 archivos actuales verificado por SHA-256: local-backups/daily-menu-20261125-113822/manifest.json.
- [C] Pendientes: guardado de menús entre recargas, cobertura culinaria de todos los alimentos y vínculo de alimentos personales con recetas, integración remota y revisión visual. Generador inicial por plantillas; no presentarlo como sistema culinario completo ni app desplegada. Sin SQL, permisos, servicios remotos, commit, push o despliegue.

## 2026-11-25 — Nombres claros de pollo y pavo en Mis alimentos
- [C] pilot-inventory.js presenta alias ES/EN para USDA 171477 y 171496, versión 1: pechuga sin piel, asada, pesar cocida. Se aplican a catálogo, selección guardada y búsqueda, sin modificar snapshots, valores, hashes aprobados ni Diario. No se mezclaba pollo con res; la etiqueta anterior era ambigua.
- [C] Respaldo verificado en local-backups/food-labels-20261125-112855. Comprobación puntual aprobada de traducciones, versiones, nutrientes intactos y otros alimentos sin cambios; sin repetir suites. Vista actualizada verificada en http://127.0.0.1:3924/preview/nutrition.html, base desechable nueva; 3923 conservada con sus selecciones.
- [U] Priorizar funcionamiento y entrega a prospectos con gasto mínimo de tokens. [C] Sigue siendo demo local: generador culinario e integración remota pendientes; no se presenta como app completa desplegada.

## 2026-11-25 — Reanudación y revisión visual del inventario
- [C] Navegador integrado disponible: abierta la vista `http://127.0.0.1:3923/preview/nutrition.html` y seleccionada Mis alimentos. Árbol accesible y captura muestran inventario con selecciones, favorito, retirada y catálogo separado en vista estrecha. No se agregaron ni retiraron alimentos; pestaña conservada para revisión del usuario.
- [C] No se repitieron pruebas automatizadas ni se modificó código. Continúa pendiente el generador culinario, fuera del alcance autorizado. La revisión observada no sustituye una validación completa de todos los tamaños o flujos.

## 2026-11-23 — Inventario personal implementado en composición local
- [U] Autorizados SQL candidato local, contratos backend necesarios y UI de Mis alimentos; sin cambios remotos, Git, calculadora, objetivos ni Diario. Sustituye el bloqueo de autorización anterior.
- [C] `complex-inventory.sql`, `inventory-service.cjs` e `inventory-http.cjs` guardan selección/favorito por gimnasio, cliente, alimento y versión. Snapshot nutricional completo, revisión de concurrencia y fecha de actualización. Retirar desmarca la selección/favorito; no borra alimentos ni modifica consumos.
- [C] `nutrika/pilot-inventory.js` presenta inventario separado del catálogo, búsqueda, agregar/retirar/favoritos y detalles de macros, referencia, fuente, preparación y validación. Alta por etiqueta/manual reutiliza personal-food-service y sus validaciones; crea un alimento disponible para seleccionar, sin registrar consumo. ES/EN con selector existente; sin autorización del coach.
- [C] Composición local sustituye únicamente el punto de montaje de Mis alimentos y carga el módulo independiente. No se modificó ningún archivo del Diario. Inventario revalida acceso y descarta respuestas si cambia la sesión; backend reutiliza autorización de cliente propio, scope y membresía activa. No hay almacenamiento exclusivo del navegador.
- [C] Prueba exclusiva `node --test pilot-backend/tests/inventory.test.cjs`: seis subcasos aprobados (7/7 incluyendo contenedor), con PGlite desechable y UI/transporte HTTP reales sobre DOM simulado. Selección, persistencia al recargar/recrear modelo, retirada, favoritos, versiones, concurrencia, alta personal y aislamiento comprobados. Sin fallos.
- [C] Vista disponible en `http://127.0.0.1:3923/preview/nutrition.html`: abrir Mis alimentos. HTTP 200, asset actual y catálogo de 30 perfiles comprobados. Datos sobreviven F5; esta instancia PGlite en memoria se descarta al detener el proceso. Instancias anteriores conservadas. Pendiente revisión visual humana.
- [C] Pendiente generador culinario e integración remota, no implementados. Inventario expone snapshots versionados y estado de validación para futura integración, sin adoptar el motor antiguo como solución definitiva. Respaldo de cinco archivos existentes verificado en `local-backups/inventory-20261123-110557/manifest.json`.

## 2026-11-23 — Inventario personal: implementación detenida por autorización pendiente
- [U] Solicitado inventario persistente con selección, retirada y favoritos, separado del consumo, ES/EN y aislamiento por cliente/gimnasio. Requiere detenerse y pedir autorización antes de cambiar SQL o contratos backend.
- [C] Contratos revisados: personal-food-service ofrece list/create/resolve; transporte y API del diario no tienen operaciones de inventario ni favoritos. Mis alimentos muestra catálogo y alta personal, sin persistencia de selección. PERSONAL_PANTRY existe como política de uso, no como almacenamiento de inventario.
- [C] Implementación detenida antes de modificar código. Pendiente autorización para SQL candidato local aditivo, contrato/servicio de inventario y composición en vista previa desechable. Propuesta: relación por gimnasio/cliente/alimento con favorito, revisión y retirada sin borrar alimentos ni consumos. Sin aprobación del coach para el propio cliente; autorización autenticada y aislamiento conservados.
- [C] Solo se actualizaron documentos, con respaldo SHA-256 previo en local-backups/inventory-blocked-*. No se ejecutaron pruebas ni se reiniciaron vistas previas. Sin SQL, cambios remotos u operaciones Git. No hay URL de inventario implementado todavía.

## 2026-11-23 — Mi plan: recorrido y objetivos iniciales conectados en UI local
- [C] `pilot-profile-ui.js` muestra primero perfil/objetivos editables, cálculo de Nutrika, objetivos vigentes, estrategia vertical en dos bloques de 14 días y botón a Mis alimentos. Conserva cinco pestañas, diagnóstico de 7 días, tarjetas claras y ES/EN. Peso visible identificado como peso del perfil; no se presenta como última medición del diario.
- [C] La UI invoca PROPOSE y después INITIAL mediante transporte/servicio existentes. Permite confirmar y usar objetivos iniciales sin coach; conserva validación de macros, confirmaciones de ceros, bloqueo por edición de perfil, propuestas obsoletas/bloqueadas y ausencia de sobrescritura cuando ya hay objetivos. Tras guardar solicita refresco a los componentes existentes.
- [C] Mi plan presenta current y targetHistory con macros, versión, origen y fecha efectiva recibidos. Reconoce INITIAL y APPROVED para vincular el objetivo. Nuevos objetivos del coach aparecen al revalidar; no se mutan versiones desde la interfaz.
- [C] 14 pruebas específicas distintas de UI/idioma aprobadas tras corregir un fixture y la actualización de idioma del origen. Verificación HTTP 200 y assets actuales en `http://127.0.0.1:3922/preview/nutrition.html`; instancia PGlite local nueva, sin detener la de 3921. Revisión visual humana pendiente; el navegador integrado no estuvo disponible en la sesión anterior y no se repitió ese intento.
- [C] Pendientes: fase activa e inicio de evaluación no existen en el estado consumido; orientación futura sin fechas/avance inventados. Generador de menús sin integrar. Lectura de recordTargets en Diario/Progreso sigue pendiente y no se modificó. No se ha habilitado este flujo en servicios remotos.
- [C] Respaldo previo de seis archivos con SHA-256 verificado en `local-backups/mi-plan-20261123-101755/manifest.json`. Cambios limitados a dos archivos de UI, una prueba y tres documentos. Sin SQL, backend, servicios, autenticación, permisos, fórmulas, Git ni despliegues.

## 2026-11-21 — Objetivos iniciales e historial implementados en backend candidato
- [C] complex-profile-proposals.sql y adaptación mínima de client-profile-service.cjs permiten INITIAL: el cliente autenticado calcula con Nutrika original y persiste inmediatamente la versión inicial, sin aprobación del coach. Solo alta inicial propia, con scope/membresía activos, sin macros arbitrarios, sin saltar validaciones ni confirmaciones. Repetición idempotente y rechazo de otra inicialización comprobados.
- [C] Ajuste posterior del coach crea la siguiente versión usando el flujo existente. nutrition_state devuelve origen CLIENT_CALCULATOR/COACH, effectiveFrom, recordedAt, revisión, versión anterior y targetHistory. Se conservan las restricciones de aprobación del coach; el autoservicio no permite aprobar ni editar una prescripción posterior.
- [C] Tabla privada nutrition_record_targets captura objetivo por revisión de consumo/peso/hábitos sin modificar registros históricos. Los vínculos y la atribución inicial rechazan sobrescritura. Nuevas revisiones usan objetivos vigentes al guardarse; revisiones anteriores mantienen sus vínculos. Registros previos a la instalación permanecen sin vínculo, y registros guardados sin objetivos mantienen null.
- [C] Prueba exclusiva en PGlite desechable: cuatro casos específicos aprobados (5/5 contando el contenedor del runner), incluyendo rollback completo, reintentos, altas concurrentes, límites/confirmaciones, denegación SQL directa, scope ausente y membresía revocada. No se ejecutaron suites generales ni pruebas remotas.
- [C] Pendiente de interfaz: invocar INITIAL desde Mi plan, presentar origen/estado inicial y usar los vínculos históricos en Diario/Progreso. La vista previa ya abierta no se reinició ni se migró. No se modificaron UI, Supabase, Render, producción, manifiestos de activación ni Git.

## 2026-11-21 — Recorrido principal, avance local
- [C] Vista previa de este avance disponible en `http://127.0.0.1:3018/preview/nutrition.html`, respuesta HTTP 200 verificada. Inicio: `node pilot-backend/server/local-nutrition-preview.cjs 3018`. Se usó otro puerto para conservar el proceso anterior y sus datos ficticios.
- [C] Orden de navegación: Mi plan, Mis alimentos, Mi menú, Diario, Progreso. Mi plan es el inicio sin pestaña guardada; el perfil vacío fuerza esa sección y abre el formulario. El resumen de Hoy se conserva dentro de Progreso.
- [C] Mis alimentos reutiliza catálogo y formulario personal del diario. Diario conserva registro libre, consumidos, restantes y excedidos. Mi menú informa que el generador está pendiente. ES/EN ampliado para las nuevas secciones.
- [C] Vista previa ampliada: mismos servicios de diario, alimentos personales y seguimiento sobre PGlite desechable, catálogo aprobado existente y sesiones ficticias locales. Registro alimentario y peso aparecen en el historial del mismo cliente; destinos de otro gimnasio son rechazados.
- [C] Pendiente: objetivos iniciales utilizables sin coach y lectura de objetivos por vigencia histórica. El contrato SQL actual exige aprobación; se pidió autorización explícita para cambiar únicamente SQL candidato local. No se recibió respuesta al registrar este avance y no se modificó SQL.
- [C] 38 pruebas específicas distintas aprobadas entre navegación (4), diario/UI (21), vista previa HTTP (3) y perfil/UI (10). Revisión visual pendiente: el host del navegador integrado no está disponible. No hubo operaciones de Git ni cambios remotos.

## 2026-11-18 — Mi plan simplificado para cliente
- [C] Cliente: un resumen principal con diagnóstico/propuesta pendiente o macros vigentes exactos y objetivo de la propuesta vinculada a esa asignación. Perfil editable plegado; cuatro tarjetas de orientación, dos bloques de 14 días, y explicaciones futuras plegadas. Sin tablas semanales ni explicaciones técnicas del cálculo en cliente; coach conserva su detalle y editor.
- [C] Conectados realmente: diagnóstico, propuesta pendiente/obsoleta y prescripción aprobada; objetivos bajar grasa, ganar músculo y mantenimiento si hay propuesta vinculada. Si falta vínculo, se pide confirmar el objetivo sin deducirlo del perfil más reciente.
- [C] No hay estado persistido de fase activa ni fecha de inicio de evaluación en el contrato actual. Reverse, déficit, diet break y mantenimiento como fases activas/transiciones siguen pendientes; no se infieren por fecha, objetivo o calorías. La guía de cuatro semanas adapta lenguaje al diagnóstico o al objetivo aprobado conocido, no pretende representar fases clínicas confirmadas ni avance real.
- [C] 10/10 pruebas específicas de UI aprobadas, sin fallos: cuatro tarjetas, bloques de 14 días, estados, ES/EN, macros vigentes intactos, ausencia de tablas en cliente y detalle del coach. Pendiente comprobación visual humana. Sin fórmulas, SQL, historial, seguridad, aprobación o servicios remotos modificados.
- [C] Inicio y URL sin cambios: `node pilot-backend/server/local-nutrition-preview.cjs`, `http://127.0.0.1:3017/preview/nutrition.html`. Sin commit, push o despliegue; sigue apagado por defecto fuera de composición local.

## 2026-11-17 — ES/EN, unidades y tarjetas de fases
- [C] Restaurado selector de idioma existente en la vista local. `pilot-profile-locale.js` amplía `PilotClientI18n.STRINGS` y usa su traducción, preferencia persistida y locale en-US. Perfil, ayudas, revisión, mensajes, estados y entorno local traducidos; no se crea otro sistema de navegación.
- [C] Inglés presenta peso/meta en lb y estatura en campos ft/in. Entradas se convierten a kg/cm antes de guardar; cambiar idioma conserva valores internos exactos si no se editaron y conserva los cambios sin guardar. Macros en gramos y energía en kcal. No cambian cálculos ni persistencia.
- [C] Cliente ve tarjetas con fase inicial, macros exactos, energía, duración estimada y estado; fases futuras desplegables y detalle semanal secundario cerrado. Coach tiene detalle semanal abierto. Línea visual de secuencia sin porcentajes ficticios ni activación por calendario. Solo asignación aprobada identifica prescripción inicial aprobada.
- [C] Conversores L ↔ US fl oz implementados y probados. El seguimiento de agua no está conectado a esta vista previa: no hay entrada/salida de consumo real ni registro simulado; integrar esos conversores en seguimiento queda pendiente. La interfaz explica esta limitación en ES/EN.
- [C] 15 casos específicos distintos aprobados: 2 conversiones/diccionario, 9 UI/consistencia y 4 navegación/integración. Sin fallos de pruebas en esta tarea. Pendiente validación visual humana en navegador/móvil; pruebas de DOM simulado, VM y HTTP local.
- [C] Mismo comando y URL de vista local; botón English/Español en barra superior. Sin SQL, Supabase, Render, commit, push o despliegue. Módulo apagado por defecto; generador de menús continúa sin conectar.

## 2026-11-17 — Integración visual local de perfil y revisión
- [C] Vista previa reutiliza `clientHead`, `clientBar`, `clientAccess`, `clientTabs` y `pilot-client-shell.js` de Twogramms. Abre Mi plan con perfil, objetivos, cálculo, prescripción y revisión del coach. Conserva selector de usuarios ficticios y base local desechable.
- [C] Módulo `pilot-profile-ui.js` incorpora estilos acotados a su contenedor con tokens existentes, formulario adaptable, grupos de perfil/objetivos, guía de cinco niveles de actividad y estados diferenciados por texto/color. Multiplicadores 1.2, 1.375, 1.55, 1.725 y 1.9 intactos; duraciones y frecuencias son referencias descriptivas, no pautas de ejercicio.
- [C] 10 pruebas específicas distintas aprobadas de UI y navegación; incluyen macros aprobados exactos al recargar, revisión invalidable, pestañas y activación apagada por defecto. Pendiente comprobación visual humana en móvil/escritorio; no hubo automatización de navegador real.
- [C] Inicio: `node pilot-backend/server/local-nutrition-preview.cjs`; abrir `http://127.0.0.1:3017/preview/nutrition.html`. Enlaces cliente/coach; Mi plan se abre inicialmente. Reiniciar descarta datos ficticios. Diario y Progreso no conectados en esta vista previa, sin simulación; generador de menús pendiente.
- [C] Sin cambios nutricionales, SQL, seguridad, historial, Supabase o Render; sin commit, push ni despliegue. El módulo sigue deshabilitado por defecto fuera de la composición explícita local.

## 2026-11-17 — Consistencia de la prescripción inicial
- [C] Corregido el adaptador de planificación: la primera semana conserva exactamente proteína, carbohidratos, grasa y energía derivada del candidato o asignación aprobada, para los tres objetivos. Caso comprobado: P 160, C 200, G 63 y 2007 kcal, sin redistribución inicial.
- [C] UI distingue prescripción inicial aprobada, propuesta inicial sin activar y propuestas posteriores. Mantiene visible la prescripción vigente mientras se edita otra propuesta. Pausas, reverse y mantenimiento requieren nueva aprobación; no se activan por calendario.
- [C] 10/10 pruebas relacionadas de planificación y UI/transporte aprobadas, sin fallos. Se conservan motor original, límites, históricos, persistencia y controles existentes. Sin SQL, cambios remotos, commit, push ni despliegue. Pendiente validación visual humana.
- [C] Esta corrección sustituye la descripción anterior de redistribución en todas las semanas: ahora solo aplica a propuestas posteriores; la primera fila es exacta.

## 2026-11-17 — Recálculo de macros del coach
- [C] La edición de proteína, carbohidratos o grasa actualiza inmediatamente la energía derivada, fases y tablas semanales mediante `nutrition-planning.cjs`, que llama al motor original. Los valores inválidos retiran el plan visible y bloquean aprobación; cada edición invalida la revisión preparada.
- [C] La prescripción vigente y los snapshots históricos no cambian al editar. Tras aprobar y recargar, la planificación de la asignación vigente se reconstruye desde los macros realmente asignados. Se conserva el flujo de aprobación atómica existente, sin cambios de SQL ni servicios.
- [C] Límites explícitos: las semanas redistribuyen grasa/carbohidratos según las reglas originales; mantenimiento depende del perfil. El plazo de `calcGoalTimeline` depende de objetivo/pesos y no responde a calorías. Generador de menús y proyección de peso sensible a energía no integrados.
- [C] 12 pruebas específicas distintas aprobadas (planificación 3, UI/transporte 6, preview HTTP 2, cierre de dependencias Docker 1). Un fallo inicial del entorno VM de prueba se corrigió proporcionando `structuredClone`; se repitió únicamente esa prueba. Pendiente comprobación visual humana. Sin cambios remotos, commit ni despliegue.

## 2026-11-17 — Lanzador de validación visual local de Nutrika
- [U] Autorizado mecanismo mínimo de vista previa con datos ficticios y base desechable, sin servicios remotos, commit, push ni despliegue.
- [C] Disponible `node pilot-backend/server/local-nutrition-preview.cjs`; abrir `http://127.0.0.1:3017/preview/nutrition.html`. Selector de cliente y coach ficticios, perfil, objetivos, cálculo, propuesta y aprobación mediante UI, transporte, servicio y SQL existentes.
- [C] PGlite en memoria conserva datos al actualizar el navegador y al cambiar de vista; se descartan al detener el proceso. Escucha solo en 127.0.0.1. Configuración independiente del entorno heredado; CSP sin destinos remotos y rutas de aplicación ajenas bloqueadas.
- [C] Dos pruebas nuevas aprobadas en `local-nutrition-preview.test.cjs`: recorrido HTTP real hasta aprobación y nueva carga, denegación al cliente, bloqueo de acceso externo y cero llamadas remotas; exclusión de Docker y de lanzadores de producción. No se repitieron las 43 pruebas previas. Pendiente comprobación visual humana en navegador.
- [C] No cambió ningún módulo funcional existente ni archivo SQL. La vista previa carga SQL existente únicamente en su base nueva en memoria; Supabase, Render y preproducción permanecen intactos.

## 2026-11-16 ? Recuperaci?n de Nutrika, fase 1 local
- [U] Autorizada implementaci?n local, incluido SQL aditivo como archivo; sin aplicar migraciones a bases existentes, modificar Supabase/Render, commit, push ni despliegue.
- [C] Extra?das las cuatro funciones originales a nutrika/domain/nutrika-calculator.cjs sin modificar nutrika/index.html. Perfil validado, objetivos, propuestas, interfaz cliente/coach y servicios conectados detr?s de activaci?n expl?cita deshabilitada por defecto.
- [C] Perfil y c?lculo no asignan macros. Aprobaci?n del coach asignado reutiliza pilot_save_complex_macros dentro de la misma transacci?n que registra el v?nculo propuesta/asignaci?n. Conserva l?mites, confirmaciones, calor?as derivadas, revisi?n e idempotencia. Planificaci?n semanal informativa; sin cambios autom?ticos ni porcentaje de grasa.
- [C] 43 pruebas distintas aprobadas entre siete archivos espec?ficos y regresiones afectadas; equivalencia con Nutrika en 54 combinaciones. SQL comprobado exclusivamente en PGlite desechable en memoria, incluida reversi?n de asignaci?n ante fallo posterior. Sin pruebas remotas ni validaci?n visual en navegador real.
- [C] Nuevo candidato SQL: pilot-backend/activation-drafts/complex-profile-proposals.sql, fuera del manifiesto de activaci?n existente. Los lanzadores actuales no habilitan nutritionProfiles. Pendientes autorizaci?n espec?fica para migraci?n/grants, habilitaci?n del m?dulo y despliegue en preproducci?n; commit/push tambi?n requieren autorizaci?n.


## Preparación de entrenamiento y Peso y hábitos para preproducción — 2026-11-16
- [U] Autorizados commit y push exclusivamente a `origin/pilot/isolated-activation`, incluidos los nuevos archivos de esta tarea. Sin despliegue.
- [C] Rama verificada y base local/remota coincidente en `c72ab1fffcc7cf0c7e2f55e126d113beb04134dd`. Revisados diez archivos: cuatro de aplicación, `.dockerignore` para incluir el nuevo módulo, dos pruebas y tres documentos de continuidad. Excluidos AGENTS.md, CSV y SQL.
- [C] Sin cambios funcionales en esta preparación; se conservan las 9/9 pruebas específicas aprobadas en la reanudación. Las restricciones anteriores de commit/push describen sesiones previas. Validación visual remota pendiente; no se requiere migración según las pruebas locales.

## Entrenamiento múltiple y apertura de Peso y hábitos — 2026-11-16
- [C] Reanudación tras interrupción: inspección confirmó ambas mejoras completas localmente en `pilot/isolated-activation`. No fue necesario modificar código. Ejecutadas únicamente `training-ui.test.cjs` y `training-persistence.test.cjs`: 9/9 aprobadas; continúa pendiente la validación visual remota.
- [U] Autorizadas ambas mejoras puntuales, sin duración, cambios nutricionales, commit, push ni despliegue.
- [C] Selección múltiple: Fuerza, Cardio, HIIT/funcional, Deportes, Movilidad/recuperación, Otro y No entrené (excluyente). Las actividades se guardan en `values.trainingActivities`; el campo histórico `training` conserva la clasificación fuerza/sin fuerza compatible con el SQL actual. No se reescriben registros anteriores ni se interpreta «sin fuerza» como «no entrené».
- [C] Peso y hábitos muestra carga inmediatamente y dibuja el formulario al recibir el historial; ya no espera también los macros. La comparación nutricional se añade después, con descarte de respuestas obsoletas. La apertura del diálogo ya era inmediata; el temporizador de 350 ms del shell solo enfoca un campo.
- [C] 33 pruebas distintas aprobadas: 32 en la primera ejecución conjunta y una regresión adicional del resumen semanal (8/8 en la segunda ejecución específica de UI). Persistencia y aislamiento comprobados con SQL existente en PGlite local; sin modificar SQL ni servicios remotos.
- [C] Pendiente validación visual y medición de latencia en navegador/preproducción. El historial autorizado sigue siendo necesario antes de editar; no se usa caché de datos para saltar esa verificación.

## Preparación de Progreso para validación — 2026-11-16
- [U] Autorizados commit y push de esta corrección exclusivamente a `origin/pilot/isolated-activation`; sin despliegue.
- [C] Rama comprobada; base local y remota coinciden en `c7e22e5ed4fc0dbf743f40c16c94e2a7373693ce`. Alcance revisado: cuatro archivos de aplicación, tres de pruebas (incluido el nuevo transporte) y tres documentos de continuidad. AGENTS.md, CSV y SQL quedan excluidos.
- [C] Sin cambios funcionales durante la preparación; se conservan las 59/59 pruebas aprobadas. Las menciones «sin commit/push» siguientes corresponden a la implementación previa a esta autorización. Sigue pendiente validación real en preproducción.

## Progreso — corrección local 2026-11-16
- [U] Progreso vacío en preproducción con sesión autorizada y Alimentación operativa; autorizada corrección mínima local, sin commit, push ni despliegue.
- [C] Historial envía únicamente gimnasio, cliente y fechas; guardados filtran campos por tipo (peso/hábitos), excluyendo `label`. Se mantiene la comprobación de sesión y se comprueba también después de leer el JSON.
- [C] Instancias independientes de macros para resumen de inicio/Progreso, formulario y detalle semanal. Progreso muestra carga, error y reintento, incluida la resolución inicial del cliente; logout y respuestas obsoletas no restauran vistas.
- [C] 59/59 pruebas específicas aprobadas (18 regresiones nuevas). Formulario, gráfica y reglas nutricionales conservados. Sin cambios en Supabase, Render ni producción.
- [C] Pendiente validación visual y de persistencia con sesión real en preproducción; las pruebas usaron datos sintéticos y transportes simulados/locales. No se implementaron mediciones corporales.

## Preparación para validación en Render — 2026-11-16
- [U] Autorizados commit de los siete archivos de esta corrección y push exclusivamente a `pilot/isolated-activation`; despliegue todavía no autorizado.
- [C] Revisión del diff: únicamente dos archivos de UI, dos archivos de pruebas y los tres documentos de continuidad. Los archivos sin seguimiento quedan excluidos. Antes del commit, la rama remota apunta a `50f25726e0269b5f6f2448eec962154fb4344a86`, base local de la corrección.
- [C] Se conservan los resultados 34/34 de la sesión de implementación; no se modificó código ni se repitieron pruebas durante la preparación. Sigue pendiente la validación visual tras un despliegue autorizado por separado.
- [C] Las menciones «sin commit/push» del apartado siguiente describen la sesión de implementación previa a esta autorización.

## 2026-11-16 — Alimentación durante la revalidación
- [C] Corrección local sin commit: el diario conserva contenido y fecha seleccionada, con interacción bloqueada, durante la verificación de sesión y la descarga. Sustituye el DOM tras comprobar usuario, cliente y gimnasio; rechazo, error o logout limpian la vista. Las respuestas obsoletas no restauran contenido.
- [C] 34/34 pruebas específicas de `complex-auth-ui.test.cjs` y `client-food-ui.test.cjs`, incluidas 13 regresiones nuevas. No se ejecutaron pruebas remotas ni se modificaron Supabase o Render; sin commit, push ni despliegue.
- [C] Pendiente validación visual en navegador real. La carga inicial con F5 no conserva contenido previo. El resumen de inicio conserva su última lectura durante una revalidación; el diario sí actualiza sus datos y resumen nutricional.
- [C] La corrección anterior del login ya está en el commit local `50f2572`; las referencias inferiores a aquella corrección como «sin commit» son históricas.

## Corrección local pendiente de revisión — parpadeo de autenticación
- [U] Al recuperar foco reaparece el login brevemente y vuelve Alimentación sin introducir credenciales.
- [C] `pilot-auth-ui.js` conserva la vista autorizada durante revalidaciones de foco, visibilidad y renovación de token; bloquea interacción con `inert`, incluidos los diálogos. Un rechazo o cierre de sesión oculta y limpia la vista.
- [C] 83 pruebas específicas pasan, incluidas 10 regresiones nuevas de revalidación, rechazo y respuestas tardías tras logout. Sin commit ni despliegue; pendiente comprobación visual en navegador. La carga inicial con F5 no se ha modificado.

Última actualización: 2026-11-14. Leer este archivo, `DECISIONES.md` e
`HISTORIAL_TECNICO.md` antes de proponer acciones; actualizarlos al cerrar cada
sesión solo con resultados comprobados.

Convención de evidencia:
- **[C]** Comprobado en código, git o pruebas locales ejecutadas.
- **[U]** Informado por el usuario; no verificable desde el repositorio.
- **[H]** Hipótesis pendiente de confirmar.

No registrar aquí contraseñas, tokens, claves, correos ni identificadores de
personas reales.

## 1. Repositorio

| Dato | Valor |
|---|---|
| Rama de trabajo | `pilot/isolated-activation` [C] |
| Remoto | `origin` → `github.com/ozielenriquez54/ozielenriquez54.github.io` [C] |
| Último commit enviado | `b707b58` (2026-11-14) — archivos de continuidad; presente en `origin/pilot/isolated-activation` [C] |
| Commit local sin enviar | `CLAUDE.md` con las reglas de continuidad (2026-11-14) [C] |
| Último cambio funcional | `e0a9aba` (2026-11-13) — mensajes de error de recuperación [C] |
| Commit anterior | `d157bdd` (2026-11-12) — activación aislada y experiencia del cliente [C] |
| Base de la rama | `7e46479`, igual que `origin/preprod-docker-test` [C] |
| `main` remoto | `2912afa` [C] |
| Sin seguimiento (no versionar) | `Supabase Snippet Untitled query (1).csv`, `verificacion-piloto.sql` [C] |

## 2. Proyectos Supabase que aparecen en el código [C]

| Ref | Uso según el código |
|---|---|
| `skwjntfknzakhcjlxlnh` | Nutrika original (`nutrika/index.html`, `coach.html`). |
| `otswebncqidqthqplztj` | Proyecto compartido por defecto del piloto (`pilot-config.cjs`, "producción"). |
| `fadbkbdbpuoekolfcbjm` | twogramms-test, proyecto aislado de pruebas (`isolated-pilot.cjs`). |

## 3. Despliegue

- Servicio Render `twogramms-preprod-test`, plan Free (sin Shell) [U].
- Repositorio conectado: el de la sección 1; rama configurada:
  `pilot/isolated-activation`; Auto-Deploy OFF [U].
- `Dockerfile` (`pilot-backend/deployment/Dockerfile`) arranca por defecto
  `node server/render-readonly.cjs` (solo lectura) [C]. El modo escritura exige
  Docker Command `node server/isolated-pilot.cjs` [C]. Si está configurado así: [U]
  (el HTTP 400, y no 503, de los endpoints del diario indica que el servicio de
  diario está activo [C por código: en solo lectura la ruta responde 503 `DIARY_DISABLED`]).
- Variables de Render cargadas y servicio "Live" [U]. Valores no verificables aquí.
- `isolated-pilot.cjs` exige origen `https://twogramms-preprod-test.onrender.com`
  y proyecto `fadbkbdbpuoekolfcbjm` [C].

## 4. Base de datos twogramms-test

- Instalados: 005, `complex-macros.sql`, `complex-diary.sql`,
  `complex-tracking.sql`, `complex-personal-foods.sql`; verificación 18/18 OK [U].
- Los 7 SQL del repositorio coinciden con `isolated-sql-manifest.json` (SHA-256) [C].
- Datos de prueba: 1 gimnasio, 2 membresías, 1 cliente, 1 asignación coach-cliente [U].
- Cliente de prueba: membresía activa, rol `CLIENT`, `scope_cliente = true`,
  `pilot_diary_server.rolcanlogin = true` [U].

## 5. Funciona

- Autenticación y sesión autorizada en Render [U].
- Redirección de recuperación a `/auth/callback.html` [U].
- Pruebas locales de los archivos tocados en las últimas sesiones: 83/83 de
  autenticación y recuperación; 30/30 y 36/36 de cliente, Render e
  isolated [C, ejecutadas 2026-11-12/13].
- Vista previa local sintética: `PILOT_LOCAL_PREVIEW=1`,
  `/preview/client-home.html` [C].

## 6. Problemas abiertos

### P1 — Diario, alimentos e historial devuelven HTTP 400 en Render
- Respuesta: `DIARY_REQUEST_REJECTED_OR_RESULT_UNKNOWN` [U]. Se genera en
  `pilot-backend/server/diary-http.cjs:23` y en `pilot-tracking-http.cjs:21`, que
  descartan el error real sin registrarlo [C].
- Prueba local con la misma configuración (`twogramms-db-check.cjs`):
  `28P01 password authentication failed for user "pilot_diary_server"` [U],
  tanto por Session Pooler como por conexión directa [U]. La contraseña local
  tiene 32 caracteres [U].
- El algoritmo del verificador SCRAM coincide byte a byte con el de PostgreSQL
  (PGlite, contraseña sintética) [C].
- `loadPostgresConfig` envía usuario y contraseña sin transformarlos [C].
- Pendiente: el resultado de la comprobación de configuración efectiva (host,
  puerto, usuario, longitud), propuesta el 2026-11-13, no se ha recibido.
- Hipótesis abiertas:
  - [H1] El `ALTER ROLE … PASSWORD` se ejecutó en el editor SQL de otro proyecto
    Supabase (el código usa tres refs; sección 2).
  - [H2] El valor pegado en el editor SQL o en la ventana local no es el generado.
  - [H3] Caché de credenciales del pooler compartido. Por sí sola no explica el
    28P01 por conexión directa [C: documentación de Supabase].

### P2 — Recuperación de contraseña
- Error previo «No se pudo verificar la recuperación…» [U]. Causa probable:
  verificador PKCE ausente (enlace abierto en otro navegador) o enlace de una
  solicitud anterior [H]; sin evidencia de red recibida.
- Bloqueo de nuevas solicitudes tras varios intentos [U]; probablemente HTTP 429
  del límite de correos de Supabase [H].
- Mitigado en código: `e0a9aba` muestra mensajes específicos (`RATE_LIMITED`,
  `LINK_OTHER_BROWSER`, `LINK_SUPERSEDED`) [C]. No consta que esté desplegado.
- Propuesto, sin aplicar: plantilla de correo con
  `{{ .RedirectTo }}#token_hash={{ .TokenHash }}&type=recovery`.

## 7. Siguiente paso pendiente
Ejecutar la comprobación de configuración efectiva (sin autenticar) y, si es
correcta, confirmar en qué proyecto Supabase se aplicó el `ALTER ROLE` (H1),
antes de cualquier nuevo cambio de contraseña.

## 8. Archivos temporales fuera del repositorio [C]
- `%TEMP%\twogramms-db-check.cjs`: diagnóstico de solo lectura (conexión +
  `diary_state` con ROLLBACK).
- `%TEMP%\twogramms-pg-password.cjs`: generador de contraseña y verificador
  SCRAM; no guarda nada.
