# Decisiones — Twogramms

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
- [C] Paquete limitado a pilot-reviews.js, la prueba específica y tres entradas de continuidad. Reutiliza cuatro pruebas aprobadas, sin repetirlas; no incluye diagnósticos ajenos. Ejecutar --publicar hace commit/push verificados, nunca despliegue automático.
- [U] Corregir explicación del botón y consulta del historial sin adelantar fechas ni alterar registros; preparar paquete solo para piloto.
- [C] Historial usa read, la evaluación usa preview. No relajar el periodo de 14 días, solapamientos ni validación del servidor. Avisos locales orientativos; un rechazo remoto conserva un mensaje de consulta fallida sin atribuirlo falsamente a fechas futuras.
- [C] Mantener Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot. Reversión a 0753e8409584d726a688ee9b80dc2cf4dee8d223, sin modificar datos al revertir código.

## 2026-12-19 - Redondeo uniforme Diario y Progreso
- [C] Publicar únicamente pilot-diary-ui.js, el caso nuevo en pilot-units.test.cjs y las tres entradas de continuidad del redondeo. Ejecutor normal con verificación de origen/base/árbol y reintento idempotente; no despliega ni modifica Auto-Deploy.
- [U] Solicitado corregir la presentación y preparar publicación exclusiva al piloto, sin cambiar históricos. [C] Se usa el formato local existente directamente sobre macros almacenados, como Progreso, sin redondeo previo con toFixed. Subtotales solo de interfaz conservan precisión hasta presentar el resultado. No se recalculan kcal de alimentos ni se corrigen datos ficticios.
- [C] Mantener Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot. Base/reversión: 4c623299824743a41f8d963c481178854d79f7e9. No modificar producción, permisos, SQL o consumos.

## 2026-12-19 - Paquete de fecha de Progreso
- [U] Solicitado preparar paquete y comando para publicar solo en el piloto. [C] Base y reversión 235128945bbe234d3198139945c32b403cdb98ae; siete rutas limitadas al selector, traducciones, navegación, prueba y continuidad. Se preservan las mejoras anteriores, incluida la presentación de macros por alimento.
- [C] Ejecutor con verificación local por defecto; --publicar crea commit y push normal únicamente tras verificar origen, base remota, árbol y ausencia de cambios ajenos. Reintentos reutilizan el commit exacto. No despliega ni modifica configuración de Render. Mantener Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot.


## 2026-12-19 - Navegación temporal en Progreso
- [U] Solicitada selección de fecha para consultar días anteriores. [C] Se reutilizan history, targetForRecord y los formularios existentes. La fecha consultada es distinta de hoy: un día histórico sin vínculo no recibe la prescripción actual. El resumen semanal indica fechas concretas. Seleccionar fecha es solo lectura y no cambia el menú ni consumos.
- [C] Navegación limitada hasta hoy; fecha y detalles abiertos conservados en refresco del mismo ámbito. Cambio de cliente/gimnasio y cierre de sesión reinician la vista. Sin almacenamiento de preferencias entre usuarios.

## 2026-12-18 - Macros por alimento registrado
- [C] El desglose por alimento usa nutritionSnapshot de la entrada, con máximo un decimal visible, etiquetas ES/EN y gramos. No recalcula desde el catálogo actual ni altera datos históricos. La pantalla de edición muestra los valores de la cantidad ya guardada. [H] Simplificación del selector de preparación y lector de códigos de barras siguen pendientes, sin implementación en esta corrección.


## 2026-12-18 - Desayunos utilizables
- [C] Reutilizar chooseWeekly para ajustar porciones de las cuatro comidas antes de excluir una receta completa. Conservar alimentos, recetas, límites de porción, tolerancia diaria y versiones. Actualizar opciones sigue siendo explícito y conserva elecciones previas. El cliente no ve tarjetas pendientes sin acción. [H] El inventario exacto remoto no se ha leído.

## 2026-12-18 - Menú por prescripción y revisión del coach
- [U] El coach aprueba todas las asignaciones. Se sustituye la activación inicial autónoma en la aplicación y se conservan versiones anteriores. [C] Propuesta sobre peso objetivo obligatorio con puntos medios 1.9/1.7 g/kg, sin cambiar gasto ni edición manual. Reverse usa la transición existente a petición del coach, compara medias semanales y cumplimiento de días evaluables con sus metas históricas. Si falta una media, faltan días evaluables, sube el peso medio o algún día evaluable queda fuera, propone mantener. Sin asignación por calendario. Se conserva el contrato de versión del motor requerido por SQL.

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
- [C] Peso e hidratación en kg/L o lb/fl oz estadounidenses según idioma. Los alimentos conservan su unidad base y admiten g/oz o ml/fl oz por dimensión. Sin inferir volumen a partir de peso. Preferencia local por cuenta, gimnasio y cliente. El valor métrico original se conserva al cambiar la presentación. Macros en gramos, energía en kcal, sin modificar reglas ni migraciones.

## 2026-12-15 — Correcciones conjuntas del piloto
- [C] La revalidación comprueba sesión y destinos antes de liberar respuestas pendientes. Conserva las vistas con el mismo alcance y las limpia si cambia. Meta del perfil separada de mediciones, adherencia sobre días evaluables y redondeo solo de presentación. Alta con COACH activo del mismo gimnasio, con comprobación existente del servidor. Se usan nombres autorizados y etiquetas alternativas en su ausencia. Sin cambios de permisos ni nutrición.

## 2026-12-15 — Apertura de Mi menú
- [C] La pestaña y su restauración consultan con readOnly y sin choices. Solo la acción explícita genera. Una semana incompatible se conserva sin ofrecerla como vigente. Un error ofrece reintento de lectura.

## 2026-12-15 — Retiro confirmado en Mis alimentos
- [C] Mantener la confirmación solo para la misma sesión, cliente, gimnasio y revisiones confirmadas. Esperar el envío en curso, consultar y continuar únicamente con retiros sin enviar. Ante resultado incierto o una revisión distinta, detenerse. Conservar catálogo, historial y controles de la vista.

## 2026-12-15 — Mis alimentos durante la revalidación
- [C] Conservar controles y selecciones solo para la misma sesión, gimnasio y cliente autorizados. Separar altas y retiros, confirmar los retiros mostrando sus nombres, mantener las escrituras individuales con revisión y reconciliar los pendientes tras interrupción. Sin cambios en nutrición, Diario ni Mi menú.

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

## 2026-12-08 — Separar revalidación del borrado de Mi plan
- [C] Revalidar el mismo actor/scope suspende interacción y conserva borrador en DOM/memoria; logout, cambio de usuario/cliente y rechazo vigente de acceso limpian la vista. No persistir borradores en almacenamiento del navegador ni documentos.
- [C] Conservar contrato síncrono newId al componer modelos; no adaptar backend, reglas, validaciones ni permisos al identificador erróneo. La prueba reproduce operationId vacío y rechazo previo a escritura.
- [C] Resultado incierto no habilita reenvío automático: conservar borrador y exigir consulta explícita de estado; las lecturas caducadas por revalidación no limpian una vista posterior. Una diferencia del estado remoto no sobrescribe automáticamente un borrador editado; control de revisión existente permanece.
- [U] No nuevas escrituras remotas antes de confirmar persistencia anterior. Solicitada consulta manual Consultar estado, compartiendo solo presencia/revisión, sin valores personales. Corrección solo local, sin commit/push/despliegue.
- [H] Los problemas comparten revalidación/composición y un guardado puede descartarse visualmente al invalidarse; el defecto independiente de newId también explica rechazo del guardado. Causa exacta del intento remoto y persistencia pendientes de lectura, no inferidas del texto genérico.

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

## 2026-12-07 — Corregir el alias, conservar la comparación estricta
- [U] Aplicación suspendida para diagnosticar DEPENDENCY_COLUMNS_CHANGED; no reintentar migraciones.
- [C] PostgreSQL interpreta NOTNULL como operador; usar attnotnull AS "notnull" conserva el booleano real y el nombre de campo esperado. No cambiar comparador, valores esperados, esquema remoto ni cuatro SQL para hacer pasar el control.
- [C] Regresión específica contra metadatos del esquema aprobado en PostgreSQL aislado: igualdad tras corregir alias y desigualdad ante columna anulable. Solo 1/1 prueba nueva, sin repetir suites aprobadas.
- [C] Distinguir reproducción local de observación remota: JSON aportado informa fallo/rollback, pero no incluye columnas remotas; acceso Docker rechazado y catálogo remoto no consultado.
- [H] Verificación siguiente limitada a lectura de columnas remotas; aplicación permanece detenida.

## 2026-12-07 — Entrada privada y aplicación transaccional sin nueva exportación
- [U] Mantener la autorización de las cuatro migraciones; preparar ejecutor específico y bloque PowerShell privado, sin solicitar secretos por chat ni escribirlos en archivos/argumentos.
- [C] Ejecutor usa pg existente y CA pública para conexión TLS al Session Pooler fijo; no ejecuta el script de respaldo. Solo inspecciona offline el esquema del archivo aprobado mediante pg_restore. No conecta ni modifica contenedores, bases restauradas o base recuperada.
- [C] Detenerse ante diferencias del manifiesto, respaldo, destino, dependencias o candidatos preexistentes. Adquirir locks de tablas del piloto dentro de una sola transacción y verificar registros/permisos antes del único COMMIT. Quitar únicamente los delimitadores transaccionales externos en memoria, como en el ensayo aprobado; conservar archivos SQL originales.
- [C] Emitir exclusivamente JSON agregado con estado, etapa y motivo sanitizado; no guardar reportes automáticamente ni imprimir errores SQL originales. Si se pierde la respuesta al COMMIT, declarar resultado incierto y no reintentar automáticamente. Autorización no incluye ampliar permisos o resolver discrepancias alterando SQL.
- [H] Aplicación y verificaciones remotas aún pendientes de ejecución manual; pruebas del ejecutor con dobles no acreditan resultados remotos.

## 2026-12-06 — Aplicación autorizada; detenida por falta de acceso protegido
- [U] Autorizada exclusivamente la aplicación de las cuatro migraciones existentes de remote-integration-20261201 a fadbkbdbpuoekolfcbjm, en una transacción, con parada al primer error y comprobación previa al commit de conservación y permisos. Reutilizar respaldo aprobado; no modificar SQL ni ampliar permisos. Excluidos producción, 3929, base recuperada, Render, commit/push y despliegue.
- [C] Manifiesto apunta al proyecto autorizado y contiene exactamente cuatro archivos; sus cuatro SHA-256 coinciden. Archivos SQL y manifiesto intactos. Verificación solicitada para esta aplicación; sin repetir pruebas funcionales.
- [C] Respaldo aprobado presente: database.dump de 526811 bytes, roles.sql de 6210 bytes e informe de restauración. Informe de comparación existente PASSED_LOCAL_RESTORE_DATA_COMPARISON: 57 tablas, 334 filas y tres secuencias. No reexportado ni restaurado nuevamente; no accedidas bases locales.
- [C] Sin conector Supabase disponible en las herramientas de esta sesión. Comprobada únicamente presencia, sin revelar valores: variables PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/PGPASSFILE/PGSERVICE/PGSERVICEFILE/DATABASE_URL/PILOT_DATABASE_URL/PILOT_DB_PASSWORD ausentes, al igual que pgpass.conf y .pg_service.conf en ubicación estándar APPDATA/postgresql.
- [C] Detención antes de conectar: cero SQL remoto y cero migraciones aplicadas. Destino efectivo, dependencias actuales, conservación y permisos remotos no verificados. No se intentó autenticación sin credencial ni se repitieron pruebas TLS fallidas. Primera salida de comprobaciones PowerShell ocultó campos por formato tabular; se emitió JSON para obtener resultados legibles, sin discrepancias.
- [H] Requisito mínimo para reanudar: acceso PostgreSQL administrativo al proyecto autorizado mediante canal local protegido, con secreto solo en memoria/entrada privada, nunca por chat ni guardado. Después verificar destino y dependencias antes de cualquier escritura; la autorización de estas cuatro migraciones permanece vigente.


## 2026-12-06 — Separar autorización de migración y despliegue
- [C] Configuración Render identificada por capturas: conservar commit 6b8687f y comando actual como referencia; Auto-Deploy permanece Off. Rollback visible no equivale a recuperación operativa probada.
- [C] Solicitud siguiente limitada a cuatro migraciones existentes en Supabase de prueba, condicionada a verificación previa del destino/dependencias y conservación de datos. AGENTS.md apartado 8 exige autorización específica antes de modificar Supabase/SQL. Publicación/despliegue no incluidos.

## 2026-12-06 — Candidato construido y flujo delegado al usuario
- [U] Usuario solicita minimizar tokens y recibir instrucciones breves para ejecutar en Codex y devolver resultados.
- [C] Imagen local twogramms-nutrition-candidate:20261206 construida; prueba de empaquetado aprobada con módulos disponibles, usuario no root, credenciales ficticias y contenedor sin red/puertos. No publicada ni desplegada.
- [C] Cuatro migraciones aplicadas bajo SET LOCAL ROLE postgres en copia completa con permisos originales, sin grants suplementarios; ROLLBACK completado y cero tablas candidatas restantes. Primer intento no llegó a SQL por BOM del manifiesto; corregida lectura en memoria, archivo intacto.
- [C] Panel Render del navegador integrado exige inicio de sesión. Versión desplegada/rollback concreto pendientes de verificar; no autorización de aplicación remota ni commit/push.
- [H] Próxima instrucción breve para Codex: consultar únicamente versión/commit y comando actuales de twogramms-preprod-test en Render, sin cambios ni lectura de secretos. No repetir comprobaciones locales.

## 2026-12-06 — Recuperar identidad bootstrap sin alterar permisos
- [C] Resolver GRANTED BY usando identidad bootstrap supabase_admin en cluster nuevo, no reescribiendo otorgantes ni ampliando permisos. Única exclusión en flujo: CREATE ROLE ya ejecutado por initdb; atributos y concesiones originales aplicados íntegros.
- [C] Restauración local y comparación exacta de filas/secuencias aprobadas. Esta evidencia valida el archivo recibido, no el estado remoto posterior ni Storage/configuración externa. No extrapolar a seguridad Auth remota.

## 2026-12-06 — Conservar respaldo y detener restauración en permisos
- [C] Ensayo sobre contenedor independiente sin red/puertos; no restaurar encima de contenedores ni bases existentes. Exportación y roles originales se conservan sin modificaciones.
- [C] Ante fallo al restaurar GRANT como supabase_admin, detenerse y conservar informe; no eliminar permisos, políticas o extensiones para forzar resultado. El respaldo exportado aún no tiene restauración validada.

## 2026-12-06 — Reintento de respaldo tras evidencia TLS nueva
- [C] Resuelta la condición previa TLS con certificado específico. Procede el bloque manual existente, manteniendo contraseña fuera del chat y de archivos. No declarar respaldo aprobado antes de exportación y restauración verificadas.

## 2026-12-06 — Certificado específico sin confianza global
- [C] Usar exclusivamente la CA pública proporcionada para cada proceso de exportación; no modificar almacén global de confianza ni configuración del servidor. Mantener verify-full y validación de nombre de host.
- [C] No pedir otra entrada de contraseña hasta comprobar TLS; detenerse ante motor Docker no disponible, sin reiniciar servidores ni bases protegidas.

## 2026-12-04 — Mantener validación TLS
- [C] No sustituir verify-full por require ni deshabilitar SSL. Obtener certificado CA del proyecto desde panel oficial; no confiar automáticamente en certificados capturados del servidor.

## 2026-12-04 — Entrada privada y alcance del respaldo
- [C] Un único bloque manual carga el script preparado y solicita contraseña mediante Read-Host seguro; no cambiar política de ejecución ni solicitar secretos en chat. No guardar contraseña ni añadirla a argumentos Docker.
- [C] Exportar archivo lógico custom y roles sin passwords. No certificar copia completa del servicio: objetos Storage y configuración externa/Auth no quedan cubiertos. Restauración local independiente pendiente tras exportación satisfactoria.

## 2026-12-04 — Respaldo manual sin plan de pago
- [U] Sin contratación de plan de pago. Autorizada preparación/obtención de respaldo manual del proyecto de prueba, sin escrituras remotas.
- [C] Reutilizar pg_dump instalado; no cambiar contraseña, permisos ni intentar conexiones con credenciales supuestas. Obtener parámetros no secretos del panel Connect; respaldo aún no ejecutado. Un respaldo lógico no cubre por sí solo archivos Storage ni configuración externa de Auth.

## 2026-12-04 — Continuar verificación sin aplicación prematura
- [C] Verificación pública acotada no sustituye identidad de conexión efectiva ni respaldo. Mantener paquete sin aplicar hasta cerrar esas condiciones; pedir únicamente acceso al panel para continuar revisión, no interpretación técnica del documento al usuario.

## 2026-12-04 — Activación explícita y requisitos de entrega
- [C] Usar --nutrition-pilot únicamente en el servicio aislado, después de migración autorizada. Reutilizar composición, cuatro migraciones y plantilla existentes; rechazar opciones CLI desconocidas. No activar por defecto ni modificar SQL.
- [C] ACTIVACION_PILOTO.md define aceptación remota y recuperación conservando datos. La preparación no autoriza escrituras/despliegue ni sustituye respaldo completo. No declarar piloto listo por pasar pruebas locales.

## 2026-12-04 — Preparar conexión sin activación implícita
- [C] Reutilizar servicios existentes mediante opción explícita nutritionPilot en prepareIsolatedPilot; exigir booleano y conservar false por defecto. No cambiar SQL, permisos, producción ni servidor 3929.
- [C] Prueba nueva limitada a composición del candidato; no repetir suites nutricionales ni ensayo de migraciones aprobados. Activación remota sigue pendiente y separada.

## 2026-12-03 — Siguiente paso local: conexiones independientes
- [U] Continuar con el siguiente paso pendiente.
- [C] Cerrada la brecha de persistencia confirmada y concurrencia física del adaptador, usando base adicional en el contenedor de ensayo; no repetir la matriz funcional/RLS ya aprobada ni habilitar remoto.
- [C] Reutilizar las cuatro migraciones y generador existentes únicamente para preparar esa base. Conservar la base de validación original y retener el nuevo ensayo sin DROP/DELETE. Rol servidor local sin login/superusuario/BYPASSRLS; preparación administrativa separada de conexiones de servicio con session authorization limitada.
- [C] No extrapolar la prueba de reconexión de base de datos a sesiones de Supabase Auth, persistencia tras reinicio físico o reversión de un despliegue real. Esos límites quedan explícitos antes de cualquier etapa remota.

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

## 2026-12-01 — Adaptador optativo y ensayo sobre restauración existente
- [U] Retomar adaptador y cuatro migraciones sobre restauración manual existente; si Codex no puede acceder, entregar un único bloque PowerShell. Mantener todo local y no repetir pruebas/hashes/restauración.
- [C] Reutilizar weeklyMenuHandler y generador/selector existentes; añadir puerto de almacenamiento SQL y opción weeklyMenus desactivada por defecto. No sustituir contratos nutricionales ni activar automáticamente el lanzador aislado. JSONB requiere comparación canónica, no comparación del orden de claves.
- [C] Selecciones SQL exigen baseRevision conocida por la vista; rechazar conflicto en lugar de sobrescribir opciones de otra sesión. Conservar operationId/payload para reintento explícito en el adaptador; recargar snapshot idéntico no añade versión. No modificar Diario desde el selector.
- [C] Ensayo manual en destino fijo local: cuatro cuerpos SQL bajo una transacción exterior, fallo forzado/rollback del paquete, casos de integración y rollback final de toda la ejecución. No deja instalación permanente ni registros de prueba. No usar DROP/DELETE para revertir.
- [C] Por exportación sin todos los permisos, los roles faltantes y grants mínimos del ensayo se declaran complementos locales temporales, no reproducción certificada de ACL remotas. Prueba RLS separada de ACL en savepoint; no eliminar políticas ni desactivar RLS. Identidades ficticias verificadas en memoria no certifican Supabase Auth.

## 2026-12-01 — Detención por acceso a Docker
- [U] Reutilizar paquete y exportación ya verificados, no repetir integridad/auditorías y detenerse ante otro impedimento.
- [C] La disponibilidad del motor comunicada por el usuario no equivale a acceso desde la sesión del agente. Ante denegación de la API Docker se detuvo el trabajo, sin modificar ACL, configuración o políticas para sortearla y sin usar una restauración parcial como sustituto.
- [C] Reanudar desde la selección de imagen/contenedor cuando esta sesión tenga acceso autorizado a Docker; conservar la evidencia de integridad previa y el alcance exclusivamente local.

## 2026-12-01 — Alcance de la exportación de esquema
- [U] Ensayar exclusivamente en restauración local independiente usando exportación de esquema aportada, sin registros ni todos los permisos; preservar Supabase, producción, 3929 y base recuperada.
- [C] Registrar procedencia como aportada por el usuario y SHA-256 como calculado localmente. No afirmar autenticidad remota ni respaldo completo. Preservar bytes originales y registrar cualquier adaptación de restauración.
- [C] Primer runner elimina únicamente directivas cliente psql restrict/unrestrict para PGlite, conservando SQL del servidor y ejecutándolo en transacción. Al faltar extensión, rollback completo; no sustituir funciones/políticas por dobles ni saltarse objetos para acreditar compatibilidad.
- [C] Runner nativo conserva el dump íntegro y se limita a un clúster nuevo en localhost con directorio propio; su ejecución fue bloqueada por política PowerShell. No se alteró esa política. Adaptador y ensayos del paquete siguen pendientes de restauración satisfactoria; no hay autorización ni acción remota derivada de este trabajo.

## 2026-12-01 — No sustituir restauración del piloto por demo
- [U] Si falta una restauración adecuada para el ensayo integral, informar del impedimento sin improvisar; mantener remoto en solo lectura y preservar 3929/base recuperada.
- [C] Snapshot local con SHA-256 correcto prueba integridad del archivo de demo, no equivalencia con el esquema remoto. No utilizar transfer-3927 ni la base recuperada como sustitutos acreditados del piloto; no reconstruir otro fixture para declarar satisfecho el ensayo solicitado.
- [C] Trabajo detenido antes del adaptador y las migraciones por esa precondición. Ensayo reducido previo sigue siendo evidencia local únicamente; validación integral con dos gimnasios y comprobaciones con Auth real permanecen pendientes. No autoriza aplicación remota.

## 2026-12-01 — Preparación local y acceso remoto de solo lectura
- [U] Autorizada preparación local de migraciones incrementales, respaldo, reversión/RLS y validación ficticia para cuatro módulos; no ejecución remota, producción, reconstrucción funcional ni repetición de pruebas aprobadas. Preservar 3929 y base recuperada.
- [C] Reutilizados candidatos SQL de perfiles/historial, inventario y revisiones por copia byte a byte. Añadido solo contrato nuevo de snapshots semanales; pendiente adaptador al generador/selector existente. Sin ampliar grants del navegador ni cambiar políticas del Diario.
- [C] Tablas nuevas privadas con RLS forzado y denegación predeterminada; funciones de servicio con autorización explícita y EXECUTE solo del rol servidor. Backend debe verificar Auth antes de suministrar actor; RLS por sí solo no certifica las funciones SECURITY DEFINER.
- [C] Reversión preparada como rollback transaccional antes de commit o retirada de composición nueva después, conservando datos. No DROP ni backfill histórico inventado; respaldo debe restaurarse en destino desechable antes de cualquier futura aplicación. Paquete no conectado a despliegue ni manifiesto histórico.

## 2026-11-30 — Condición previa para integración remota
- [U] Autoriza integrar los cuatro módulos nutricionales con el entorno aislado y datos ficticios, conservando arquitectura, seguridad y reglas; prohíbe modificar producción, 3929 o base recuperada y exige detenerse si no se verifica aislamiento.
- [C] Un nombre de preproducción y los controles del lanzador local no se consideran prueba del estado remoto actual. Sin acceso autenticado confirmado, se detuvo la integración antes de escrituras; no se habilitaron opciones ni ejecutaron migraciones, altas, cambios de permisos o despliegues.
- [C] No afirmar aislamiento RLS, persistencia real ni módulos conectados basándose en las pruebas locales previas. Siguiente requisito: acceso autenticado y verificación del entorno aislado. Descubierto plugin Supabase disponible, no instalado; sugerencia no equivale a instalación/conexión.

## 2026-11-30 — Intercambiabilidad y continuidad visual en Mi menú
- [U] Ajustar cantidades al cambiar opciones para mantener kcal y P/C/G dentro de ±10 %, conservar scroll/orden/detalles y actualizar sin reconstruir la interfaz; comprobar las 81 combinaciones y preservar Diario, 3929 y base recuperada.
- [C] Reutilizar el fitter y el recetario existentes, sin cambiar nutrientes ni conversiones. Mantener alternativas/IDs/orden originales y separar cantidades calculadas en selected. Cada petición parte de las alternativas base y de referencias culinarias originales, evitando dependencia del recorrido de clicks o crecimiento de cantidades por recargas.
- [C] Puede ajustar las cantidades de las cuatro comidas, sin sustituir las recetas elegidas. Rango discreto 0.5–2 veces referencia, pasos de 0.25 del factor, redondeo a gramos enteros o cuartos de pieza; verduras sin pesar intactas. La búsqueda se limita a ocho mejoras de una receta y no garantiza solución global para cualquier combinación/prescripción.
- [C] Sustituida la decisión de READY fuera de tolerancia: combinación no resuelta se guarda con SELECTION_UNRESOLVED, mensaje explícito de no aprobada y selección habilitada; no ofrece el botón de consumo de esa combinación. Se puede volver a cambiar opciones. Sin ajuste automático de consumos existentes.
- [C] Actualizar únicamente nodos afectados de la vista semanal al elegir; mantener detalles, tarjetas y scroll. Si cambian insumos/estructura o se invalida sesión, siguen aplicándose las protecciones existentes. Un formulario de consumo cuyas cantidades cambien se retira para no confirmar cantidades obsoletas.
- [C] Enlace de prueba usa copia de archivos del menú semanal y lecturas HTTP de la demo 61191. No requiere reiniciar servidores ni tocar bases o SQL; el resultado de las 81 combinaciones no acredita otras prescripciones ni despliegue para clientes reales.

## 2026-11-30 — Conservar posición y numeración semanal
- [U] Corregir exclusivamente el orden visual: selección y recarga no deben mover las tres opciones.
- [C] La UI semanal utiliza directamente el orden persistido de meal.options; no necesita almacenamiento nuevo ni cambios en backend o algoritmo. La presentación provisional anterior queda intacta. Se reutiliza el proxy visual local para servir el asset corregido sin reiniciar servidores ni cambiar datos.

## 2026-11-30 — Elección semanal con advertencia, sin rechazo
- [U] Corregir exclusivamente «Elegir esta opción»: cambiar selección y total, conservar al recargar, advertir fuera del 10 % y no registrar consumo; preservar 3929/base recuperada.
- [C] Esta solicitud sustituye la decisión previa de rechazar combinaciones fuera de tolerancia. Se conserva la elección en los archivos semanales existentes y se recalcula notice al consultar o elegir. READY sigue indicando menú generado con cobertura; la combinación elegida puede requerir ajuste y se comunica con advertencia explícita. No cambian la tolerancia ni el generador inicial.
- [C] Diario continúa requiriendo su acción explícita separada. La corrección se valida en la instancia semanal independiente, sin modificar la composición antigua de 3929.

## 2026-11-30 — Menú semanal con validación nutricional y conservación local
- [U] Iniciar generador semanal en entorno independiente, con macros del coach, inventario, tres opciones por comida, favoritos, ES/EN, tolerancia de 10 %, reglas de pesaje y VEGETABLE_ZERO. No modificar Mi plan, Mis alimentos, Diario, servidor 3929 ni base recuperada.
- [C] Tolerancia de menú interpretada como ±10 % diario para kcal y cada macro; cero prescrito no admite aporte positivo. No cambia adherencia de Diario (5/5/10/10). Se comprueba combinación elegida, nunca suma de alternativas. Las combinaciones incompatibles no sustituyen la elección guardada.
- [C] Reutilizar recetas y cálculo de porciones existentes; buscar cantidades culinarias acotadas sin inventar datos nutricionales. Tres opciones distintas por receta, incluyendo colación; si la cobertura o el ajuste no alcanzan, informar insuficiencia y no guardar como válido.
- [C] Primera versión mantiene un patrón diario de cuatro comidas para toda la semana, explícito en UI. Archivos separados por actor/gimnasio/cliente/semana conservan snapshots y elecciones; operaciones serializadas y reemplazo de archivo temporal. Persistencia solo local optativa, no almacenamiento remoto nuevo ni SQL.
- [C] Macro prescrito por coach obligatorio solo en esta modalidad semanal. Al cambiar objetivo o retirar ingredientes/versión, bloquear menú como vigente sin borrar versión anterior. Generación siguiente semana usa entradas actuales; regeneración manual dentro de semana queda pendiente.
- [C] Generador antiguo de Nutrika no se declara solución culinaria definitiva. Esta ampliación conserva limitaciones de cobertura y alimentos personales sin receta; no modifica registro explícito existente del consumo ni genera consumos automáticamente.

## 2026-11-30 — Selección múltiple sin reconstruir inventario
- [U] Minimizar esfuerzo con buscador superior, categorías, casillas persistentes entre filtros, botón de alta conjunta e iconos accesibles; conservar inventario, alimentos personales, ES/EN y aislamiento.
- [C] Las categorías usan exclusivamente category existente; sin categoría reconocida se muestra Otros y personales. Nombres abreviados solo visualmente, preservando nombre completo, fuente y nutrientes en detalle/snapshot.
- [C] Selecciones de casillas son borrador en memoria para el cliente/gimnasio actual; no equivalen a consumo ni a persistencia hasta confirmar. Borrador se conserva entre búsquedas/categorías/idiomas y se elimina al limpiar sesión o cambiar scope. Se evitan duplicados por alimento en altas nuevas; no se retiran selecciones anteriores automáticamente.
- [C] Alta conjunta compone operaciones ADD existentes, con relectura, revisiones y recuperación parcial; no introduce endpoint ni transacción batch. Se conserva éxito confirmado y se consulta estado antes de reintentar un resultado desconocido.
- [C] No reemplazar la base recuperada ni reiniciar procesos de persistencia sin un procedimiento controlado solo para visualizar este cambio. Sin cambios en SQL, backend, Diario, menú ni reglas nutricionales.

## 2026-11-29 — Integración optativa del recorrido autenticado
- [U] Continuar con el siguiente paso usando los documentos de continuidad como referencia.
- [C] Preparar la composición local reutilizando Auth, servicios, UI y restricciones existentes; no publicar la demo persistente. clientJourney=false por defecto, y la activación requiere también activate:true en prepareComplexServer. No se alteró el lanzador remoto ni se aplicaron candidatos SQL.
- [C] Selección de cliente/gimnasio única para todos los módulos. Los clientes no necesitan aprobación para inventario ni objetivos INITIAL; el coach usa el editor/revisión ya existentes. Cerrar sesión o perder autorización cancela lecturas y retira datos de la vista. No cambiar fórmulas, historial ni decisiones nutricionales.
- [C] El alcance aprobado en esta continuación se ejecutó localmente. Las pruebas con dobles verifican composición y protección de la interfaz, no sustituyen prueba de acceso real ni de aislamiento en el entorno de destino. No se afirma traducción completa del onboarding por tener módulos ES/EN.
- [H] Antes del piloto real se necesita comprobar el entorno aislado, resolver las traducciones heredadas de acceso/alta y validar dos gimnasios con cuentas de prueba. Cualquier instalación de SQL, cambio remoto o despliegue requiere autorización concreta; no inferirla de esta continuación.

## 2026-11-29 — Prioridad de entrega y reconciliación
- [U] Destino del proyecto: clientes propios en español y otros gimnasios en inglés, conservando funcionalidades ya construidas.
- [C] El repositorio compartido y evidencia reciente prevalecen sobre respuestas antiguas de chats. Corte por tokens dejó el estado de restauración sin documentar; 3929 ya usa almacenamiento recuperado y ofrece perfil/objetivos/inventario. No volver a pedir captura ni crear otra base vacía para continuar.
- [H] Propuesta de siguiente etapa: una versión candidata y un recorrido de piloto definidos, integración de módulos actuales con autenticación/persistencia reales existentes, luego validación específica de dos gimnasios, cliente/coach y ES/EN. No seguir ampliando pantallas ni reconstruir módulos para sustituir esta integración.
- [C] La vista local con sesiones ficticias no debe publicarse como acceso real ni confundirse con validación remota. Menú provisional sigue limitado; persistencia de selección y cobertura culinaria no quedan resueltas por esta revisión. Ninguna autorización nueva para Supabase, Render, migraciones, commit, push o despliegue se infiere de la solicitud de diagnóstico.

## 2026-11-27 — Registros anteriores localizados tras cambio de URL
- [U] Usuario reporta registros desaparecidos al cerrar pestañas y abrir 3929.
- [C] Consultas de solo lectura confirman que 3929 está vacío y separado. 3925 conserva perfil, 15 seleccionados y 1 día de consumo; 3927 conserva perfil, 8 seleccionados, 1 día de consumo, 3 pesos y 2 días de hábitos en el periodo consultado 2026-10-28 a 2026-11-27. No hubo borrado comprobado. Vista anterior accesible mediante 3928.
- [C] Respaldados snapshots API de perfil/objetivos, inventario, seguimiento del periodo y evaluaciones disponibles en pilot-backend/backups/recovered-preview-1795820318131, con hashes SHA-256 y sin tokens. Son snapshots de lectura, no un dump completo ni una migración restaurable garantizada. 3925 no ofrece la API de evaluaciones; ausencia registrada.
- [C] Sin reinicios ni cambios de registros, SQL o servicios. Pendiente trasladar datos a persistencia con conservación verificable de identidades, versiones e historial; no indicar que ya se trasladaron ni pedir al usuario volver a capturarlos.

## 2026-11-27 — Persistencia local de demostración
- [U] Autorizado almacenamiento local que sobreviva al reinicio.
- [C] Añadir opción explícita storageDirectory a la composición local. Por defecto continúa en memoria para las pruebas existentes. Nuevo launcher fijo a localhost:3929 y ruta local separada, sin variables de entorno remotas.
- [C] Reutilizar exactamente el esquema candidato existente; no migrar ni copiar automáticamente las bases en memoria del usuario. Una base incompleta se detiene para revisión; nunca borrar/resembrar silenciosamente. Fixture guarda solo identificadores ficticios; tokens nuevos por proceso, no persistidos.
- [C] No presentar persistencia local como habilitación de producción o acceso seguro para clientes reales. Futuras modificaciones de esquema requieren una estrategia explícita de actualización; el launcher no ejecuta migraciones sobre una base existente.

## 2026-11-27 — Adherencia con objetivos históricos
- [U] Aprobado continuar desde Diario hacia Progreso y resumen semanal.
- [C] Reutilizar el resolutor exacto del Diario y las tolerancias existentes del dominio. Cada registro conserva su objetivo; datos/objetivos faltantes y días parciales no se evalúan como incumplimiento. Mostrar cobertura evaluable explícita, sin promediar objetivos de versiones distintas.
- [C] Integración opcional en componentes de presentación y bootstrap local; contratos y servicios intactos. Las composiciones heredadas sin profiles conservan su comportamiento. Mi plan mantiene current; historial/seguimiento usan los vínculos guardados.

## 2026-11-27 — Objetivo vinculado al registro del Diario
- [U] Vista del coach aprobada por el usuario.
- [C] Usar recordTargets y targetHistory ya disponibles, sin SQL, cambios de servicio ni fórmulas. Coincidencia exacta por fecha/revisión/recordId; ausencia o targetId null no se sustituye por current. Para día sin registros, solo hoy muestra el objetivo vigente. No inferir asignaciones históricas a partir de fechas aproximadas.
- [C] La conexión se limita al Diario local mediante dependencia opcional profiles; composiciones anteriores sin ese contrato conservan su comportamiento. Siguiente conexión pendiente: Progreso del cliente y resumen semanal con objetivos históricos.

## 2026-11-27 — Consulta del coach
- [U] Habilitar Progreso y Diario del alumno para el coach.
- [C] Navegación del coach: Mi plan, Diario y Progreso; inventario/menú ocultos solo en esta composición. Cliente conserva cinco pestañas.
- [C] Reutilizar lectura autorizada de seguimiento sin ampliar permisos de escritura. Consulta de últimos 14 días hasta fecha elegida, cobertura explícita, sin inferir incumplimiento por ausencia. No comparar consumo histórico con la prescripción actual; objetivos/versiones consultables en Mi plan.
- [C] Capa visual 3928 reutiliza la base de demostración 3927 sin reiniciarla. 3926 mantiene la base previa 3925 y sus registros. Sin SQL, permisos, producción o Git.

## 2026-11-27 — Fases y evaluaciones implementadas en candidato local
- [U] El sí posterior autoriza el alcance local propuesto para fases y evaluaciones, sustituyendo el bloqueo anterior.
- [C] Eventos append-only con historial y datos revisados del servidor, sin sobrescribir observaciones ni asignaciones. Inicio requiere confirmación del coach; no se deduce del selector de proyección. Cada evaluación cubre 14 días sin fechas futuras, desde el inicio confirmado y sin solaparse con revisiones previas; se muestra próxima revisión, sin ejecución automática.
- [C] No se añade un umbral nutricional para decidir por cobertura. Días faltantes/parciales se presentan como tales; el coach reconoce las ausencias y deja motivo. Los registros se vinculan a objetivos históricos cuando existe ese vínculo, nunca al objetivo actual por suposición.
- [C] ADJUST solo registra un objetivo diferente ya aprobado mediante el editor vigente; no implementa otra ruta de escritura de macros. Si falla guardar la evaluación, la aprobación previa sigue vigente y se puede consultar/reintentar la evaluación. CLOSE conserva objetivos y exige nuevo inicio explícito para otra fase.
- [C] Nueva demo aislada en 3927 para instalar el candidato sin reiniciar ni mutar 3925/3926. Caso ficticio identificado en pantalla y consola; sin copiar datos del usuario. Sin servicios remotos, Git ni despliegue.

## 2026-11-27 — Alcance necesario para evaluación de cierre
- [C] Propuesta concreta pendiente de autorización: candidato aditivo local complex-nutrition-reviews.sql para versiones de fase y evaluaciones vinculadas a gimnasio/cliente/objetivo, inicio confirmado por coach, periodo evaluado, referencias a registros observados, decisión y vigencia. Conservar historial inmutable y revisiones; cliente consulta, coach asignado decide con autorización existente.
- [C] Reutilizar registros de peso/consumo/hábitos y aprobación/versionado actual de macros. Mostrar cobertura y ausencias sin inventar suficiencia clínica. Revisión cada 14 días y cierre manual confirmado; no reiniciar ni activar cambios por calendario. Ajustar debe usar la ruta actual de aprobación, no escribir macros por otra ruta.
- [C] Alcance solicitado: solo candidato SQL, contratos backend necesarios, UI cliente/coach local y pruebas PGlite desechables de mantener, continuar, cerrar, ajustar, historial, concurrencia e aislamiento. Sin Supabase/Render/producción/Git/despliegue. Esto es diseño pendiente, no implementación autorizada todavía.

## 2026-11-27 — Referencia diaria de reverse en Mi plan
- [U] Aprobado continuar con presentación del reverse reutilizando Nutrika.
- [C] La referencia diaria corresponde a cada día de una semana propuesta. Se consulta una semana a la vez; no se muestran fechas ni avances inventados. Objetivos vigentes, menú y Diario no cambian al consultar la proyección.
- [C] Mantener separadas proyección y fase activa: se requiere estado efectivo confirmado para automatizar seguimiento/ajustes; no se modifican contratos, SQL o reglas nutricionales en esta tarea.

## 2026-11-27 — Selectores claros de hábitos
- [C] Seleccionar número y significado juntos para evitar interpretación ambigua. Sin valor elegido equivale a sin registro, nunca a cero ni a un nivel por defecto. Escalas del dominio sin cambios.

## 2026-11-27 — Significado de escalas de hábitos
- [C] Se explica la escala ya definida en domain/tracking/observations.cjs; no se invierte ni redefine el significado de datos históricos. Estrés mide intensidad, no cumplimiento del hábito de manejo de estrés.

## 2026-11-26 — Consumo del menú conectado al Diario
- [U] Autorizado conectar el consumo efectivo del menú con Diario mediante un botón aparte de seleccionar la comida.
- [C] Confirmación explícita de fecha y cantidades reales. Se reutilizan comandos, autenticación, historial y cálculos del Diario; no se modifica SQL ni backend. El menú no se contabiliza automáticamente ni se suman todas sus alternativas.
- [C] Una importación de menú por tiempo/día; edición de lo ya registrado y consumos adicionales permanecen en Diario libre. Guardado secuencial de ingredientes con recuperación segura de parciales, sin afirmar atomicidad de toda la comida.

## 2026-11-26 — Alternativas culinarias visibles
- [C] Presentar recetas alternativas como tarjetas visibles, separando elección de receta y tamaño de porción. Mostrar 3/3/3+2 cuando hay recetas suficientes; no fabricar opciones ni contar porciones repetidas como variedad.
- [C] Seleccionar una alternativa por tiempo conserva las otras selecciones y utiliza el cálculo actual del servidor; no suma todas las tarjetas. Con ingredientes insuficientes, declarar opciones disponibles y permitir agregar faltantes.
- [C] La limitación de cobertura culinaria sigue abierta: mostrar opciones claramente no sustituye ampliar la capacidad del generador para combinar los alimentos del cliente.

## 2026-11-26 — Búsqueda global sin paso adicional
- [U] El cliente no debe necesitar explicación del coach ni pulsar Catálogo después de escribir un alimento.
- [C] Buscador global de alimentos disponibles con cambio automático de vista; selección explícita y separación entre inventario y consumo conservadas.

## 2026-11-26 — Lista de alimentos y recuperación del alcance existente
- [U] La pauta 3 desayunos, 3 comidas, 3 cenas y 2 postres/colaciones pertenece al alcance previo del proyecto; fue reafirmada, no decidida ahora. Elegir una alternativa por tiempo, no sumar todas.
- [U] El cliente puede registrar alimentos/comidas ajenos al menú; Twogramms compara el consumo real con su meta diaria. Debe presentar la proyección de reverse dieting reutilizando Nutrika. No se solicita volver a explicar el proyecto ni reconstruir esas capacidades.
- [C] La lista de alimentos mantiene separados selección/inventario y consumo/Diario. El ajuste visual no cambia fórmulas, reglas nutricionales, aprobaciones o datos históricos.
- [C] Reverse: cálculo original localizado y adaptador existente; conexión diaria real sigue pendiente del estado adecuado, sin inventar fase activa ni modificar contratos sin autorización.

## 2026-11-26 — Legibilidad de alimentos y dirección culinaria
- [U] Macros orientativos, sin exigir coincidencia exacta. El objetivo de producto es que el cliente seleccione alimentos y Twogramms proponga menús y recetas con criterio culinario; no exigirle elegir todos los ingredientes de una plantilla rígida como solución final.
- [C] Esta aclaración no define tolerancias numéricas ni autoriza modificar fórmulas o reglas nutricionales. Prioridad posterior: ampliar composición culinaria reutilizando alimentos confirmados.
- [C] Presentación de alimentos compacta, con referencia y macros visibles; fuente técnica plegada, sin eliminar identidad de corte/preparación.

## 2026-11-26 — Cerrar recorrido del piloto
- [U] Aceptado objetivo de piloto presentable para el 4 de diciembre de 2026; comunicación breve y trabajo local autónomo por terminal. La fecha es un objetivo de entrega, no evidencia de disponibilidad ni autorización para desplegar.
- [C] Menú vacío no representa propuesta de cero calorías. Menú parcial muestra subtotal sin compararlo contra todo el día. Agregar ingredientes es una acción explícita por receta; no consumo ni sustitución automática.
- [C] Para revisar UI sin perder el estado desechable se sirve una capa exclusivamente local en 3926 sobre 3925. Acceso persistente para prospectos e integración remota siguen pendientes de preparación y autorización.

## 2026-11-26 — Reutilizar catálogo confirmado y habilitar menú local
- [U] Aprobado continuar con más alimentos y generador; priorizar funcionalidades existentes y economía de tokens. Usar terminal para el trabajo restante. Esta autorización posterior sustituye el aplazamiento del generador en entradas anteriores.
- [C] Los perfiles ya aprobados se conservan con sus nutrientes/versiones; las nuevas entradas se documentan contra fuente oficial sin equiparar cortes, preparaciones o unidades. Sin scraping ni APIs externas en ejecución.
- [C] Propuesta culinaria independiente del consumo: composición de recetas con ingredientes seleccionados, porciones calculadas por motor existente y objetivos actuales del servidor. Las cantidades orientativas se comparan con los objetivos, sin cambiarlos ni garantizar coincidencia exacta.
- [C] Primera cobertura: 13 plantillas y cuatro comidas. Alimentos personales y otros alimentos sin plantilla permanecen utilizables en inventario/Diario, pero su integración culinaria sigue pendiente; no se inventan equivalencias. Favoritos solo desempatan propuestas; seleccionar no es consumir.
- [C] API de lectura derivada, solo composición local; revalida acceso e insumos. No requiere SQL ni almacenamiento de menús nuevo. Persistencia de menús e integración remota quedan fuera de este avance.

## 2026-11-25 — Claridad del catálogo antes de ampliarlo
- [U] Autorizado continuar tras propuesta de corregir nombres ambiguos y priorizar funcionamiento con ahorro de tokens y orientación a prospectos.
- [C] Corrección exclusivamente de presentación en Mis alimentos para dos perfiles USDA identificados y versión conocida. Nutrición, fuente e historia intactas. No se usa una sustitución genérica de palabras ni se equiparan cortes o preparaciones.
- [C] Ampliar catálogo y generador culinario siguen pendientes; esta tarea no habilita servicios remotos ni despliegues. No presentar la vista desechable como producto listo para uso real.

## 2026-11-25 — Continuar desde la revisión visual pendiente
- [U] Solicitado continuar desde el último estado. [C] Se retomó la revisión visual de Mis alimentos, sin ampliar el alcance al generador ni repetir suites aprobadas. Selecciones existentes observadas en navegador conservadas.

## 2026-11-23 — Inventario local autorizado e independiente del consumo
- [U] Autorizada implementación del inventario por cliente/gimnasio en SQL candidato, contratos backend y Mis alimentos. No se requieren aprobación del coach ni cambios en calculadora, objetivos o Diario. Sin APIs externas ni acciones remotas/Git.
- [C] Identidad de selección: gimnasio, cliente, foodId y foodRevision. Se conserva snapshot completo recibido del catálogo autorizado o alimento personal propio. ADD no acepta nutrientes arbitrarios desde el navegador; la misma versión no puede sobrescribirse con otra definición.
- [C] Retirada lógica: selected=false y favorite=false, conservando snapshot y revisión. Puede volver a seleccionarse la versión disponible; cambios de favorito/selección usan baseRevision para rechazar escrituras obsoletas. No se altera catálogo ni consumo.
- [C] PERSONAL_PANTRY y validaciones existentes determinan elegibilidad. Alimentos personales pendientes siguen identificados como tales y solo accesibles al cliente propietario en su gimnasio. No se convierten en validados ni compartidos por seleccionarlos.
- [C] API independiente `/api/inventory` y alta `/api/inventory/personal-foods`; backend reutiliza autorización y creación de alimentos personales existentes. Tabla privada con RLS forzado y ejecución restringida al rol servidor; sin acceso SQL directo del navegador.
- [C] UI independiente montada solo en composición local. Se cambió el identificador del contenedor local de Mis alimentos para evitar que Diario lo renderice; no se modificó el módulo de Diario. Crear un alimento personal lo deja disponible en catálogo; agregarlo al inventario es una acción explícita separada.
- [C] Generador culinario pendiente: interfaz futura podrá consumir alimento/version/snapshot/validación y favoritos. No se implementa generación ni se considera definitivo el generador antiguo de Nutrika. PGlite local conserva datos entre recargas, no entre reinicios de esta vista desechable.

## 2026-11-23 — Inventario requiere contrato propio, pendiente de autorización
- [U] Seleccionar un alimento no equivale a consumirlo; conservar Diario, macros restantes y reglas nutricionales. Inventario sin aprobación del coach. No integrar APIs externas ni considerar el generador antiguo como solución culinaria definitiva.
- [C] El contrato actual de alimentos personales no almacena selección de catálogo ni favoritos. Se detiene la implementación según la restricción expresa sobre SQL/contratos backend; no se sustituye persistencia autenticada por almacenamiento exclusivo del navegador.
- [H] Propuesta pendiente de aprobación: SQL candidato aditivo y API separada para leer/agregar/retirar/marcar favoritos del propio inventario, conservando identidad/revisión de alimento y autorización por cliente/gimnasio. Reutilizar catálogo, alta manual y políticas existentes; no borrar definiciones ni afectar consumo al retirar una selección.

## 2026-11-23 — Mi plan principal y autoservicio mediante contrato existente
- [U] Perfil y objetivos → calculadora de Nutrika → estrategia vertical de cuatro semanas en dos bloques de 14 días → Mis alimentos → Mi menú. Conservar diagnóstico de 7 días, reglas nutricionales, identidad clara y ES/EN; no simular menú ni fases/avances.
- [C] El contrato INITIAL ya estaba implementado en el candidato local y admitido por transporte/API existentes. Se conecta únicamente desde UI; no requiere cambios de servicios, SQL ni contrato. PROPOSE permite revisar el cálculo; INITIAL guarda los objetivos tras confirmación explícita y sin aprobación del coach. Ajustes posteriores siguen por el flujo del coach.
- [C] Sustituida la orientación repetitiva de cuatro columnas por línea vertical. La información de objetivo se obtiene de la propuesta vinculada a current, incluyendo INITIAL; sin vínculo no se deduce del último perfil. La guía no representa semanas transcurridas ni activa fases. Se explicita la falta de fase activa e inicio de evaluación en los datos disponibles.
- [C] Formulario visible antes del cálculo; peso de perfil distinguido de medición diaria. Historial de objetivos se muestra plegado con datos recibidos, sin recalcular ni reescribir versiones. Diario y Progreso no se modifican; su comparación con objetivos históricos continúa pendiente.
- [C] Botón a la pestaña existente Mis alimentos, acompañado del texto solicitado y aviso explícito de generador de menús pendiente. No se implementan recetas, preferencias ni generación adicional en esta tarea.
- [U] Autorizados respaldo local, pruebas específicas y actualización de continuidad. Sin SQL, backend, servicios, autenticación, permisos, fórmulas, cambios remotos, commit, push o despliegue.

## 2026-11-21 — Alta inicial y vigencia histórica, candidato local autorizado
- [U] Autorizados únicamente SQL candidato local y archivos estrictamente necesarios para probar alta inicial sin coach, cambios posteriores, historial e aislamiento en PGlite desechable. Sin Supabase, Render, producción, Git ni despliegue. Sustituye la autorización pendiente registrada en la entrada anterior.
- [C] Comando INITIAL del servicio de perfiles: calcula con propose/Nutrika original a partir del perfil persistido; no acepta macros ni fechas enviados por el cliente. Solo el propio cliente con membresía y scope puede crear la primera versión si aún no hay objetivos. Bloqueos nutricionales, límites enteros y confirmaciones permanecen vigentes. El mínimo adaptador del servicio permite probar el cálculo autenticado real, sin modificar UI ni transporte.
- [C] Se reutilizan manual_macro_target_versions y sus guardas existentes. El alta inicial tiene origen CLIENT_CALCULATOR; asignaciones del coach, COACH. La lectura nutricional devuelve versión, fecha de inicio/registro, cadena anterior e historial. Cambios posteriores del coach mantienen la revisión y aprobación existentes y nunca reactivan la versión inicial.
- [C] Cada nueva revisión de consumo, peso o hábitos queda vinculada al objetivo vigente al guardarse, mediante tabla privada inmutable separada. Se usa la hora de registro del servidor, no la fecha alimentaria elegida. Una corrección crea otra revisión y otro vínculo; la revisión anterior conserva el suyo. Ausencia de objetivo se guarda como null. Registros anteriores a instalar el candidato quedan sin vínculo; no hay relleno retrospectivo ni modificación de sus JSON.
- [C] Interfaz pendiente: acción de alta inicial, textos/origen INITIAL y uso de recordTargets/targetHistory para comparar registros con su objetivo histórico. Las pantallas actuales aún consultan macros vigentes; no afirmar que la comparación histórica visual ya está conectada.

## 2026-11-21 — Recorrido principal del cliente (implementación parcial)
- [U] Nuevo recorrido: Mi plan → Mis alimentos → Mi menú → Diario → Progreso. El cliente deberá poder usar objetivos iniciales calculados con Nutrika sin esperar al coach; los ajustes posteriores deberán respetar el historial. Esta intención sustituye el requisito de aprobación para el inicio, pero todavía no está implementada en persistencia.
- [C] Navegación y vista previa conectadas a los módulos existentes de catálogo, alimentos personales, diario y seguimiento. Mi menú se declara pendiente; no hay generador ni resultados simulados. El resumen diario anterior se conserva dentro de Progreso.
- [C] El SQL vigente solo asigna objetivos mediante aprobación del coach. Se solicitó autorización específica para modificar el candidato SQL local y probarlo en PGlite; pendiente de respuesta. No se modificaron SQL, permisos, Supabase, Render ni Git.
- [C] Hasta completar ese contrato, se conserva el flujo anterior de perfil/propuesta/aprobación y la orientación de cuatro semanas con revisiones cada 14 días. No afirmar que el inicio autónomo o la selección histórica de objetivos ya funcionan.

## 2026-11-18 — Orientación del cliente sin fases inventadas
- [U] Priorizar estado actual y cuatro semanas comprensibles, evaluaciones en bloques de 14 días, fases futuras resumidas y detalle técnico exclusivo del coach.
- [C] El contrato actual aprueba macros, no registra una fase activa ni el inicio de evaluación. No llamar déficit, reverse, diet break o mantenimiento a una fase activa inferida. Presentar prescripción vigente y objetivo aprobado conocido; pedir confirmar fase/inicio con el coach. La adaptación a fases reales queda pendiente de ese estado explícito, sin cambiar aprobación/SQL en esta tarea.
- [C] Orientación de cuatro semanas diferenciada entre diagnóstico y objetivos vinculados a la prescripción; revisiones al finalizar cada bloque de 14 días, sin promesas, fechas calculadas o cambios automáticos. La nueva propuesta pendiente nunca sustituye la asignación vigente ni su objetivo vinculado.
- [C] Perfil/objetivos editables en desplegable del cliente. Tablas y proyecciones técnicas solo para coach; sustituye la decisión anterior que permitía detalle semanal secundario al cliente. ES/EN y componentes responsive existentes conservados.

## 2026-11-17 — Idioma, unidades y fases
- [U] Recuperar ES/EN y mostrar unidades habituales de EE. UU. en inglés, conservando unidades internas, fórmulas, aprobación y seguridad. Sustituir lista semanal principal del cliente por fases y línea visual; detalle semanal secundario/coach.
- [C] Extensión de diccionarios existentes mediante `pilot-profile-locale.js`; selector y almacenamiento de idioma existentes. Conversión exclusivamente de presentación: lb ↔ kg, ft/in ↔ cm y conversores preparados L ↔ US fl oz. kcal y g no cambian. Valores no editados conservan precisión interna al cambiar idioma; no se redondean datos guardados para mostrarlos.
- [C] Tarjeta inicial usa exactamente macros aprobados/candidatos, según estado. Fases futuras siguen siendo propuestas del motor original. Línea de secuencia no calcula avance temporal o porcentaje: no hay seguimiento de fases conectado que lo justifique. Edición/revisión del coach y aprobación atómica intactas.
- [C] No se añade agua al perfil ni se simula seguimiento: sigue sin conectarse en la vista local. Los conversores de agua están probados pero su aplicación al formulario/historial de seguimiento queda pendiente. No se alteran módulos validados para aparentar esa conexión.

## 2026-11-17 — Presentación integrada de Nutrika
- [U] Integrar visualmente perfil, objetivos, cálculo y revisión usando Twogramms existente, sin activar remotamente ni alterar lógica nutricional o funciones validadas.
- [C] La vista local compone los helpers de presentación existentes y usa el shell de navegación real. Se sustituye el diseño independiente de la vista previa; no se crea otro backend ni se carga autenticación remota. El módulo mantiene los puntos de montaje existentes en Mi plan/coach.
- [C] Estilos del módulo limitados a `#profile-root`, reutilizando tokens de Twogramms. Referencias de frecuencia, duración y movimiento explican las cinco opciones sin modificar sus multiplicadores ni establecer nuevas reglas de clasificación automática.
- [C] Estimaciones, candidatos y prescripciones se distinguen con texto y color; la primera semana exacta y la aprobación explícita se conservan. Menús no conectados. Alimentación y Progreso muestran su indisponibilidad en la vista local de nutrición, sin cargar datos ficticios de esos módulos.

## 2026-11-17 — Prioridad de los macros aprobados
- [U] La prescripción inicial debe coincidir exactamente con los macros aprobados; semanas posteriores son propuestas y ninguna transición se activa por calendario.
- [C] `nutrition-planning.cjs` reutiliza `calcPlan` y sustituye únicamente su primera fila por los macros de entrada y calorías derivadas. Para objetivos sin tabla semanal original añade solo esa fila inicial; no inventa semanas posteriores. El motor y sus fórmulas permanecen intactos.
- [C] La UI distingue propuesta y prescripción vigente. Recalcular sigue siendo una operación pura: no modifica asignaciones ni históricos. Se conserva revisión explícita invalidable y aprobación atómica existente. Esta decisión sustituye la redistribución de la primera semana descrita en la entrada anterior.

## 2026-11-17 — Recálculo de candidatos nutricionales
- [U] Corregir en local las dependencias de macros editados, conservando fórmulas, fases, históricos y prescripción hasta nueva aprobación; no simular dependencias ausentes.
- [C] Adaptador puro `nutrika/domain/nutrition-planning.cjs`: valida límites actuales y pasa energía derivada y macros editados a `calcPlan`, conservando TDEE del perfil. No modifica el motor recuperado ni escribe datos.
- [C] Las reglas semanales originales redistribuyen grasas/carbohidratos: no se sustituyen por una nueva fórmula. `calcGoalTimeline` no acepta calorías ni macros; se muestra como referencia original, sin afirmar que predice un nuevo plazo por el ajuste. Menús futuros declarados no conectados.
- [C] La revisión es específica de los valores actuales y se invalida al editarlos. El plan vigente tras recarga usa la asignación aprobada, mientras la propuesta original conserva su snapshot. No se incorpora otra persistencia ni se modifica SQL.

## 2026-11-17 — Vista previa local desechable
- [U] Autorizar un lanzador local del módulo nutritionProfiles con usuarios ficticios, sin reconstruir lógica de negocio ni modificar servicios remotos.
- [C] Composición independiente en `server/local-nutrition-preview.cjs`: reutiliza createPilotServer, createProfileService, las rutas existentes y PGlite con el patrón de fixtures de las pruebas. PILOT_LOCAL_PREVIEW=1 se pasa solo a esa composición, sin alterar variables persistentes ni el lanzador desplegado.
- [C] La sesión ficticia y el selector de rol existen exclusivamente en assets locales de vista previa; no se modifica la autenticación real. El servidor ofrece únicamente la página, sus assets y la API de perfiles, con conexión del navegador limitada al mismo origen.
- [C] Persistencia durante la vida del proceso, incluida actualización de página; no persistencia tras detenerlo. Los archivos nuevos no se incorporan al contexto Docker. Se mantiene pendiente cualquier autorización para habilitar el módulo en preproducción.

## 2026-11-16 ? Integraci?n local de perfil y propuestas
- [U] Nutrika es la base funcional permanente: recuperar y adaptar c?lculos existentes. Diagn?stico inicial sin prescripci?n autom?tica; coach asignado revisa y aprueba expl?citamente. Autorizada esta implementaci?n local y su SQL aditivo, sin aplicar migraciones a bases existentes ni modificar servicios remotos.
- [C] F?rmulas y redondeos originales conservados; estimaci?n energ?tica original separada de los macros candidatos, cuya energ?a se deriva con 4P + 4C + 9G. No se ampl?an l?mites ni tolerancias. Datos incompatibles bloquean aprobaci?n, sin recortes autom?ticos.
- [C] Perfil versionado por gimnasio/cliente, peso de referencia declarado para el diagn?stico y copia de entradas en cada propuesta. El peso diario no modifica autom?ticamente ese perfil. Edad/sexo/actividad no se inventan ni se deducen de los tipos de entrenamiento.
- [C] El guardado de perfil y la generaci?n de propuestas no cambian objetivos vigentes. Cambios de revisi?n de perfil o macros invalidan la propuesta pendiente. La aprobaci?n y asignaci?n son una sola transacci?n; el cliente no puede aprobar. Los cronogramas no activan fases por calendario.
- [C] Funciones SQL privadas accesibles ?nicamente al backend existente que verifica la sesi?n; tablas sin acceso directo de roles de aplicaci?n, con RLS forzado y claves compuestas. Sin atajo de OWNER/ADMIN para aprobaci?n. Acceso del coach exige relaci?n activa y scope.
- [C] Activaci?n expl?cita mediante composici?n nutritionProfiles, false por defecto; sin variable de entorno que la active ni cambio del lanzador de preproducci?n. SQL nuevo separado de los siete archivos/manifiesto existentes.


- [U, 2026-11-16, preparación de entrenamiento] Autorizados commit de los diez archivos revisados y push exclusivamente a `origin/pilot/isolated-activation`, incluyendo los tres archivos nuevos de esta tarea. Sustituye la prohibición anterior de commit/push para estas mejoras. Excluir AGENTS.md, CSV, SQL y archivos ajenos; sin despliegue ni cambios en Supabase, producción u otras ramas.

- [U/C, reanudación de entrenamiento] Conservar los cambios locales existentes y completar solo lo pendiente. La inspección confirmó implementación completa; se mantuvo el código y se verificaron únicamente las dos suites específicas solicitadas. No requiere migración de base de datos: utiliza el JSON y las funciones SQL existentes, comprobado localmente.

- [U, 2026-11-16, entrenamiento] Implementar selección múltiple sin duración y mejorar la espera de Peso y hábitos; conservar historia, aislamiento y reglas nutricionales. Sin commit, push ni despliegue.
- [C] Persistencia aditiva en el JSON existente: `trainingActivities` es opcional, validado y excluye combinar NONE con actividades. `training` mantiene el significado histórico STRENGTH/NO_STRENGTH/null, derivado para registros nuevos. Un registro antiguo NO_STRENGTH no implica ausencia de toda actividad.
- [C] Guardar otros hábitos sin cambiar la selección conserva el dato histórico. El cumplimiento declarado de entrenamiento sigue independiente de las actividades; no se recalculan estadísticas históricas. El resumen semanal muestra los tipos registrados.
- [C] El historial autoriza y habilita el formulario; los macros enriquecen después su comparación nutricional. Se mantienen las comprobaciones de sesión, generaciones y aislamiento, sin modificar SQL.

- [U, 2026-11-16, preparación de Progreso] Autorizados commit de los diez archivos de corrección/pruebas/continuidad y push exclusivamente a `origin/pilot/isolated-activation`. Sustituye la restricción previa de commit/push para Progreso. No autoriza despliegue ni cambios en Supabase, producción u otras ramas; excluye AGENTS.md, CSV, SQL y archivos ajenos.

- [U, 2026-11-16, Progreso] Autorizada corrección mínima de campos, consultas concurrentes y estados de error/reintento, con pruebas específicas. Sin commit, push, despliegue, cambios de infraestructura ni reglas nutricionales.
- [C] El transporte de seguimiento usa listas explícitas de campos por endpoint y tipo de registro; el servidor mantiene sus validaciones. Se separan modelos cancelables del resumen, formulario y detalle semanal, reutilizando el formulario y la gráfica actuales.
- [C] Reintentar desde Progreso vuelve a consultar el cliente autorizado. La UI invalida botones y respuestas anteriores al limpiar la sesión; no muestra datos anteriores en estados de error.

- [U, 2026-11-16, preparación] Autorizados un commit local con los siete archivos de la corrección y push únicamente a `pilot/isolated-activation`. Esta autorización sustituye la prohibición anterior de commit/push para esta corrección. Se mantienen las prohibiciones de desplegar, incluir archivos sin seguimiento, modificar Supabase, producción u otras ramas.

- [U, 2026-11-16] Corregir únicamente la continuidad visual de Alimentación, con pruebas específicas y sin commit, push, despliegue ni cambios en Supabase o Render.
- [C] La recarga del diario conserva el DOM bloqueado y la fecha elegida hasta completar las lecturas. Se comprueba la sesión antes/después de verificar permisos y antes de sustituir el contenido; usuario, cliente o gimnasio distintos invalidan la vista. Se descartan cargas anteriores mediante generaciones.
- [C] Ante fallos de carga durante esta revalidación se limpia y bloquea el contenido. No se modificaron reglas nutricionales, comandos de registro ni cálculos de macros. El resumen de inicio no se recarga por foco para evitar su vaciado; conserva las actualizaciones existentes tras guardados y cambios de idioma.

- Revalidación visual (cambio local pendiente): conservar la última vista autorizada sin interacción mientras se comprueba la sesión; ocultar y limpiar ante rechazo, error o logout. Mantener las verificaciones de sesión y autorización existentes. No cambiar Supabase ni Render. [U: alcance autorizado; C: implementación local]

Registro de decisiones vigentes y de por qué se tomaron. Solo se incluyen las que
constan en código, commits, documentos del repositorio o en instrucciones
explícitas del usuario. Las marcas de evidencia se explican en `ESTADO_ACTUAL.md`.

## Producto y marca
- D1. La marca visible es **Twogramms**, no Complex Training [U, instrucción
  explícita]. Complex Training aparece como nombre del gimnasio de prueba y en
  contenidos heredados de Nutrika (recetario, aviso de privacidad) [C].
- D2. Twogramms se construye sobre Nutrika, reutilizando sus reglas, sin
  reconstruir funciones existentes [U].
- D3. No se cambian las reglas nutricionales. Tolerancias de adherencia en
  `nutrika/domain/tracking/adherence.cjs`: kcal 5 %, proteína 5 %,
  carbohidratos 10 %, grasas 10 % [C].
- D4. No se calcula ni se muestra % de grasa corporal en Twogramms mientras no
  exista en su backend [U]. (Nutrika original sí lo tenía; ver historial.)
- D5. Textos en español e inglés; la app avisa de que la traducción es parcial [C].

## Datos y seguridad
- D6. La experiencia autenticada no muestra datos ficticios ni simula
  guardados. La única excepción es la vista previa local, identificada como
  «DATOS SINTÉTICOS» y disponible solo con `PILOT_LOCAL_PREVIEW=1`, fuera de
  `readOnly` y sin origen público [C].
- D7. Aislamiento multigimnasio. Toda lectura y escritura del diario, el
  seguimiento y los alimentos personales pasa por funciones `SECURITY DEFINER`
  que exigen la membresía activa del propio cliente en el mismo gimnasio y una
  fila en `pilot_private.complex_macro_scope` [C: `complex-*.sql`].
- D8. El backend se conecta como `pilot_diary_server` (no `service_role` ni
  `postgres`), verifica el JWT con Supabase Auth antes de cada transacción y
  exige `current_user = pilot_diary_server` [C: `supabase-diary-store.cjs`].
- D9. `complex_macro_scope` empieza vacía; cada par gimnasio-coach-cliente se
  autoriza de forma explícita [C: `complex-macros.sql`, `ISOLATED-ACTIVATION.md`].
- D10. Los errores devueltos al navegador nunca incluyen mensajes del servidor,
  tokens ni URL. Solo pasan códigos de una lista permitida y el estado HTTP
  [C: `pilot-auth.js`].
- D11. Autenticación con PKCE (`flowType:'pkce'`). No cambiar el método sin
  aprobación [C, U].
- D12. Las contraseñas de roles se fijan con un verificador SCRAM generado
  localmente, nunca en texto plano en el chat ni en el editor SQL [U, 2026-11-13].

## Infraestructura
- D13. Render arranca por defecto en solo lectura (`render-readonly.cjs`). La
  escritura requiere un comando explícito (`isolated-pilot.cjs`) limitado a
  twogramms-test y a su origen [C].
- D14. `.dockerignore` funciona como lista blanca. La vista previa sintética
  no entra en la imagen [C].
- D15. Los 7 SQL de activación se versionan byte a byte (`.gitattributes`,
  `-text`) para conservar las huellas del manifiesto [C, d157bdd].
- D16. Conexión desde Render con el Session Pooler (`PILOT_PG_MODE=session`,
  usuario `pilot_diary_server.<ref>`), porque la conexión directa suele ser
  solo IPv6 [H en su origen; recomendado por el asistente, configurado según U].

## Forma de trabajo (instrucciones vigentes del usuario) [U]
- No modificar producción, SQL, Supabase, Render, permisos ni contraseñas sin
  autorización explícita para esa acción concreta.
- No hacer commit, push, merge ni despliegues sin autorización. Nunca usar
  `git add .`.
- No hacer auditorías generales. Probar solo lo relacionado con los archivos
  modificados.
- No afirmar que algo está listo para producción.
- No continuar con otras funcionalidades sin aprobación.
- Distinguir hechos comprobados de hipótesis y no inventar antecedentes.
- No usar comandos de eliminación (`rm`) en diagnósticos (2026-11-13).
- Instrucciones al usuario breves, una acción a la vez (2026-11-14).
- Continuidad: las reglas de sesión están en `CLAUDE.md`. Se leen los tres
  archivos de continuidad antes de actuar y se actualizan al cerrar, solo con
  resultados verificados (2026-11-14).
