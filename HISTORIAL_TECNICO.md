# Historial técnico — Twogramms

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
- [C] Primer empaquetado falló write-tree por objeto de la base ausente en la copia local fuente. Recuperados cuatro blobs de los archivos de esa copia, solo tras comparar byte a byte mediante su identificador Git esperado; se escribieron exclusivamente en el repositorio de verificación. Segundo empaquetado reprodujo el árbol en índice alternativo y aprobó cinco rutas exactas. No se repitieron pruebas funcionales ni se alteró el índice original.
- [C] La interfaz enviaba nextReviewOn futuro a preview y en el rechazo redibujaba la sección, cerrando details y mostrando un error genérico fuera de los controles. read/SQL review_state ya son independientes de la fecha; la restricción temporal corresponde a review_evidence.
- [C] pilot-reviews.js añade motivo previo, estado de carga/reintento, conservación de fecha consultada y apertura del historial, texto de historial vacío y fecha de inicio en evento START. No cambia comandos de guardado, permisos ni SQL.
- [C] Cuatro pruebas acotadas nuevas de review-period-feedback.test.cjs aprobadas al primer intento, con datos sintéticos, modelos de solo lectura y cero escrituras. Se verifica error/reintento y descarte después de limpiar sesión. No se reprodujo la sesión remota exacta de la captura.

## 2026-12-19 - Redondeo uniforme Diario y Progreso
- [C] Paquete de cinco rutas comparado contra copia limpia de 4c62329. Aplicación del parche en índice alternativo reproduce el árbol; ejecutor en modo verificación aprobado. Preserva selector de fecha y macros por alimento. No se repitió la prueba aprobada para empaquetar.
- [C] Cambio en dos líneas funcionales de pilot-diary-ui.js: evitar pre-redondeo toFixed de macros y redondeo por cada suma en subtotal visual. Reutiliza Intl existente para presentar datos sin alterar snapshots.
- [C] Nueva prueba rounding parity en pilot-units.test.cjs aprobada en ejecución filtrada: ES/EN, 46.15/44.05/8.65 iguales en ambas vistas, porción/subtotal, kcal enteras, datos intactos, cero escrituras y suma de pequeñas cantidades sin pérdida intermedia. Sin fallos ni repetición de suites anteriores.

## 2026-12-19 - Paquete de fecha de Progreso
- [C] Diferencias funcionales comparadas con la copia limpia de 2351289: solo home, i18n y composición. Documentación publicada parte de la base y añade solo entradas de fecha de Progreso. Nuevo test específico; siete rutas exactas. Parche aplicado a índice alternativo desde la base y árbol coincidente, sin alterar índice original ni publicar.
- [C] El primer empaquetado se detuvo porque client-journey-integration.test.cjs no existe en la base publicada. Se incorporaron únicamente las dos funciones exactas del fixture ya aprobado como cadenas dentro de progress-date.test.cjs. No se publican otros tests ni diagnósticos. Segundo empaquetado aprobado. No se repitieron pruebas funcionales.


## 2026-12-19 - Selector de fecha de Progreso
- [C] Causa: pilot-client-home-ui.show recibía hoy y no ofrecía navegación temporal; el historial ya contenía los días previos. Cambio en pilot-client-home-ui.js, pilot-client-i18n.js y composición pilot-client-journey.js para abrir Diario en la fecha consultada.
- [C] Cinco casos nuevos en progress-date.test.cjs aprobados: objetivo histórico/totales/rango/acciones/ES-EN; fechas inválidas y cambio de ámbito; respuestas tardías; carga conservando resumen; integración de navegación a Diario con ámbito activo. Sin pruebas generales ni escrituras remotas.
- [C] Primer ensayo: 2 de 3 aprobados; el caso ES/EN falló porque el DOM simulado no tenía localStorage. Añadido almacenamiento ficticio y repetido solo el caso fallido, aprobado. Dos casos adicionales aprobados después. Un parche inicial no encontró contexto y no se aplicó; un intento posterior no pudo escribir el archivo de pruebas de integración existente. Se conservó ese archivo y se reutilizó su harness desde el nuevo test.
- [H] Verificación visual en navegador y publicación pendientes. No se atribuye la captura previa a esta corrección local.

## 2026-12-18 - Macros por alimento registrado
- [C] El empaquetado inicial falló por profundidad de almacenes Git alternos. La lectura se recuperó enumerando las dependencias existentes en el índice temporal. Clonar con disociación y su variante local fallaron por restricciones de sh.exe. Se comprobó crear repositorio independiente con git init y copiar los objetos Git locales antes de aplicar el parche. Árbol resultante correcto y sin dependencias de alternates. Sin commit ni conexiones remotas.
- [C] La fila de Diario y su panel de edición mostraban cantidad y kcal, omitiendo los macros presentes en el registro. Añadido desglose de presentación. Una prueba específica aprobada para porción guardada, diferencia frente a datos de catálogo, panel de edición, ES/EN, día cerrado y ausencia de escrituras. Sin auditorías ni repetición de pruebas anteriores.


## 2026-12-18 - Desayunos utilizables
- [C] Dos pruebas específicas nuevas aprobadas. Ajuste diario de ambos desayunos dentro de ±10 %, expansión explícita de opciones conservando selección y cantidades, elección y recarga con persistencia simulada, interfaz ES/EN sin pendientes y con sugerencias accionables. Primer recorrido HTTP falló NON_JSON_PAYLOAD por fixture sin favorite; diagnóstico aislado confirmó undefined, fixture completado con favorite:false y prueba aprobada. Sin nuevas pruebas generales ni operaciones remotas.

## 2026-12-18 - Menú por prescripción y revisión del coach
- [C] WEEK_INPUT_CHANGED salía antes de construir opciones y la interfaz solo recargaba. Se añadió regeneración explícita con control de revisión. La fórmula de déficit previa era 2.2 por peso de referencia salvo diferencia mayor a 10 kg. [H] Origen histórico exacto de la segunda cifra sin comprobar. [C] Siete pruebas específicas aprobadas con datos ficticios. Menú de 18 a 19 alimentos y 1971 kcal sintéticas con historial simulado, acción bilingüe, pantalla cliente, proteína, propuesta reverse, Diario sin menú y versiones en PGlite, editor y fase ES/EN. El primer intento del editor falló por falta de style en el DOM simulado. Se corrigió y pasó. La prueba PGlite requiere el entorno local de vista previa. Sin cambios SQL, permisos ni despliegue.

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
- [C] pilot-units.test.cjs cubrió conversiones, edición, recarga simulada, ES/EN, gráficas e historial, vista del coach, preferencias aisladas, referencia personal, Diario, verduras sin pesar y Mi menú. Ocho casos aprobados en total. En el primer intento de Mi menú faltó showTab en el simulador. Se completó el simulador y se repitió solo ese caso. Sintaxis local verificada. [H] Sin validación remota de esta versión.

## 2026-12-15 — Correcciones conjuntas del piloto
- [U] Se reportaron dos errores tras guardar peso y hábitos. [C] Se eliminó una lectura redundante y el descarte de respuestas por revalidación del mismo alcance. El manejador duplicaba el aviso en dos paneles. Ocho casos locales de pilot-joint.test.cjs aprobados, con datos simulados. Dos casos de aislamiento fallaron inicialmente porque la simulación liberaba la lista antes de solicitarla. Se corrigió la sincronización y se repitieron solo los fallidos junto con los nuevos. Sintaxis verificada. [H] Sin traza remota para atribuir los avisos a una solicitud concreta. Pendiente comprobar visibilidad real de nombres y coaches con permisos actuales.

## 2026-12-15 — Apertura de Mi menú
- [C] La apertura solo mostraba un botón que combinaba consulta y generación. Se separó la lectura del snapshot vigente. En menu-open.test.cjs fallaron inicialmente el simulador sin foodLabel y el reintento oculto durante el manejo de error. Se corrigieron y pasaron los dos casos fallidos. Cinco casos locales aprobados en total, incluida apertura durante revalidación, restauración con cantidades, semana vacía, incompatibilidad y descarte tardío. Sin escrituras remotas.

## 2026-12-15 — Retiro confirmado en Mis alimentos
- [C] Antes del cambio, al simular suspensión durante la lectura previa hubo 0/1 solicitudes de retiro y al suspender tras el primer guardado hubo 1/2. Cancelación correcta. Tras corregir pilot-inventory.js pasaron los cuatro casos de retiro/cancelación por HTTP local y PGlite desechable con 002-inventory, incluida recarga, el caso de aislamiento/revisión y el de retiro parcial entre filtros. Interfaz simulada. Sin cambios de SQL, RLS, Diario o Mi menú ni acceso remoto.

## 2026-12-15 — Mis alimentos durante la revalidación
- [C] Foco, visibilidad y temporizador de 30 s disparaban una lectura que reemplazaba el inventario por un mensaje de carga. Se conserva el DOM por fila y se descartan respuestas obsoletas durante la suspensión. Primera ejecución 4/5: una prueba esperaba Agregar en Mi inventario. Se adaptó para verificar ambos contadores al cambiar de ámbito y se añadió el caso de interrupción en lote. Final: 6/6 inventory-layout y 1/1 revalidación de sesión compartida (same actor SIGNED_IN). DOM simulado, sin validación visual real ni despliegue.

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

## 2026-12-08 — Diagnóstico focalizado y regresiones de Mi plan
- [C] Leída continuidad y archivos de Auth, composición, UI/transporte de perfil y validación backend. HEAD 61f5405; sin cambios versionados iniciales. No se consultaron datos personales, secretos, SQL remoto, Render o navegador rechazado.
- [C] Causas en código: evento SIGNED_IN limpia macrosUI/composición aun con mismo actor; wrapper async de todos los métodos transforma newId síncrono en Promise, cuya serialización produce operationId={}; createProfileService.save exige string antes de verifySession/transaction. Invalidaciones durante lecturas pendientes podían limpiar la vista por error obsoleto.
- [C] Cambiados solo tres archivos funcionales de conexión a Mi plan: pilot-auth-ui.js delega evento con identidad a sessionChanged; pilot-client-journey.js preserva newId síncrono y suspende perfil antes de revalidación; pilot-profile-ui.js añade suspensión y generación de lecturas, conserva borrador editado/resultado incierto y bloquea reenvío hasta Consultar estado. Logout/cambios de actor/scope siguen limpiando.
- [C] Pruebas focalizadas en client-journey-integration.test.cjs y nutrition-profile-ui.test.cjs: filtro Mi plan: ejecutó cuatro casos nuevos, 4/4; después filtro Mi plan: auth delegates ejecutó únicamente un caso ampliado, 1/1. Total 5/5, sin fallos ni suites repetidas. Dobles/DOM sintético y validación backend previa a transacción; ninguna escritura real.
- [C] Casos: newId string y rechazo de Promise serializada antes de escritura; mismo actor/foco sin clear frente a usuario/cliente/logout con clear; borrador y descarte de error obsoleto; guardado incierto conserva campos e impide segundo POST hasta consulta; Auth delega identidad y mantiene logout.
- [C] git diff --check de cambios funcionales correcto, solo avisos LF/CRLF. No cambios nutricionales, permisos, SQL, backend, otros módulos funcionales, commit/push/despliegue, producción, 3929 ni base recuperada.
- [H] Consulta remota previa a reintento sigue pendiente: solicitada al usuario mediante Consultar estado y respuesta solo presencia/revisión. Mensaje genérico no acredita si hubo persistencia; no se realizó reenvío remoto ni se identificó el intento concreto mediante logs.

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
- [C] Incidencias de preparación sin escrituras externas: lectura de Dockerfile en raíz falló (ruta correcta deployment/Dockerfile); comando de lectura con glob de llaves fue rechazado por parser PowerShell antes de ejecutarse y se corrigió a filtros rg. Primera generación del documento perdió acentos por codificación del pipeline; documento reescrito en UTF-8 y revisado. Ninguna prueba funcional fallida ni ejecutada en esta preparación.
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

## 2026-12-07 — Diagnóstico acotado de DEPENDENCY_COLUMNS_CHANGED
- [U] Recibido JSON manual: BLOCKED_OR_FAILED, stage=dependencies, reason=DEPENDENCY_COLUMNS_CHANGED, rollback=CONFIRMED; preflight NOT_RUN y registros/permisos NOT_CHECKED.
- [C] Lectura focalizada de instrucciones, continuidad, parseBaseline y consulta de columnas. Intento docker inspect del contenedor aprobado falló por permission denied en API Docker y configuración; sin conexión a la base restaurada, reintentos ni cambios de permisos.
- [C] Reutilizado esquema del archivo aprobado vía loadBackup/pg_restore offline, sin exportar/restaurar. Primera tabla pilot_private.complex_macro_scope: gym_id, coach_user_id, client_id, en ese orden, uuid, notnull=true, generated=false.
- [C] Reproducción en PGlite nuevo en memoria, sin datos: consulta antigua devuelve para las tres columnas name/type/generated correctos y ?column?=true; falta notnull. attnotnull notnull se evalúa como operador postfix NOTNULL. El JSON de fallo no contiene el catálogo remoto, por lo que estos observados corresponden expresamente a la reproducción local.
- [C] Cambio mínimo en apply-remote-migrations.cjs: constante COLUMN_METADATA_SQL reutilizada en preflight y prueba, alias explícito attnotnull AS "notnull". Comparación JSON estricta intacta; no otros controles alterados, SQL candidatos intactos.
- [C] Añadida column-metadata.test.cjs. Ejecutado únicamente node --test pilot-backend/activation-drafts/remote-integration-20261201/column-metadata.test.cjs: 1/1 al primer intento. Cubre defecto original, coincidencia exacta con columnas esperadas y rechazo de nullabilidad distinta.
- [C] Sin registros/secretos expuestos, conexiones remotas, aplicación de migraciones, esquema/permisos remotos, Render, producción, 3929/base recuperada, commit, push o despliegue. Pendiente verificación remota de solo lectura; no reejecutar aplicador todavía.

## 2026-12-07 — Preparación y prueba del ejecutor de aplicación manual
- [C] Leídos AGENTS y apartados vigentes, preparación, cuatro SQL, mecanismo privado de respaldo y restauradores. Inspección offline del archivo aprobado mediante pg_restore.exe --schema-only --file=-: sin conexión SQL, exportación nueva, restauración, registros ni credenciales en salida.
- [C] Añadidos apply-remote-migrations.cjs y apply-remote-migrations.test.cjs. Ejecutor fijo a proyecto autorizado, contraseña stdin/memoria, CA y TLS verificados, comprobaciones previas de dependencias, única transacción, locks de escritura de tablas del piloto, parada/rollback, conservación mediante digests y verificación de ACL/RLS/propietarios/objetos antes de COMMIT. Salida JSON sanitizada; no escribe secretos o registros a disco.
- [C] Primer control offline falló BACKUP_DEPENDENCY_SET_MISMATCH antes de conexión: conteo esperado de funciones era 28; archivo aprobado contiene 27. Corregido el ejecutor a 27 y extracción del enum desde el respaldo, que contiene cuatro valores incluido ADMIN. SQL candidatos intactos. Segundo control offline aprobado: 4 migraciones; 10 tablas, 12 funciones y 7 triggers nuevos; 17 tablas, 27 funciones y 12 triggers originales.
- [C] Revisión del ejecutor contempla triggers internos de nuevas FK al comparar metadatos originales; conserva comprobación de triggers previos. TLS del cliente se verifica en el socket autenticado: pg_stat_ssl detrás del pooler describe el salto backend y no sustituye ese control.
- [C] node --test pilot-backend/activation-drafts/remote-integration-20261201/apply-remote-migrations.test.cjs: 7/7 al primer intento. Casos nuevos: parsing del paquete/respaldo; una transacción/locks/comprobaciones antes del commit; discrepancia previa sin DDL; primer error SQL con rollback y diagnóstico oculto; cambio de registros; fallo de permisos; pérdida de respuesta al COMMIT informada como incierta. Control de flujo con dobles, sin pruebas funcionales previas ni SQL remoto.
- [C] Entrega prevista: único bloque PowerShell con Read-Host -AsSecureString, pipeline stdin UTF-8 y liberación de referencias. Sin exportación/restauración, cambios en Render, producción, 3929/base recuperada, permisos adicionales, commit/push o despliegue.
- [H] Esperar JSON agregado del usuario para registrar aplicación remota; preparación local no equivale a migraciones aplicadas.

## 2026-12-06 — Aplicación autorizada; detenida por falta de acceso protegido
- [U] Autorizada exclusivamente la aplicación de las cuatro migraciones existentes de remote-integration-20261201 a fadbkbdbpuoekolfcbjm, en una transacción, con parada al primer error y comprobación previa al commit de conservación y permisos. Reutilizar respaldo aprobado; no modificar SQL ni ampliar permisos. Excluidos producción, 3929, base recuperada, Render, commit/push y despliegue.
- [C] Manifiesto apunta al proyecto autorizado y contiene exactamente cuatro archivos; sus cuatro SHA-256 coinciden. Archivos SQL y manifiesto intactos. Verificación solicitada para esta aplicación; sin repetir pruebas funcionales.
- [C] Respaldo aprobado presente: database.dump de 526811 bytes, roles.sql de 6210 bytes e informe de restauración. Informe de comparación existente PASSED_LOCAL_RESTORE_DATA_COMPARISON: 57 tablas, 334 filas y tres secuencias. No reexportado ni restaurado nuevamente; no accedidas bases locales.
- [C] Sin conector Supabase disponible en las herramientas de esta sesión. Comprobada únicamente presencia, sin revelar valores: variables PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/PGPASSFILE/PGSERVICE/PGSERVICEFILE/DATABASE_URL/PILOT_DATABASE_URL/PILOT_DB_PASSWORD ausentes, al igual que pgpass.conf y .pg_service.conf en ubicación estándar APPDATA/postgresql.
- [C] Detención antes de conectar: cero SQL remoto y cero migraciones aplicadas. Destino efectivo, dependencias actuales, conservación y permisos remotos no verificados. No se intentó autenticación sin credencial ni se repitieron pruebas TLS fallidas. Primera salida de comprobaciones PowerShell ocultó campos por formato tabular; se emitió JSON para obtener resultados legibles, sin discrepancias.
- [H] Requisito mínimo para reanudar: acceso PostgreSQL administrativo al proyecto autorizado mediante canal local protegido, con secreto solo en memoria/entrada privada, nunca por chat ni guardado. Después verificar destino y dependencias antes de cualquier escritura; la autorización de estas cuatro migraciones permanece vigente.


## 2026-12-06 — Evidencia nueva de Render sin repetir consultas
- [C] Leídas capturas Events/Settings aportadas: servicio Live, pilot/isolated-activation, 6b8687f, despliegue 16 de noviembre; Docker Command node server/isolated-pilot.cjs, Auto-Deploy Off. Sin secretos copiados, interacción remota ni cambio de configuración.
- [C] Manifiesto leído para delimitar cuatro archivos de aplicación; sin repetir hashes ni pruebas. Pendiente autorización específica para migración remota y verificación de destino actual desde la conexión de ejecución. Preparación local no equivale a aprobación para escribir.

## 2026-12-06 — Candidato construido y flujo delegado al usuario
- [U] Usuario solicita minimizar tokens y recibir instrucciones breves para ejecutar en Codex y devolver resultados.
- [C] Imagen local twogramms-nutrition-candidate:20261206 construida; prueba de empaquetado aprobada con módulos disponibles, usuario no root, credenciales ficticias y contenedor sin red/puertos. No publicada ni desplegada.
- [C] Cuatro migraciones aplicadas bajo SET LOCAL ROLE postgres en copia completa con permisos originales, sin grants suplementarios; ROLLBACK completado y cero tablas candidatas restantes. Primer intento no llegó a SQL por BOM del manifiesto; corregida lectura en memoria, archivo intacto.
- [C] Panel Render del navegador integrado exige inicio de sesión. Versión desplegada/rollback concreto pendientes de verificar; no autorización de aplicación remota ni commit/push.
- [H] Próxima instrucción breve para Codex: consultar únicamente versión/commit y comando actuales de twogramms-preprod-test en Render, sin cambios ni lectura de secretos. No repetir comprobaciones locales.

## 2026-12-06 — Corrección del ejecutor y recuperación aprobada
- [C] Lectura acotada de GRANT/ALTER de roles y consulta oficial PostgreSQL 17 (sql-grant.html) identificó exigencia de bootstrap superuser. Evidencia nueva justifica reintento.
- [C] restore-manual-backup.cjs inicializa supabase_admin, verifica oid=10 y rolsuper y omite únicamente CREATE de ese rol en memoria. No altera archivo exportado, permisos, políticas ni extensiones. Sintaxis correcta; nuevo ensayo aprobado en twogramms-backup-restore-b76a03f7.
- [C] Roles restaurados sin passwords, archivo completo con propietarios/ACL originales aplicado con exit-on-error y transacción. Metadatos: publicTables=9, publicPolicies=9, publicRlsTables=9. Contenedores previos conservados.
- [C] compare-restored-backup.cjs valida aislamiento y compara COPY del archivo con SELECT/COPY local, usando orden canónico de filas en memoria; secuencias comparadas por valor/is_called. Primer intento 57 tablas, 334 filas, tres secuencias iguales; sin datos en salida. Informe comparison-twogramms-backup-restore-b76a03f7.json privado.
- [C] No red en contenedor, conexión Supabase remota, cambios 3929/base recuperada, reexportación, hashes anteriores, suites funcionales ni migraciones/despliegue. Recuperabilidad lógica local cerrada, alcance externo pendiente.

## 2026-12-06 — Ensayo del respaldo manual con registros y roles
- [C] Leído informe agregado de exportación y tamaños, sin repetir hashes. Catálogo pg_restore --list confirma nueve tablas public, nueve políticas y 57 entradas de datos; roles exportados sin PASSWORD.
- [C] Añadido restore-manual-backup.cjs; sintaxis aprobada. Primer ensayo crea contenedor nuevo con imagen local supabase/postgres:17.6.1.136, red none, sin puertos y socket local. Cluster inicializado con restore_admin; roles importados con ON_ERROR_STOP y --single-transaction.
- [C] Fallo en restore roles: permission denied to grant privileges as role supabase_admin. Estado BLOCKED_OR_FAILED; contenedor conservado, sin pasar a creación de base de validación/restauración de datos. Informe restore-twogramms-backup-restore-3358f106.json en directorio privado del respaldo.
- [C] No scripts SQL del respaldo modificados ni políticas/extensiones eliminadas. Sin conexión remota, servidor 3929/base recuperada, migraciones de aplicación, despliegue o repetición de suites aprobadas. Pendiente diagnóstico acotado del otorgante/rol local; no repetir mismo intento sin corrección fundada.

## 2026-12-06 — Arranque del ensayo y prueba TLS aprobada
- [U] Usuario indica Docker abierto. [C] inspect mostró exited; docker start inició solo twogramms-restore-test.
- [C] Copiada CA pública a ruta temporal única. pg_dump sin contraseña bajo verify-full alcanzó solicitud de contraseña sin error TLS. No exportación ni consultas autenticadas, ni cambios remotos o al servidor 3929/base recuperada.
- [C] Siguiente paso manual: ejecutar backup-remote-manual.ps1 mediante bloque ya preparado; compartir únicamente estado y motivo agregado.

## 2026-12-06 — Incorporación de certificado y bloqueo Docker
- [C] Validado X509 del archivo recibido y guardado certificado público normalizado como supabase-project-ca.crt. Ejecutable exige ruta CA de patrón restringido y verifica vigencia/atributo CA; comprobaciones de ausencia/inyección de ruta, TLS y solo lectura aprobadas.
- [C] Primer intento sin contraseña falló al copiar CA al contenedor; docker inspect con permiso ampliado confirmó motor Linux no disponible (pipe inexistente). No se repitió intento TLS fallido antiguo; intento con nueva CA no alcanzó red. No certificado remoto validado todavía.
- [C] Continuidad actualizada. Sin modificaciones remotas, base recuperada, servidor 3929, contraseñas, permisos o restauraciones. Pendiente Docker Desktop operativo y prueba TLS sin contraseña.

## 2026-12-04 — Diagnóstico TLS acotado
- [U] Intento manual de respaldo falló en TLS. [C] Diagnóstico OpenSSL no ejecutable: binario ausente en contenedor. Diagnóstico alternativo pg_dump sin contraseña reprodujo fallo de validación del certificado, sin exportar datos.
- [C] Consulta oficial confirma uso de CA descargada del panel. Intento HTTPS de certificado público prod-ca-2021.crt devolvió 404; no certificado utilizable. No nueva exportación con contraseña ni cambios de servidor, seguridad, permisos o datos. Pendiente descarga desde panel por usuario.

## 2026-12-04 — Preparación de exportación manual
- [C] Añadidos backup-remote-readonly.cjs y backup-remote-manual.ps1. Docker usa pg_dump/pg_dumpall ya instalados; no instala herramientas, modifica bases ni reinicia contenedores. Salida binaria directa a archivo, errores clasificados sin stderr crudo, destino privado fuera del repositorio.
- [C] node --check y comprobaciones focalizadas de comandos aprobadas. No conectada base remota ni generado respaldo; no probada restauración. Siguiente acción del usuario: introducir credencial de base de prueba en PowerShell y compartir solo estado agregado.

## 2026-12-04 — Comprobación acotada para respaldo manual
- [C] Revisados continuidad y nombres de archivos de conexión/respaldo. No abiertas bases recuperadas. Variables estándar de conexión ausentes; dos archivos estándar de configuración PostgreSQL ausentes.
- [C] docker exec para pg_dump --version inicialmente rechazado por permisos de Docker; reejecución con permiso ampliado confirmó PostgreSQL 17.6. No restauración, hashes ni suites repetidas.
- [C] Consultada documentación oficial de respaldos manuales de Supabase. No herramienta nativa pg_dump/psql detectada en PATH; pg_dump del contenedor disponible. No respaldo generado, conexión remota ni cambios de datos. Pendientes parámetros y autenticación de conexión protegida.

## 2026-12-04 — Consulta pública y panel administrativo
- [C] Primer GET público bloqueado por acceso de red; reintento con permiso ampliado respondió 200 y configuración del destino aislado esperado. No se imprimieron claves ni tokens.
- [C] Sin herramientas MCP dedicadas de Supabase/Render disponibles en esta sesión. Navegador integrado abrió panel del proyecto y terminó en inicio de sesión. Intento de clic sobre estructura transitoria falló antes de la redirección; no efectuó escrituras. Una búsqueda local incluyó directorio scripts inexistente; no se derivaron cambios.
- [C] Pendientes login administrativo, respaldo completo y versión desplegada. No pruebas repetidas, SQL, permisos, despliegue ni cambios en 3929/base recuperada.

## 2026-12-04 — Preparación terminada del paquete revisable
- [C] Añadida selección CLI explícita en isolated-pilot.cjs y referencia en plantilla isolated-pilot.env.example. Añadido isolated-launch-options.test.cjs; ejecución única 2/2 aprobada sin conexión remota: opción exacta, rechazo de opciones ambiguas y proceso CLI sin destino configurado.
- [C] Añadido ACTIVACION_PILOTO.md y nota de vigencia en PREPARACION.md. Cuatro SQL intactos; sin repetición de integridad, restauración, pruebas nutricionales o RLS locales. No ejecutada aplicación remota ni construcción de imagen.
- [C] Búsqueda inicial de Dockerfile en dos rutas supuestas no encontró archivos; leído el existente en pilot-backend/deployment/Dockerfile. No cambio ni prueba fallida del Dockerfile.
- [C] Continuidad actualizada. No cambios de Supabase, Render, permisos, contraseñas, producción, 3929/base recuperada, commit/push ni despliegue. Próxima brecha: evidencia actual del destino/versión y respaldo completo, seguida de autorización específica y aceptación remota.

## 2026-12-04 — Candidato de composición nutricional
- [C] Revisados documentos de continuidad, preparación y composición. Una búsqueda usó rutas inexistentes para complex-infrastructure/client-journey-http; localizada composición real en activation-drafts, sin cambios derivados de esas rutas erróneas.
- [C] isolated-pilot.cjs propaga opción nutritionPilot a los tres servicios existentes. isolated-pilot.test.cjs reutiliza el caso HTTP con variante candidata y aserciones de módulos.
- [C] Primer intento específico bloqueado por EACCES en conexión HTTP localhost. Reejecución con permiso ampliado aprobada: 1/1. Red fetch bloqueada durante prueba; no conexión remota ni credenciales reales. El mensaje DIARY_REQUEST_FAILED corresponde al rechazo anónimo comprobado.
- [C] Sin migraciones, aprovisionamiento, cambios remotos, commit/push, despliegue ni manipulación de 3929/base recuperada. Pendientes Auth real, persistencia de sesión de aplicación y validación del enlace externo.

## 2026-12-03 — Ensayo nuevo de múltiples conexiones
- [C] Releídos únicamente continuidad, guía, runner e informe aprobado restored-rehearsal-1796335879821.json; no repetido el ensayo de 15 comprobaciones. Añadido activation-drafts/remote-integration-20261201/check-multisession.cjs; sintaxis comprobada.
- [C] Runner fija localhost:55432 y crea una base adicional con TEMPLATE twogramms_validation, aplica cuatro candidatos y fixture mínimo ficticio allí, confirma preparación y usa conexiones nuevas con SET SESSION AUTHORIZATION pilot_diary_server. Credencial del contenedor obtenida con ejecución autorizada y transmitida por stdin, sin imprimirla ni guardarla. No cambios de contraseñas.
- [C] Primer ensayo nuevo aprobado: snapshot y replay tras reconectar; dos escrituras físicas simultáneas, un éxito y un 40001; recarga del ganador tras cerrar conexiones; exactamente dos versiones y cero consumos; tabla semanal ausente en base fuente. 5/5, sin intentos fallidos. Informe local-backups/multisession-1796337635743.json.
- [C] Base nueva retenida y nombre registrado en informe. El runner crea pilot_diary_server sin login/superusuario/BYPASSRLS si falta; no altera roles existentes. Grants y objetos candidatos aplicados exclusivamente en la base nueva. Los roles son de ámbito clúster local; no se afirma que su creación sea específica de una sola base.
- [C] No se restauró el dump ni verificaron hashes; no se repitieron suites de UI, nutrición, RLS ni el ensayo transaccional. Sin reinicios o eliminaciones, Supabase remoto, producción, 3929/base recuperada, commit/push o despliegue. Pendiente Auth real/ACL completas, sesiones de aplicación y reversión posdespliegue; no certificados por estas cinco comprobaciones.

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

## 2026-12-01 — Adaptador SQL semanal y ejecución manual del ensayo
- [U] Restauración manual existente declarada por el usuario: contenedor twogramms-restore-test, puerto local 55432, base twogramms_validation, PostgreSQL 17.6, nueve tablas. No se repitió restauración ni comprobación de hashes.
- [C] Intento dirigido docker exec con SELECT current_database: denegado por acceso a Docker; no ejecutado en el contenedor. Prueba TCP: puerto accesible. Intento pg a destino explícito local sin contraseña: SCRAM requiere contraseña; no autenticación completada ni SQL ejecutado. No se intentaron contraseñas alternativas ni cambios de permisos de Codex.
- [C] Añadido server/weekly-menu-store.cjs con load/save parametrizados, actor obtenido de verifySession, validación de scope/semana/snapshot, CAS y operationId. weekly-menu-http.cjs reutilizado con store opcional, carga/guardado SQL y comparación canónica de JSONB, sin nuevas versiones cuando no cambia snapshot. baseRevision de la vista exigida para elegir en modo SQL; dato storageRevision no se almacena dentro del snapshot.
- [C] Opción weeklyMenus propagada en complex-infrastructure/diary-infrastructure, false por defecto; pilot-http usa handler semanal solo si existe weeklyStore. pilot-menu.js transmite revisión opcional al seleccionar. Allowlist .dockerignore ampliada únicamente con módulos semanales requeridos. No se activó ningún servidor, entorno remoto ni composición existente.
- [C] node --test pilot-backend/tests/weekly-menu-store.test.cjs: 3/3 aprobadas al primer intento. Cubre parámetros/actor, rechazo de scope inválido, orden JSONB, recarga sin versiones extras, revisión obsoleta de UI rechazada y transporte opcional de revisión. Dobles de almacenamiento: no prueba SQL real, Auth ni RLS. No se ejecutaron suites previas. node --check de ejecutor y archivos modificados sin errores; git diff --check acotado sin errores, avisos LF/CRLF.
- [C] Añadido rehearse-restored.cjs: destino fijo localhost, contraseña por stdin, uso de cuatro candidatos sin modificar archivos ni verificar hashes nuevamente; fixture con APIs originales, dos gimnasios/tres clientes y consumo anterior; comparación de registros, rollback forzado del paquete, aplicación tentativa, servicios de perfil/inventario/revisiones/Diario, handler/adaptador SQL, CAS/replay, cruces de scope, RLS y ACL privadas, revocación y rollback final. Reporta estados/errores agregados sin credenciales. Revisión estática corrigió el enum de fase a DEFICIT y el actor del caso de rechazo para otro cliente del mismo gimnasio antes de ejecución.
- [C] EJECUTAR_LOCAL.md contiene un único bloque PowerShell que solicita contraseña protegida, usa UTF-8 para stdin y libera la copia de memoria al finalizar; no cambia execution policy. Runner no ejecutado sobre twogramms_validation por el agente. Resultados de las migraciones y validación integral siguen pendientes; no presentarlos como aprobados por pasar pruebas con dobles.
- [C] Alcance de reversión preparada: transacción y savepoints, sin cambios permanentes ni prueba de rollback operativo tras despliegue. ACL complementarias y roles faltantes son locales/transaccionales; no hay certificación de permisos remotos, JWT ni concurrencia entre conexiones. Sin Supabase remoto, producción, 3929/base recuperada, commit, push o despliegue.

## 2026-12-01 — Reanudación Docker bloqueada por permisos de sesión
- [U] Motor Docker 29.9.3 confirmado operativo por el usuario; esta evidencia nueva justifica volver a intentar acceso local, no repetir el ensayo fallido de PGlite.
- [C] Tras leer instrucciones y apartados vigentes, ejecutado docker image ls con formato repository:tag para seleccionar imagen de restauración: sin listado, permission denied al conectar con npipe docker_engine y aviso de acceso denegado a la configuración Docker. docker context show devolvió default con el aviso de configuración. No se leyó contenido de configuración ni credenciales.
- [C] Detención inmediata del trabajo funcional conforme a solicitud. Ningún contenedor creado, imagen descargada, esquema restaurado, adaptador conectado o migración aplicada. Compatibilidad/reversión/RLS con dos gimnasios no ensayadas. No repetidos hashes, auditorías ni suites; sin cambios a permisos, extensiones, políticas, Supabase, producción, 3929/base recuperada, commit/push o despliegue.
- [C] Solo actualizados los tres documentos de continuidad. Impedimento concreto: acceso de esta sesión a Docker; no afirmar indisponibilidad del motor. Requisito siguiente: sesión con acceso autorizado a su API local.

## 2026-12-01 — Intento de restauración de exportación aportada
- [C] Lectura focalizada de continuidad, PREPARACION/VALIDACION/manifest del paquete, contrato 004 y puntos del backend relevantes al adaptador. Archivo aportado: twogramms-pilot-schema-20261201.sql, 321150 bytes, SHA-256 0e4cc098dd561c9e432241e4431452bfdd8078c8e8c1a6ac63541b20e5791984. Procedencia de proyecto [U], no autenticada independientemente. Sin exportación remota nueva.
- [C] Añadido activation-drafts/remote-integration-20261201/restore-export-local.cjs: verifica tamaño/hash, copia con hash idéntico a directorio nuevo, verifica cuatro hashes SQL, registra procedencia y trata la restauración como transacción. Solo elimina directivas cliente restrict/unrestrict; no suprime SQL de servidor. No ejecuta migraciones automáticamente.
- [C] Primer intento falló al parsear BOM del manifest JSON, antes de abrir una base; corregida únicamente la lectura BOM. Segundo intento creó PGlite independiente en local-backups/schema-rehearsal-20261201-CYIXsc/database, falló con 0A000 por pg_stat_statements no disponible, ejecutó rollback y contó cero tablas de aplicación. Base cerrada, fuente intacta, cuatro hashes de migraciones confirmados. Conservados archivos del intento y provenance.json, sin borrar datos.
- [C] docker version informó motor npipe no disponible y acceso denegado a configuración; no se inició ni modificó Docker. No encontrados psql/initdb en PATH; comprobación dirigida localizó PostgreSQL 17 en Program Files. No localizado supabase_vault.control en el directorio de extensiones consultado; no se afirma ensayo nativo de esa dependencia.
- [C] Añadido restore-export-native.ps1 para clúster nuevo localhost, copia exacta, psql con single-transaction/ON_ERROR_STOP y parada del clúster propio conservando archivos. Invocación bloqueada por política de ejecución de scripts de PowerShell antes de ejecutar el runner; no se eludió ni cambió la política. Runner nativo queda sin validar.
- [C] Resultado: restauración no completada; adaptador no conectado, cuatro migraciones no aplicadas/ensayadas, RLS de dos gimnasios y reversión integral pendientes. No confundir rollback del dump con validación del rollback del paquete. No ejecutadas suites anteriores ni check-menu-storage.cjs; sin Supabase, SQL remoto, producción, 3929/base recuperada, permisos remotos, commit/push o despliegue.
- [H] Próximo paso concreto: iniciar Docker Desktop y preparar motor PostgreSQL compatible con las extensiones Supabase para restaurar esta copia. Después resolver/documentar roles y ACL no incluidos antes del ensayo integral; no inferirlos como equivalentes al remoto.

## 2026-12-01 — Comprobación de precondición para ensayo integral
- [C] Leídas entradas vigentes de continuidad, PREPARACION.md y manifest.json del paquete. Búsqueda por nombres de dumps, snapshots, esquemas, restauraciones y manifiestos dentro del repositorio, excluyendo dependencias/Git y contenido de directorios database. Inspeccionados únicamente metadatos de respaldos y referencias del restaurador local.
- [C] transfer-3927/source.tar.gz presente y SHA-256 coincidente con su manifiesto, cuyo sourcePort es 3927. verification.json de la base recuperada registra verificación del 2026-11-27; no prueba procedencia del proyecto remoto ni copia actual de su esquema. No leídos registros, no abierta ni copiada la base recuperada, no ejecutado restore-local-preview.cjs.
- [C] Cuatro hashes de SQL coinciden con el manifiesto del paquete. No localizada en el alcance revisado restauración adecuada con procedencia remota verificable. No se afirma ausencia de respaldos fuera del repositorio.
- [C] Detención conforme a instrucción expresa: adaptador sin conectar, cuatro migraciones sin ensayar, conservación/compatibilidad/reversión integral y nueva validación RLS pendientes. Sin pruebas repetidas, intentos de migración, llamadas Supabase, cambios funcionales/SQL, reinicios, producción o Git de escritura. Solo actualizados los tres documentos de continuidad.

## 2026-12-01 — Paquete candidato para integración remota
- [C] Leída continuidad y SQL focalizado. Configuración MCP acredita referencia del piloto y read_only=true; no repetida consulta de public. Solo SELECT remotos de metadatos: dependencias presentes y objetos candidatos ausentes. Intento de identificación por settings opcionales devolvió NULL; se recurrió a configuración local, sin inferir identidad de ese resultado.
- [C] Una consulta con dos SELECT solo devolvió el último resultado; se sustituyó por un único SELECT JSON para recuperar metadatos privados, sin repetir list_tables. Lecturas iniciales de continuidad truncadas; ampliadas con búsquedas focalizadas de decisiones/historial relevantes.
- [C] Respaldados tres documentos en local-backups/remote-preparation-20261201 y verificados SHA-256. Creado activation-drafts/remote-integration-20261201 con 001-profile-history.sql, 002-inventory.sql, 003-nutrition-reviews.sql (copias exactas verificadas), 004-weekly-menu-storage.sql, manifest.json, PREPARACION.md, VALIDACION.md y check-menu-storage.cjs.
- [C] Nuevo contrato SQL conserva versiones semanales, scope/actor, target, CAS e idempotencia, RLS forzado y ACL mínimas; no modifica registros existentes ni Diario. Payload opaco requiere validación del servicio; no conectado todavía al backend semanal.
- [C] Única prueba ejecutada: node pilot-backend/activation-drafts/remote-integration-20261201/check-menu-storage.cjs, aprobada al primer intento. PGlite en memoria con fixture reducido y dos gimnasios ficticios; no certifica Auth remoto, paquete completo o persistencia entre procesos. Sin pruebas aprobadas repetidas.
- [C] Preparados procedimiento de respaldo/restauración/reversión y matriz de validación futura; no ejecutados contra remoto. Sin cambios a código funcional, manifiesto histórico, 3929/base recuperada, producción, Supabase, Render ni operaciones Git de escritura. Pendientes ensayo completo en restauración desechable y adaptador del menú.

## 2026-11-30 — Precondición de aislamiento remoto no verificable
- [C] Lectura focalizada de AGENTS/continuidad, isolated-pilot.cjs, plantilla isolated-pilot.env.example, complex-infrastructure.cjs y puntos de composición de diary-infrastructure.cjs. Lanzador restringe proyecto/origen, no activa nutritionProfiles/clientJourney; composición optativa existe. No auditoría general ni revisión de datos de clientes.
- [C] Comprobadas solo presencias booleanas de variables de configuración/acceso del proceso para Supabase/Postgres: ausentes. No se imprimieron valores, claves ni conexiones. Búsqueda limitada de archivos .env del repositorio, excluidos respaldos/dependencias: sin coincidencias. No se inspeccionaron almacenes personales de credenciales.
- [C] Intento inicial de comprobación de variables falló por un paréntesis extra en el comando Node, antes de ejecutarse; corregido y obtenido el resultado anterior. Sin intento de conexión SQL ni repetición del diagnóstico histórico 28P01.
- [C] Descubrimiento de herramientas: sin conector Supabase activo; búsqueda de plugins encontró Supabase disponible con installed=false. Emitida sugerencia de instalación/conexión; no confirmada. No se hicieron peticiones al proyecto remoto ni escrituras, y no se verificó su separación efectiva de producción.
- [C] Por condición explícita del usuario, detenida la integración. Módulos conectados en esta sesión: ninguno. Pruebas remotas de persistencia/RLS/rechazo: no ejecutadas; suites locales previas: no repetidas; enlace remoto de validación: no acreditado. Solo continuidad modificada; sin código, SQL, permisos, cuentas, servicios remotos, commit, push, despliegue o cambios a 3929/base recuperada.

## 2026-11-30 — Selección incremental e intercambiabilidad nutricional
- [C] Modificados solo pilot-menu.js, domain/weekly-menu.cjs, server/weekly-menu-http.cjs y pruebas de menú, además de continuidad y utilidades locales de validación. La UI deja de vaciar/redibujar el contenedor al elegir: actualizadores conservan nodos/orden/detalles, parchean porciones y totales, restauran scroll y descartan respuestas obsoletas; aria-busy y guardia busy evitan doble envío.
- [C] chooseWeekly reinicia desde alternativas estables y ajusta solo cantidades con fitRecipe/calculatePortion sobre referencias originales. Busca mejoras acotadas contra las cuatro metas, recalcula totales/diferencias y devuelve READY solo dentro de tolerancia; de lo contrario SELECTION_UNRESOLVED/NO_FEASIBLE_PORTIONS. Handler permite guardar, consultar y cambiar ambos estados; opciones base inmutadas, sin cantidades acumulativas. Sin cambios de Diario.
- [C] Primer ensayo de menu-interchange.test.cjs: dos casos aprobados y uno fallido al comprobar el límite 2x. Evidencia nueva: fitRecipe infería la referencia dividiendo cantidades ya redondeadas entre factor y podía superar ligeramente el límite original. Corregido usando cantidades del recetario; también normaliza selecciones de snapshots anteriores fuera de los límites. No se relajó la prueba.
- [C] node --test pilot-backend/tests/menu-interchange.test.cjs pilot-backend/tests/weekly-menu.test.cjs: 8/8. Incluye 81 combinaciones del fixture generado (17 ajustadas), nutrientes desde fuentes/porciones, límites, recetas/estados/verduras, idempotencia/independencia del recorrido, objetivo inalcanzable, UI incremental, fallos/red tardía, orden, HTTP/persistencia/aislamiento y ES/EN. Pruebas anteriores de menú actualizadas al contrato nuevo de ajuste, sin suites ajenas.
- [C] Añadido caso HTTP para guardar/recargar SELECTION_UNRESOLVED y volver a elegir; ejecutado con la prueba de nodos/scroll tras limpiar aria-busy en clear: 2/2. Total nueve casos distintos aprobados. Prueba de UI con DOM simulado verifica identidad de nodos, detalles abiertos, scroll durante petición, cero llamadas a consumo y descarte tras clear; no equivale a revisión visual en navegador real.
- [C] Ejecución adicional del caso all 81 con TWOGRAMMS_MENU_FIXTURE apuntando al snapshot semanal existente, en solo lectura: 81 válidas, 40 ajustadas, cero no resueltas. Comprueba cada cantidad con calculatePortion, límites culinarios, VEGETABLE_ZERO, orden de opciones, totales/diferencias e igualdad tras recarga y distintos recorridos de selección.
- [C] Launcher local-backups/menu-interchange-preview.cjs reutiliza el proxy existente hacia 61191, monta el handler nuevo solo para /api/menu y adapta lecturas de perfil/inventario/sesión por HTTP. Copia únicamente snapshots de menú a un directorio propio, sin acceso SQL ni bases. Puerto 64746; no reiniciados servidores previos, 3929 ni base recuperada.
- [C] local-backups/validate-menu-interchange.cjs verificó las 81 combinaciones por HTTP real en 64746 contra el resultado del dominio: 81 READY, 40 con ajustes, cero no resueltas. Restaurada selección inicial, recarga idéntica, hashes de archivos del menú fuente intactos; página/asset HTTP 200 y asset exacto. Reporte sin credenciales ni identificadores personales: local-backups/menu-interchange-preview/validation-81.json. No escrituras en Diario; no SQL, permisos, servicios remotos, commit, push ni despliegue.
- [C] Límites: búsqueda discreta acotada, no certifica imposibilidad matemática; cobertura limitada al recetario y cantidades existentes, patrón diario repetido, archivos locales y revisión visual humana pendiente.

## 2026-11-30 — Estabilidad visual de opciones
- [C] Causa: draw insertaba meal.selected primero en un Map y numeraba según ese orden. Cambio funcional de una línea en pilot-menu.js: para weekly, presentar meal.options directamente, cuya posición ya es persistente; conservar el comportamiento provisional existente.
- [C] Añadida prueba weekly UI preserves option order and numbering after selection and reload. Ejecutado únicamente node --test --test-name-pattern='weekly UI preserves option order' pilot-backend/tests/weekly-menu.test.cjs: 1/1 aprobada, sin fallos. Recorre posiciones 3, 2 y 1 en cuatro comidas y recrea la UI en cada paso; comprueba orden, numeración, indicador, opciones inmutadas y cero registro de consumo. Persistencia simulada con el selector de dominio existente, sin nueva escritura de prueba en bases.
- [C] Launcher auxiliar local-backups/menu-order-preview.cjs reutiliza createMenuPreview sin modificarlo, proxy de 55868 hacia la instancia semanal 61191. Página y asset verificados por HTTP 200, asset igual al archivo en disco. No se tocaron backend, algoritmo, SQL, servicios remotos, Git de escritura, 3929 ni base recuperada. Sin reinicios; revisión visual humana del orden pendiente.

## 2026-11-30 — Corrección de selección semanal
- [C] Causa: chooseWeekly devolvía el menú anterior al exceder ±10 %, y weekly-menu-http omitía guardar cuando existía notice. Corregidos ambos puntos; pilot-menu.js informa elección guardada fuera de tolerancia en ES/EN. Totales y diferencias corresponden a las opciones elegidas. No se modificó código de Diario.
- [C] Ampliada prueba HTTP existente con clicks de UI, combinación real fuera de tolerancia, persistencia tras recrear vista/handler, retorno a combinación válida y contador de llamadas de consumo en cero. Ejecutado node --test --test-name-pattern='weekly HTTP|weekly UI' pilot-backend/tests/weekly-menu.test.cjs: 2/2 aprobadas. Primera corrida HTTP falló por un selector del fixture que buscaba una receta repetida entre desayuno y colación; corregido para localizar la tarjeta dentro de su comida.
- [C] Búsquedas iniciales con glob literal en Windows fallaron; resueltas usando rutas concretas. Get-NetTCPConnection denegado; netstat no mostró listener en el puerto semanal anterior. Iniciado el launcher semanal existente con su almacenamiento independiente; nuevo puerto 61191. GET de página y pilot-menu.js: 200 y contenido del asset idéntico al archivo corregido. No se hicieron pruebas sobre la base recuperada ni se reinició 3929. Revisión visual humana pendiente.
- [C] Alcance: tres archivos funcionales, prueba semanal y continuidad. Sin SQL, permisos, Supabase, Render, commit, push ni despliegue.

## 2026-11-30 — Primera implementación del generador semanal
- [C] Respaldo previo SHA-256 de pilot-menu.js, composición local y continuidad en local-backups/weekly-menu-20261130-132317. Nuevos weekly-menu.cjs, weekly-menu-http.cjs, local-weekly-menu-preview.cjs y tests/weekly-menu.test.cjs. Modificado únicamente módulo de menú y conexión optativa weeklyMenuDirectory en composición local; modo provisional anterior conservado por defecto.
- [C] weekly-menu reutiliza generateDailyMenu/recetas y calculatePortion/sumNutrition. Pruebas exploratorias de prescripciones mostraron cobertura insuficiente con escalado uniforme; añadido ajuste independiente acotado de cantidades culinarias (0.5–2 veces referencia) calculado desde el alimento versionado, conservando estado de pesaje y verduras sin pesar. Ejemplo sintético final 150 P/250 C/65 G, 2185 kcal: READY con tres recetas por comida. No se modificaron fuentes ni fórmulas.
- [C] Persistencia local de menú/elecciones por semana y scope usando hashes de clave, snapshots JSON, cola por clave y escritura temporal/rename. Autenticación y lecturas autorizadas existentes antes y después de generar. Relectura tras cambio de insumos bloquea vigencia; no sobreescribe un menú incompatible ni mezcla scopes.
- [C] Único archivo de pruebas ejecutado: node --test pilot-backend/tests/weekly-menu.test.cjs, 4/4 sin fallos. Comprueba 12 alternativas distintas por comida, totales recomputados, VEGETABLE_ZERO, presencia de favoritos, límites ±10 %, falta de coach/alimentos, persistencia tras recrear handler y cambio de semana, elecciones, aislamiento/origen, invalidación por prescripción/inventario y UI ES/EN. HTTP con dobles autorizados y filesystem temporal; no nuevas suites PGlite ni pruebas previas repetidas.
- [C] Instancia independiente iniciada con launcher nuevo: puerto 59503, base propia persistente weekly-menu-preview-20261130. Preparación de demo mediante APIs locales existentes: perfil ficticio, aprobación por coach ficticio y catálogo seleccionado; consulta real devolvió READY 3/3/3/3 para semana 2026-11-30–2026-12-06. No se modificó servidor 3929/base recuperada, no pruebas sobre datos recuperados, SQL, servicios remotos, Git ni despliegue.
- [C] Limitaciones comunicadas: mismo patrón diario siete días, recetas/porciones acotadas y sin enlace culinario de alimentos personales, falta regeneración manual ante cambio dentro de semana, persistencia de archivo solo local. Pendiente validación visual humana; la aprobación de pruebas no acredita aptitud para producción.

## 2026-11-30 — Selección múltiple de inventario
- [C] Respaldados UI, dos pruebas y tres documentos antes de editar, con SHA-256 verificados en local-backups/inventory-multi-20261130-094149. Cambios funcionales solo en pilot-inventory.js; adaptadas inventory-layout.test.cjs e inventory.test.cjs.
- [C] Casillas, Map de borrador por alimento, categorías metadata, CTA con contador y guardados secuenciales mediante contrato existente. Refresh reconcilia alimentos ya guardados/no disponibles; clear/cambio de scope borra borrador. Snapshot y fuente permanecen intactos; favoritos/retirada mantienen aria-label y favoritos aria-pressed. Controles y listado compactos con adaptación móvil.
- [C] Ejecutado node --test pilot-backend/tests/inventory-layout.test.cjs pilot-backend/tests/inventory.test.cjs: 9/10 contando contenedor. Falló el nuevo fixture al buscar casillas después de cambiar scope sin abrir Catálogo (la vista inicial mostraba inventario). Corregida esa navegación; ejecutado solo --test-name-pattern='multiple checks': 1/1. Total nueve casos distintos aprobados, 10/10 con contenedor, incluidos seis subcasos PGlite de inventario existente. No se ejecutaron suites generales.
- [C] Pruebas nuevas verifican selección entre búsqueda/categoría/ES-EN, deduplicación, limpieza de scope/sesión y continuación tras fallo parcial sin repetir guardados confirmados. Regresiones verifican favoritos, retiro, alimentos personales, persistencia y aislamiento por HTTP/PGlite.
- [C] Lectura HTTP de /pilot-inventory.js en 3929 confirma asset anterior en memoria. Sin reinicios ni cambios a base recuperada. Consulta de procesos vía Get-CimInstance denegada; búsquedas con comodín de ruta Windows fallaron, sin efectos. No se intentó escalación ni nueva base. Pendiente recarga controlada del servidor y validación visual. Sin SQL/backend/remotos/Git.

## 2026-11-29 — Composición local del recorrido autenticado
- [C] Respaldo SHA-256 previo en local-backups/pilot-integration-20261129-3e6a5039 de .dockerignore, pilot-http.cjs, diary-infrastructure.cjs, complex-infrastructure.cjs, pilot-auth-ui.js y continuidad; observador respaldado antes de añadir clear. Añadidos nutrika/pilot-client-journey.js y pilot-backend/tests/client-journey-integration.test.cjs. Cambios conservan el trabajo previo sin restaurar versiones.
- [C] Opción clientJourney monta servicios de inventario/evaluaciones y handler de menú actuales, activa perfil y publica sus assets. Bootstrap Auth selecciona la composición nueva solamente con dicha opción. Pantallas de cliente/coach conservan controles de Auth y alta; APIs conservan verificación de sesión y origen. Las rutas de demo se retiran de la candidata. No cambió isolated-pilot.cjs.
- [C] Primera ejecución: 20/21 aprobadas; el caso nuevo de API falló porque el doble HTTP construía host con puerto undefined, sin listener. Corregido el fixture con dirección local válida, sin abrir sockets: seis casos nuevos aprobados. Ampliado con control de scope y comprobación de empaquetado: seis aprobados, uno falló porque el escáner interpretó requires virtuales del bundle como archivos del servidor. Tratado explícitamente el constructor del bundle, ya ejecutado por la prueba de rutas: caso de empaquetado aprobado. Total final: siete casos nuevos y 15 regresiones Auth aprobados, sin repetir suites generales.
- [C] Verificados scripts/roots únicos en cliente, coach y callback; activos disponibles, dependencias de empaquetado, rutas sintéticas ausentes, rechazo sin sesión/origen ajeno, limpieza al revocar/cambiar scope/logout, descarte de respuesta tardía y selector ES/EN. Sintaxis de seis archivos JS/CJS modificados aprobada. No son pruebas end-to-end con Auth/SQL reales. Una consulta inicial de lectura usó expansión de llaves incompatible con PowerShell; corregida con rutas explícitas.
- [C] No se arrancó la candidata contra servicios remotos ni se reiniciaron previews existentes; no se modificaron bases, SQL, permisos, Supabase, Render o Git. Pendientes compatibilidad del entorno aislado, alta/acceso/recuperación bilingüe, validación visual y recorridos reales entre gimnasios. No ejecutar migraciones ni invitar clientes a la demo como siguiente acción automática.

## 2026-11-29 — Revisión de continuidad y aptitud para entrega
- [C] Lectura focalizada de documentos, estado Git, composición local/remota, menú, almacenamiento, verificación de restauración y turnos recientes de cuatro chats relacionados. No se ejecutaron suites ni se reabrieron decisiones nutricionales. Se identificó desactualización del cierre del 27 causada por interrupción por tokens durante el traslado.
- [C] Lanzador persistente apunta a persistent-preview-recovered-3927; archivo verification.json registra comprobación de 26 tablas el 27. Consultas GET actuales: 3929/3928/3926 HTTP 200; 3929 persistent=true, perfil/objetivos presentes, ocho seleccionados, 41 alimentos disponibles y API de evaluaciones accesible. No se inspeccionaron ni publicaron credenciales o identificadores personales; no se afirma nueva verificación integral de restauración.
- [C] Primer GET loopback fue bloqueado por sandbox EACCES; repetición de lectura local con permiso revisado fue aprobada y obtuvo los resultados anteriores. Sin reinicios o modificaciones de datos.
- [C] Brecha de entrega confirmada: isolated-pilot no activa nutritionProfiles y la composición remota no monta inventario/menú/evaluaciones; allowlist Docker incompleta para los módulos nuevos. Es diagnóstico del código local, no certificación del entorno remoto. Autenticación/provisionamiento real existen como base y deben reutilizarse. Persistencia de menú/cobertura culinaria y validación visual/bilingüe integral pendientes.
- [C] Solo se actualizaron tres documentos con respaldo previo SHA-256 en local-backups/state-review-20261129-*. Sin SQL, servicios remotos, Git de escritura o pruebas repetidas. Solicitud actual no autoriza despliegue ni migración.

## 2026-11-27 — Registros anteriores localizados tras cambio de URL
- [U] Usuario reporta registros desaparecidos al cerrar pestañas y abrir 3929.
- [C] Consultas de solo lectura confirman que 3929 está vacío y separado. 3925 conserva perfil, 15 seleccionados y 1 día de consumo; 3927 conserva perfil, 8 seleccionados, 1 día de consumo, 3 pesos y 2 días de hábitos en el periodo consultado 2026-10-28 a 2026-11-27. No hubo borrado comprobado. Vista anterior accesible mediante 3928.
- [C] Respaldados snapshots API de perfil/objetivos, inventario, seguimiento del periodo y evaluaciones disponibles en pilot-backend/backups/recovered-preview-1795820318131, con hashes SHA-256 y sin tokens. Son snapshots de lectura, no un dump completo ni una migración restaurable garantizada. 3925 no ofrece la API de evaluaciones; ausencia registrada.
- [C] Sin reinicios ni cambios de registros, SQL o servicios. Pendiente trasladar datos a persistencia con conservación verificable de identidades, versiones e historial; no indicar que ya se trasladaron ni pedir al usuario volver a capturarlos.

## 2026-11-27 — Persistencia local
- [C] Respaldo SHA-256 verificado de cinco archivos en local-backups/durable-preview-20261127-164515/manifest.json. Modificados server/local-nutrition-preview.cjs y local-preview/nutrition.js. Añadidos server/local-preview-storage.cjs, server/local-persistent-preview.cjs y tests/local-persistent-preview.test.cjs; actualizada continuidad. Ningún archivo SQL modificado.
- [C] Primer caso falló porque el helper de prueba añadía operationId al comando de inventario, cuyo contrato exacto no lo admite. Corregido solo el fixture; dos casos aprobados. Ampliado el primer caso con terminación abrupta de proceso desechable y recuperación de lock: aprobado. No se repitieron suites generales.
- [C] Prueba usa procesos Node separados y directorios ficticios en pilot-backend/backups/persistence-tests. Verifica igualdad exacta de respuestas de perfil/objetivos/vínculos, inventario/favoritos, Diario, seguimiento y fase tras cierre normal y terminación abrupta; identidades estables, tokens renovados/anteriores rechazados, bloqueo simultáneo, otro gimnasio denegado y consulta coach. Directorio parcial se rechaza sin borrar el archivo testigo.
- [C] Puerto 3929 verificado libre e iniciado oculto. Logs en carpeta de respaldo. HTTP verificó data-persistent, bootstrap exacto, sesión persistente, lectura autorizada, origen externo 403 y vistas previas 3926/3928 disponibles. No se sembraron registros de prueba en la instancia 3929. Revisión visual pendiente. Sin servicios remotos, cambios de permisos o Git.

## 2026-11-27 — Progreso histórico
- [C] Respaldo SHA-256 de siete archivos verificado en local-backups/progress-targets-20261127-161215/manifest.json. Modificados pilot-client-home-ui.js, pilot-tracking-ui.js, bootstrap nutrition.js y allowlist local-menu-preview.cjs. Añadido progress-target-history.test.cjs; actualizados tres documentos.
- [C] Tres pruebas nuevas aprobadas: dos versiones con distintos macros, día sin vínculo, día parcial, objetivo actual cambiado sin recalificar registros, snapshots inmutados, cobertura y detalle ES/EN, ausencia de promedio contra objetivo actual y limpieza ante fallo/respuesta tardía. Tras pulir traducción de entrenamiento y estado sin días evaluables se repitieron esos tres casos: 3/3. Dos regresiones específicas de summarize y habitRates/macroProgress aprobadas. Sin fallos funcionales; no se ejecutaron suites generales ni SQL.
- [C] Sintaxis de ambos componentes comprobada. Proxies 3926/3928 identificados por PID/comando y reiniciados; bases 3925/3927 conservadas. HTTP verificó assets exactos. Sin escrituras de prueba en vistas existentes, servicios remotos, permisos o Git. Verificación visual humana pendiente.

## 2026-11-27 — Objetivos históricos del Diario
- [C] Respaldo SHA-256 verificado de seis archivos en local-backups/diary-targets-20261127-155718/manifest.json. Modificados nutrika/pilot-diary-ui.js, bootstrap nutrition.js y allowlist local-menu-preview.cjs; añadido tests/diary-target-history.test.cjs y actualizada continuidad.
- [C] Dos casos específicos aprobados en PGlite desechable con transporte y UI: asignación INITIAL, registro de día cerrado, aprobación posterior del coach, conservación exacta de registro/objetivo histórico, nuevo objetivo en día vacío actual, ES/EN y ausencia de inferencia ante vínculos faltantes/null/revisión o recordId distintos. Después se corrigió mensaje heredado sobre aprobación del coach y se repitieron solo esos casos: 2/2 aprobados.
- [C] Sintaxis UI verificada; HTTP comprobó archivos exactos en 3926/3928 tras reiniciar únicamente proxies identificados por PID/comando. Sin reinicio de bases, SQL, servicios, fórmulas, Git ni cambios remotos. Consultas iniciales a rutas de pruebas/servicio no existentes y glob literal Windows fallaron; localización posterior de rutas concretas resolvió la lectura. Ninguna prueba funcional falló. Revisión visual pendiente.

## 2026-11-27 — Consulta del coach
- [C] Respaldo SHA-256 verificado de seis archivos en local-backups/coach-observer-20261127-154934/manifest.json. Añadidos nutrika/pilot-coach-observer.js y tests/coach-observer.test.cjs; modificados bootstrap nutrition.js y servidores locales local-nutrition-preview.cjs/local-menu-preview.cjs para servir/conectar la UI. Actualizados los tres documentos.
- [C] Dos pruebas específicas aprobadas: lectura real de alimento/cantidad/totales/peso/hábitos, ES/EN, fechas vacías, ausencia de controles de escritura, rechazo del coach al escribir Diario/peso, rechazo de otro gimnasio/cliente, datos originales intactos, respuestas tardías de otro scope descartadas y limpieza ante error.
- [C] Primer intento HTTP falló por sandbox EACCES; mismo caso ejecutado con permiso local aprobado pasó 2/2. Consulta CIM inicial bloqueada; escalada de lectura permitió identificar proxy 3926 por PID/comando. No fallo funcional observado. Sintaxis de UI/bootstrap verificada.
- [C] Reiniciado solo proxy visual 3926 y añadido proxy 3928 hacia 3927 mediante launcher en carpeta de respaldo. HTTP verificó assets exactos y lectura autorizada en ambos. No reiniciados 3925/3927, no se sembraron datos ni consumos en instancias existentes. Verificación visual humana pendiente. Sin SQL, Supabase, Render, producción ni Git.

## 2026-11-27 — Fases y evaluaciones implementadas en candidato local
- [C] Respaldo SHA-256 previo en local-backups/nutrition-reviews-20261127-110436. Añadidos candidato complex-nutrition-reviews.sql, nutrition-review-service.cjs/http.cjs, pilot-reviews.js, local-review-demo.cjs y dos pruebas específicas. Adaptados lanzador/bootstrap locales, referencia de fase en profile-ui/locale y continuidad.
- [C] SQL reutiliza nutrition_authorize, bloqueos de gimnasio/perfil, ACLs restrictivas y RLS forzado; ningún acceso directo de navegador ni del rol servidor a tablas nuevas. Funciones definer solo para rol controlado. Verifica campos exactos, revisión, target, confirmación, fechas y token de evidencia regenerado en transacción. Historial y recibos rechazan UPDATE/DELETE.
- [C] Primera ejecución nutrition-reviews.test.cjs: un subcaso falló al comprobar un rechazo síncrono con assert.rejects; save se hizo async para mantener contrato Promise sin relajar validación. Segunda ejecución aprobada. Ampliada con rollback tras insertar evento y reapertura explícita: seis subcasos aprobados (7/7 runner). Cubre todos los tipos de decisión, cambio de evidencia, idempotencia/concurrencia, snapshot histórico, ajuste por aprobación existente, cierre sin reset, nuevo inicio, mismo/otro gimnasio, roles, revocación y SQL directo.
- [C] nutrition-review-ui.test.cjs: 2/2 aprobadas sobre composición HTTP/PGlite real y transporte. Coach confirma inicio, revisa cobertura y cierra; cliente solo lee historial ES/EN; rechazo de escritura cliente, origen ajeno y respuesta tras cambio de sesión. Sintaxis de archivos modificados comprobada. No se repitieron suites generales.
- [C] Demo nueva 3927 iniciada oculta con perfil/objetivos calculados y observaciones ficticias. Verificación HTTP de solo lectura: banner explícito, fase activa, evidencia de 14 días con 3 pesos/2 hábitos/0 consumos y 3926 disponible. Revisión visual humana pendiente. Sin Supabase, Render, producción, commit, push o despliegue.

## 2026-11-27 — Alcance necesario para evaluación de cierre
- [C] Consultados pilot-tracking-service.cjs, client-profile-service.cjs, referencias de complex-profile-proposals.sql y archivos de dominio para confirmar capacidades existentes. La lectura devuelve registros, objetivos y su vigencia; no hay entidad persistida de fase/evaluación/decisión.
- [C] No se repitieron pruebas ni se implementó una UI que simule un cierre guardado. Solo continuidad respaldada con SHA-256 en local-backups/review-scope-* y actualizada con propuesta y bloqueo de autorización. Sin cambios de código, SQL, servicios remotos o Git.

## 2026-11-27 — Referencia diaria de reverse en Mi plan
- [C] Respaldo SHA-256 de siete archivos en local-backups/reverse-view-20261127-105022. Cambiados pilot-profile-ui.js, pilot-profile-locale.js, allowlist del overlay local y nutrition-profile-ui.test.cjs, además de continuidad. No se cambió el cálculo original.
- [C] Primera prueba: 1/2, faltaba el selector porque se pasaba kcal al adaptador que acepta solamente proteinG/carbsG/fatG (INVALID_MANUAL_MACROS). Corregido el argumento de UI y fixture, sin debilitar validación. Repetidos únicamente los dos casos client reverse projection: 2/2 aprobados.
- [C] Verificadas semanas completas exactas respecto al motor, perfil vinculado frente a perfil/propuesta posteriores, macros actuales, idioma dinámico, cero escrituras y estados sin vínculo/mantenimiento/sin objetivo.
- [C] Reiniciada exclusivamente la capa visual 3926 tras verificar proceso; PGlite 3925 intacto. HTTP comprobó assets exactos y PilotNutritionPlanning disponible en bundle. Sin SQL, backend, fórmulas, Diario, servicios remotos o Git. Consulta inicial de ruta application/client-profile.cjs no existente se sustituyó por rutas comprobadas.

## 2026-11-27 — Selectores claros de hábitos
- [C] Respaldo SHA-256 en local-backups/habit-select-20261127-103308. Modificado solo pilot-tracking-ui.js y continuidad. Selectores accesibles para sueño/estrés con valores persistidos 1–5 y opción vacía.
- [C] Primer ensayo falló por comparación estricta de arrays de distintos contextos VM, no por datos diferentes. Corregida la comparación del fixture: opciones, valores 4/2, envío 5/null e inglés aprobados. HTTP comprobó asset actual; sin reinicio. Sin SQL, backend, Git ni servicios remotos.

## 2026-11-27 — Significado de escalas de hábitos
- [C] Respaldo SHA-256 en local-backups/habit-scales-20261127-055252. Modificados pilot-tracking-ui.js, allowlist de assets del overlay local y continuidad. Ayudas ES/EN para los cinco niveles y asociación accesible con los inputs.
- [C] Verificación focalizada en DOM simulado aprobada: textos, ambos idiomas, rango 1–5 y conservación de valores 4/2 del fixture. HTTP asset exacto aprobado. Reinicio exclusivo del proceso de overlay identificado por puerto/comando; 3925 intacto. Primer rg con comodín literal Windows falló y se sustituyó por rg con -g. Sin SQL, backend, fórmulas, Git ni servicios remotos.

## 2026-11-26 — Consumo del menú conectado al Diario
- [C] Respaldo SHA-256 de cinco archivos en local-backups/menu-diary-20261126-163410. Modificados pilot-menu.js y bootstrap local nutrition.js; añadido tests/menu-diary.test.cjs y continuidad. createDiaryRecorder reutiliza pilot-diary-service, valida versión/nutrientes actuales, firma cantidades y lee entradas antes de cada ADD. Invalidar detiene pasos restantes.
- [C] Dos pruebas iniciales de integración/UI aprobadas. Después de añadir cancelación se repitieron esos dos casos, aprobados; prueba adicional de cancelación aprobada por separado. Tres regresiones de menú (alternativas, UI, vacío/parcial) aprobadas. Sin fallos; mensajes PILOT_SCOPE_REQUIRED corresponden a los rechazos esperados de aislamiento.
- [C] PGlite desechable comprobó suma nutricional, verduras sin pesar, recarga sin duplicados, cambio de cantidades bloqueado tras registro previo, otra comida del día, registro libre, respuesta perdida tras commit y continuación sin duplicados, concurrencia, aislamiento por gimnasio/cliente y rechazo de versión obsoleta. DOM verificó ausencia de escritura al seleccionar/abrir, cantidades reales, fecha y refresco/navegación después de confirmar.
- [C] HTTP de solo lectura verificó menú y bootstrap actuales en 3926. Sin SQL, permisos, fórmulas, cambios de archivos de Diario/backend, servicios remotos, Git ni reinicio de la instancia. Intento de lectura de ruta diary/entry.cjs inexistente corregido localizando tracking/entry-validation.cjs; no se repitió.

## 2026-11-26 — Alternativas culinarias visibles
- [C] Respaldo SHA-256 de cinco archivos en local-backups/menu-options-20261126-161657. Modificados pilot-menu.js y daily-menu.test.cjs, además de continuidad. Sin cambios en backend, recetas fuente, SQL ni reglas nutricionales.
- [C] Ejecutados exclusivamente tres casos: visible alternatives, menu UI, empty and partial. Todos aprobados, sin fallos. Cubren recetas distintas 3/3/3+2, selección única por tiempo, suma exclusiva de seleccionadas, conservación de otras comidas, ES/EN, porciones y falta de ingredientes.
- [C] Verificación HTTP de asset exacto y generación de lectura contra instancia actual aprobada: 1 receta distinta disponible por cada tiempo con su inventario. No se agregaron ingredientes ni se alteraron objetivos/consumos. No reinicio, Git o cambios remotos. Revisión visual humana pendiente.

## 2026-11-26 — Búsqueda global sin paso adicional
- [C] Respaldo SHA-256 de cinco archivos en local-backups/food-search-20261126-161135. Modificados únicamente UI de inventario, su prueba puntual y continuidad.
- [C] node --test pilot-backend/tests/inventory-layout.test.cjs aprobado, sin fallos: consulta automática desde inventario/favoritos, retorno al borrar, controles ES/EN e inmutabilidad de datos. HTTP compara asset servido con archivo actual; aprobado. Sin suites anteriores, SQL, backend, Git ni servicios remotos.

## 2026-11-26 — Lista de alimentos y recuperación del alcance existente
- [C] Leídos CLAUDE y continuidad; revisión acotada de Nutrika index.html (calcPlan, reverse, recetas), nutrition-planning.cjs y summary de pilot-diary-ui.js. Intento inicial rg con comodines Windows literales falló; corregido usando ruta concreta.
- [C] Respaldo SHA-256 en local-backups/food-list-20261126-155315. Cambiados pilot-inventory.js, selectores del test inventory.test.cjs; añadido inventory-layout.test.cjs. Búsqueda común, filtros por selección/favorito, filas compactas, referencias/macros y botones con aria-label; formulario personal y contratos intactos.
- [C] Test independiente de lista aprobado. Primera regresión inventory.test.cjs falló solo porque el fixture buscaba un alimento personal no seleccionado en Mi inventario; se corrigió abriendo Catálogo. Repetición con esa evidencia: 6 subcasos aprobados, 7/7 runner. Persistencia, selección, retirada, favoritos, alta personal, ES/EN y aislamiento conservados.
- [C] HTTP comprobó asset nuevo en 3926 sin reiniciar servidores. Sin verificación visual de navegador, sin SQL, backend, fórmulas, Diario, Git o servicios remotos. Documentada la pauta previa 3/3/3+2 como información del usuario; no se afirma implementada.

## 2026-11-26 — Legibilidad de alimentos y dirección culinaria
- [C] Respaldo SHA-256 previo de cinco archivos: local-backups/inventory-layout-20261126-154555. Cambiados pilot-inventory.js y local-menu-preview.cjs, además de continuidad. CSS limitado a inv-layout; el overlay sirve ahora inventory actualizado.
- [C] Comprobación puntual en DOM simulado: tarjeta compacta, macros/referencia, ES/EN, favorito/revisión e inmutabilidad nutricional aprobadas; sintaxis aprobada. HTTP comprobó asset exacto y sesión original. No suites generales. Reinicio exclusivo de proceso node local-menu-preview identificado por comando y puerto3926; 3925 no detenido.
- [C] Sin SQL, fórmulas, Diario, datos nutricionales, servicios remotos ni Git. No se modificó el generador durante esta mejora visual.

## 2026-11-26 — Corrección de estado vacío y acción de ingredientes
- [C] Respaldo SHA-256 de seis archivos antes de editar en local-backups/menu-empty-20261126-153937. Modificados pilot-menu.js, bootstrap nutrition.js y daily-menu.test.cjs; añadido server/local-menu-preview.cjs y actualizada continuidad.
- [C] Ejecutada únicamente selección de pruebas: node --test --test-name-pattern='empty and partial|missing-food selection|menu UI' pilot-backend/tests/daily-menu.test.cjs. Tres aprobadas, sin fallos: vacío/parcial/ES-EN/acción, contrato de selección con revisión y conservación de seleccionados, regresión de alternativas/sesión.
- [C] Capa de UI local escucha 3926 y sirve dos assets actuales; resto se dirige exclusivamente a 127.0.0.1:3925 con control de Host/Origin. Verificación HTTP de solo lectura aprobada: identidad de sesión/perfil/inventario respecto al original, assets exactos, página/API 200 y origen ajeno 403. No se reinició la base ni se sembraron datos. Los dos procesos deben seguir activos.
- [C] Sin SQL, backend nutricional, fórmulas, Diario, cambios remotos ni operaciones Git. Quedan pendientes revisión humana de la pantalla, persistencia de menús y acceso persistente para prospectos.

## 2026-11-26 — Catálogo y generador local, continuación de 25 de noviembre
- [C] Añadidos nutrika/domain/daily-menu.cjs, nutrika/pilot-menu.js, pilot-backend/server/menu-http.cjs, pilot-backend/tests/daily-menu.test.cjs e importador/evidencia en catalog-review. Adaptados catálogo/aprobaciones, pilot-inventory.js, pilot-profile-ui.js/locale y composición/bootstrap locales. Respaldo original de 10 archivos y hashes verificados; sin SQL ni cambios remotos/Git.
- [C] Importación puntual de JSON oficial SR Legacy 2018-04 descargado de USDA. Archivo local y SHA-256 registrado en menu-food-source-evidence.json; 10 alimentos nuevos con datos completos, sin alteración de los 30 anteriores. Importador no debe repetirse: rechaza duplicados. Fecha de comprobación registrada al ejecutar, no fecha estimada.
- [C] Primer ensayo del motor encontró CONVERSION_UNAVAILABLE para tortilla cuyo perfil existente está en piezas. Corregida plantilla para utilizar piezas explícitas; no se inventó conversión a gramos. Las porciones usan estado/preparación y reglas vigentes, incluida verdura sin pesar.
- [C] Primera prueba: catálogo y dominio aprobados; HTTP bloqueado por EACCES del entorno. Reintento autorizado reveló fixture INITIAL incorrecto (proposalId en vez de profileRevision); se corrigió solo el fixture. Siguiente ejecución no ocurrió: revisión automática agotó límite de uso, sin dictamen de inseguridad. El 26 se retomó con autorización del usuario y pasó la prueba HTTP específica.
- [C] Cuatro pruebas distintas aprobadas en daily-menu.test.cjs: catálogo y cortes; porciones/totales/alternativas/retirada; UI ES/EN y cambio de sesión; API con PGlite desechable, objetivos iniciales, inventario, rechazo de coach/sesión inválida/otro gimnasio/otro cliente/macros inyectados y Diario sin cambios. Comprobaciones de sintaxis de cinco archivos adaptados aprobadas. No suites generales repetidas.
- [C] Vista iniciada oculta en 3925. HTTP 200, contenedor menu-root, assets y API autenticada TARGET_REQUIRED verificados desde terminal sin sembrar perfil/inventario. Sin navegador en esta continuación. Los errores del entorno y la revisión no se eludieron.

## 2026-11-25 — Corrección puntual de nombres de alimentos
- [C] Incidencia del entorno: comprobación HTTP inicial bloqueada con EACCES; fuera del entorno restringido el primer arranque no estaba escuchando. Se volvió a iniciar el lanzador con permisos de ejecución ampliados para mantener la vista local disponible; sin conexiones remotas.
- [C] Modificado solo pilot-inventory.js y continuidad, con respaldo SHA-256 previo en local-backups/food-labels-20261125-112855. foodLabel distingue USDA 171477/171496 versión 1 y fuente USDA, traduce etiqueta ES/EN; tarjetas y búsqueda usan el mismo nombre. No cambia los objetos del catálogo ni las selecciones versionadas.
- [C] Verificación puntual con catálogo real: etiquetas ES/EN correctas, versión distinta conserva nombre original, otros alimentos intactos y JSON nutricional sin mutación. Aprobada, sin fallos ni suites repetidas.
- [C] Lanzador existente iniciado oculto en 3924 sin detener 3923. Asset actualizado comprobado por HTTP 200. Vista nueva con PGlite desechable; no se trasladaron ni borraron selecciones previas. Sin SQL, Git, Supabase, Render o despliegues.

## 2026-11-25 — Reanudación de inventario
- [C] Leída continuidad y confirmada existencia de UI/SQL candidato. Consulta HTTP inicial desde PowerShell no obtuvo respuesta; solicitado arranque oculto del lanzador existente en 3923. No se infiere de ese intento que la instancia observada sea nueva o que se hayan perdido datos.
- [C] Navegador integrado ahora accesible: abrió URL local, mostró Mi plan y permitió navegar a Mis alimentos. Observados inventario con selecciones/favorito, catálogo separado y controles de retirada; captura en vista estrecha. No se alteraron selecciones. Pestaña dejada abierta como entrega.
- [C] Solo documentación actualizada con respaldo SHA-256 previo en local-backups/resume-inventory-*. Sin nuevas pruebas automatizadas, cambios de código/SQL, operaciones Git ni servicios remotos.

## 2026-11-23 — Implementación de inventario personal autorizado
- [C] Respaldo previo de lanzador local, bootstrap nutrition.js y tres documentos; hashes SHA-256 verificados en `local-backups/inventory-20261123-110557/manifest.json`. Añadidos SQL candidato `complex-inventory.sql`, backend `inventory-service.cjs`/`inventory-http.cjs`, UI `pilot-inventory.js` y prueba `inventory.test.cjs`.
- [C] Persistencia independiente por gimnasio/cliente/alimento/versión, snapshot completo, selección/favorito, revisión y retirada lógica. Autorización de cliente propio reutilizada; resolución y política de alimentos existentes, sin macros arbitrarios ni modificación de catálogos/consumos. RLS forzado y ACLs heredadas retiradas de objetos nuevos; funciones solo para rol servidor existente.
- [C] Modificados únicamente lanzador y bootstrap locales para componer módulo/API y reemplazar punto de montaje Mis alimentos. Diario, calculadora, objetivos, autenticación existente y fórmulas sin cambios. No se modificaron lanzadores remotos ni manifiestos de despliegue.
- [C] Ejecutado únicamente `node --test pilot-backend/tests/inventory.test.cjs`: seis subcasos aprobados, 7/7 incluyendo contenedor. Ampliado caso de UI para alta manual real y repetido este mismo archivo: 7/7. Sin fallos. No se ejecutaron suites previas ni auditorías generales.
- [C] Casos: snapshot/version/persistencia por nueva instancia; rechazo de cambios obsoletos y concurrencia; favorito/retirada/reselección conservando catálogo y registro real del Diario; alimento personal de etiqueta pendiente y rechazo de otro dueño; aislamiento entre clientes del mismo gimnasio y entre gimnasios, coach rechazado, membresía revocada y SQL directo denegado; UI ES/EN con alta manual y operaciones reales por HTTP contra PGlite; rechazo de origen y cambio de sesión.
- [C] Vista nueva iniciada oculta en 3923, sin detener procesos anteriores. Comprobados HTML y asset actuales, contenedor exclusivo, API autorizada con 30 alimentos y cero selecciones iniciales. Datos desechables sobreviven F5 durante el proceso. Validación visual humana pendiente; no se repitió intento de navegador no disponible. Sin APIs externas, Supabase, Render, producción, commit, push o despliegue.

## 2026-11-23 — Bloqueo previo a implementar inventario
- [C] Lectura focalizada de continuidad, pilot-diary-service.js, personal-food-service.cjs, diary-http.cjs, panel foods-root, política PERSONAL_PANTRY y candidato complex-personal-foods.sql. Solo existen consulta/creación/resolución de alimentos personales; no hay operaciones de selección persistente, favoritos o retirada del inventario en este contrato.
- [U] El usuario exige solicitar autorización si hacen falta SQL o contratos backend. Implementación detenida; pendiente aprobación de SQL candidato local aditivo, servicio/API de inventario, conexión local y pruebas específicas en PGlite desechable. No se ejecutaron pruebas ni cambios de código, SQL, Git o servicios remotos.
- [C] Antes de actualizar estos tres documentos se crearon copias locales y manifiesto SHA-256 en local-backups/inventory-blocked-*; hashes de copias verificados contra originales. No se preparó ni se afirma disponible un inventario nuevo en la vista previa.

## 2026-11-23 — Corrección de Mi plan (solo interfaz)
- [C] Revisados documentos y contratos existentes de INITIAL/current/targetHistory. Respaldo previo de `pilot-profile-ui.js`, `pilot-profile-locale.js`, `nutrition-profile-ui.test.cjs` y los tres documentos en `local-backups/mi-plan-20261123-101755`; seis hashes SHA-256 comprobados antes de editar y al verificar la entrega.
- [C] UI: formulario visible, cálculo exacto devuelto por Nutrika, acción INITIAL sin macros arbitrarios ni fechas del cliente, validaciones/confirmaciones existentes, bloqueo tras editar perfil y ante estado obsoleto/bloqueado/objetivos existentes. Mantiene callback de actualización y revalidación existentes. Presenta objetivos vigentes e historial; traduce origen al alternar idioma.
- [C] Estrategia vertical: cuatro semanas diferenciadas, dos bloques de 14 días y diagnóstico inicial de 7 días, sin fechas inventadas, cambios automáticos ni resultados prometidos. Acceso a Mis alimentos y aviso de menú pendiente. Sin cambios en Diario/Progreso ni comparación histórica de registros.
- [C] Primera ejecución `node --test pilot-backend/tests/nutrition-profile-ui.test.cjs pilot-backend/tests/nutrition-locale.test.cjs`: 13/14. Falló la nueva prueba de revalidación porque su mock compartía el mismo objeto mutable; corregido a structuredClone por lectura, como respuesta de transporte. Repetida solo `--test-name-pattern='initial UI command'`: detectó origen sin traducir al alternar idioma. Corregida actualización de la etiqueta; repetición exclusiva 1/1 aprobada. Total 14 casos distintos aprobados; no se repitieron suites SQL ni de backend.
- [C] Nueva prueba cubre orden visual, comando INITIAL exacto, representación de ajuste del coach con versión anterior intacta, navegación foods y ES/EN. Otra prueba cubre propuesta obsoleta, bloqueos nutricionales, perfil distinto/editado, objetivos existentes y confirmación de macro cero. Persistencia del backend se apoya en las pruebas previas registradas, no se volvió a probar en esta tarea.
- [C] Vista nueva en 3922 mediante lanzador existente oculto; 3921 conservada. HTTP 200 y contenido de ambos assets idéntico a los archivos modificados verificados. No se hizo validación visual de navegador. Sin cambios SQL/backend/servicios/remotos ni operaciones Git. Pendientes: fases/inicio efectivos, integración remota, menús y consumo de recordTargets en las pantallas históricas.

## 2026-11-21 — Persistencia inicial e historial en PGlite
- [U] Autorización explícita de SQL candidato local para objetivos iniciales sin coach, versiones/origen/vigencia e historial inmutable. Alcance limitado a candidato, adaptación necesaria para probarlo y pruebas específicas; integración de UI fuera de esta ejecución.
- [C] Modificados complex-profile-proposals.sql y client-profile-service.cjs; añadido tests/nutrition-initial-history.test.cjs. INITIAL reutiliza propose y validateManualMacros en el servicio autenticado. SQL exige propio cliente, scope, perfil vigente y ausencia de objetivo; inserta primera versión usando las restricciones/trigger de macros existentes. No modifica SQL de activación histórico ni asigna permisos de escritura a roles de navegador.
- [C] Añadidas tablas privadas nutrition_initializations y nutrition_record_targets, RLS forzado y retirada de grants heredados como en el candidato original. No se amplían los grants de las dos RPC existentes. Triggers capturan objetivo y hora del servidor por revisión nueva de intake/tracking, sin tocar JSON ni rellenar historia antigua. El candidato ahora requiere complex-tracking además de sus dependencias anteriores.
- [C] nutrition_state añade targetHistory y recordTargets; los objetivos incluyen origen, fechas, revisión y predecesor. La fuente inicial se distingue de aprobación del coach (estado INITIAL frente a APPROVED). API/UI deberán consumir estos datos explícitamente para representar correctamente el historial; la UI no se modificó.
- [C] Comando ejecutado exclusivamente: node --test pilot-backend/tests/nutrition-initial-history.test.cjs. Primera ejecución: dos subcasos aprobados, dos fallidos; la prueba intentó mutar un candidato inmutable y dejó sin preparar los datos del subcaso histórico. Corregida la preparación con structuredClone. Segunda ejecución: cuatro subcasos aprobados (5/5 contando contenedor).
- [C] Ampliada la misma prueba con fallo forzado después de insertar la versión inicial (rollback total), reintento, dos altas simultáneas, confirmación energética y ausencia de scope. Ejecución final: cuatro subcasos aprobados, 5/5 en runner. También verifica igualdad de JSON históricos antes/después del ajuste, vínculos antiguos, correcciones como nuevas revisiones, null persistente sin objetivos, denegación entre gimnasios, acceso SQL directo y membresía revocada. Sin suites no relacionadas ni cambios remotos.
- [C] Tres documentos de continuidad actualizados. Sin cambios de UI, reinicio de vista previa, operaciones Git, Supabase, Render, producción o despliegue. La asignación inicial y la comparación histórica en pantallas continúan pendientes de conexión.

## 2026-11-21 — Navegación y conexión local del recorrido
- [C] Lanzador admite puerto opcional; proceso de este avance iniciado oculto en 3018 y HTTP 200 comprobado. No se detuvo el proceso previo de 3017. Intento de crear lanzador auxiliar en .codex rechazado por las restricciones de escritura; no creado. Se utilizó el lanzador existente con argumento de puerto.
- [C] Cambios en pilot-http.cjs, pilot-client-shell.js y pilot-client-i18n.js: cinco secciones, inicio en Mi plan, contenedores separados y aviso de menú pendiente. pilot-profile-ui.js abre el perfil vacío y dirige al cliente nuevo a Mi plan. pilot-diary-ui.js reutiliza catálogo/formulario personal en foods-root y lo bloquea/limpia con las mismas invalidaciones del diario.
- [C] local-nutrition-preview.cjs y sus assets conectan servicios existentes de alimentos personales, diario, peso/hábitos e historial usando SQL existente en PGlite nuevo. No se modificaron archivos SQL ni lanzadores remotos. Los datos siguen siendo desechables y la escucha permanece en loopback.
- [C] Pruebas iniciales: navegación, client-food-ui y local-nutrition-preview, 27/27. Nueva prueba HTTP específica de catálogo → diario → historial/peso y rechazo de gimnasio ajeno, 1/1. Perfil/UI tras apertura inicial, 10/10. Total: 38 casos distintos.
- [C] Fallo posterior al ampliar aserciones de navegación: el pipe PowerShell → node sustituyó acentos por signos de interrogación en una expresión de prueba; también impidió reemplazos de etiquetas españolas. Corregidos con apply_patch. Verificación final de navegación y diario/UI: 25/25.
- [C] Otros intentos fallidos: python no está disponible; se usaron node y apply_patch. Lectura de pilot-diary-http.cjs falló por nombre inexistente; el archivo real es diary-http.cjs. rg con comodín Windows no aceptado; continuado con rutas explícitas. El navegador integrado respondió que su host no está disponible; no se obtuvo validación visual.
- [C] La asignación inicial sin coach y la vigencia histórica siguen pendientes de autorización para SQL candidato local. No se cambió el control de aprobación existente ni se simuló su cumplimiento. Sin Git, Supabase, Render o despliegue.

## 2026-11-18 — Rediseño sencillo de Mi plan
- [C] Leído contrato `nutrition_state` y servicio: estado contiene perfil, propuestas con estado/targetId y macros actuales; no fase activa ni fecha de inicio de evaluación. Límite identificado sin modificar SQL o inventar estados.
- [C] `nutrika/pilot-profile-ui.js`: presentación exclusiva del cliente con resumen principal, cuatro tarjetas responsive (objetivo, acción y revisión), revisiones de 14 días y futuros desplegables; formulario plegado conserva guardado/generación existentes. Detalle técnico queda únicamente en rama coach. `pilot-profile-locale.js` añade ES/EN al diccionario existente. `local-preview/nutrition.js` oculta el resumen duplicado de prescripción solo para cliente.
- [C] Prescripción principal lee `state.current.macros`; objetivo busca propuesta APPROVED cuyo targetId coincide, aunque haya propuesta posterior pendiente o perfil cambiado. Sin vínculo, no deduce objetivo. Reverse/diet break/mantenimiento se explican como posibilidades, no fases activas; no se asigna un inicio por calendario ni se usa la semana 4 para activar pausa.
- [C] Ejecutado únicamente `node --test pilot-backend/tests/nutrition-profile-ui.test.cjs`: 10/10 aprobadas, sin intentos fallidos. Nueva prueba recorre diagnóstico vacío, pendiente, obsoleto, tres objetivos aprobados con propuesta posterior y asignación sin vínculo; valida cuatro tarjetas, dos bloques de 14 días, textos ES/EN, cero tablas cliente, datos intactos y cero guardados automáticos. Regresiones comprueban macros exactos y revisión del coach.
- [C] Validación mediante DOM simulado; pendiente visual humana. Pendiente estado explícito de fase activa/inicio y su conexión para orientar reverse, diet break y demás fases reales. No se modifican cálculos, historial, controles de seguridad o aprobación. Sin Supabase, Render, commit, push o despliegue.

## 2026-11-17 — UX, traducción y conversiones
- [C] Añadido `nutrika/pilot-profile-locale.js`: registra textos del módulo en diccionarios existentes y aporta conversiones de presentación con factores kg/lb, cm/in y L/US fl oz. `pilot-profile-ui.js` traduce contenido y atributos, conserva campos sin guardar al alternar ES/EN y envía siempre kg/cm. Revisión preparada se invalida al cambiar idioma; no hay escritura automática.
- [C] Plan del cliente reorganizado en tarjetas y línea de secuencia; fases futuras plegadas, detalle semanal plegado para cliente y abierto para coach. No cambia `nutrition-planning.cjs` ni motor original. Semana inicial y tarjeta inicial usan macros exactos; duraciones son estimaciones, sin fechas de activación ni porcentajes inventados.
- [C] `local-preview/nutrition.html`, `nutrition.js` y lanzador recuperan selector ES/EN, cargan i18n existente antes de la extensión y traducen encabezados/estado local. `server/pilot-http.cjs` sirve extensión solo con perfil habilitado; `.dockerignore` declara dependencia necesaria, sin habilitar despliegue ni módulo por defecto.
- [C] Pruebas: `node --test pilot-backend/tests/nutrition-locale.test.cjs pilot-backend/tests/nutrition-profile-ui.test.cjs pilot-backend/tests/nutrition-visual-navigation.test.cjs`: 14/14. Después de añadir prueba del selector real en VM, comprobar orden/assets y limpiar referencias de nodos descartados, se ejecutaron solo UI/navegación: 13/13. Total 15 casos distintos aprobados, sin fallos. No se repitieron auditorías ni suites de persistencia.
- [C] Verificados round trips de unidades, equivalencia de parámetros de traducción, idioma en-US, entrada 180 lb → 81.6466266 kg y 5 ft 10 in → 177.8 cm, preservación de 80 kg/175 cm sin edición, meta vacía, estado pendiente/aprobado, macros 160/200/63 = 2007 kcal, detalle semanal por rol, selección de idioma sin cambiar pestaña y módulo apagado por defecto.
- [C] Limitaciones: agua tiene conversores probados y aviso de no conexión; formulario/historial de consumo no están integrados en esta vista. Generador de menús y validación visual humana pendientes. No se simuló agua ni progreso. No se modificaron SQL, Supabase, Render, autenticación, historial ni fórmulas; sin commit/push/despliegue.
- [C] Visualización: `node pilot-backend/server/local-nutrition-preview.cjs`; `http://127.0.0.1:3017/preview/nutrition.html`. Botón English/Español y enlaces de cliente/coach. Idioma se conserva en navegador; datos ficticios sobreviven F5, pero no al cierre del proceso.

## 2026-11-17 — Integración visual y navegación
- [C] `server/pilot-http.cjs` exporta helpers de presentación existentes, sin cambiar páginas por defecto. `server/local-nutrition-preview.cjs` y `local-preview/nutrition.html` componen la vista con esos helpers y habilitan únicamente el asset adicional del shell; `nutrition.js` abre Mi plan y mantiene sesión ficticia, transporte y UI existentes. Otras pestañas aclaran que sus módulos no están conectados a esta vista previa.
- [C] `nutrika/pilot-profile-ui.js`: estilos responsive acotados al módulo, secciones de perfil/objetivos/cálculo, estados de propuesta y prescripción, editor de macros adaptable y ayudas para cinco niveles de actividad. Sin cambios en dominio, fórmulas, SQL, transacciones, permisos o historial. Prescripción actual visible incluso sin propuesta asociada.
- [C] Añadido `tests/nutrition-visual-navigation.test.cjs` y ampliado `nutrition-profile-ui.test.cjs`. Primera ejecución conjunta: 9/10 aprobadas; falló una aserción por distinguir «Día» de «día» en texto de ayuda. Corregida a comparación sin distinción de mayúsculas. Tras completar el bloque visual de prescripción se ejecutó solo UI: 7/7 aprobadas. Total 10 casos distintos aprobados; sin repetir cálculos, persistencia o auditorías generales.
- [C] Las pruebas verifican composición HTML/HTTP local, shell real ejecutado en VM, UI con DOM simulado, multiplicadores, revisión y semana inicial exacta. Pendiente verificación visual humana en navegador real; sin afirmación de validación por capturas.
- [C] Incidencias de edición: búsqueda inicial con comodín Windows no aceptado por rg; patch de reemplazo de HTML rechazado por operaciones múltiples sobre el mismo archivo; dos patches de prueba rechazados por orden de contextos. Se corrigieron rutas/operaciones/orden antes de ejecutar pruebas; sin pérdida de archivos.
- [C] Arranque y URL se conservan: `node pilot-backend/server/local-nutrition-preview.cjs`, `http://127.0.0.1:3017/preview/nutrition.html`. Cliente/coach por enlaces locales; datos sobreviven F5, no al cierre del proceso. Ninguna activación remota, commit, push o despliegue.

## 2026-11-17 — Primera semana consistente con aprobación
- [U] Reportada discrepancia entre macros aprobados y primera semana: 160/200/63 frente a 160/216/56. [C] Causa localizada en la redistribución original de `calcPlan` aplicada también a la fila inicial.
- [C] Adaptado `nutrika/domain/nutrition-planning.cjs` para conservar macros exactos en primera fila; fases, semanas posteriores y reverse reutilizan la salida original sin nuevas fórmulas. `nutrika/pilot-profile-ui.js` diferencia filas iniciales aprobadas/candidatas y propuestas posteriores, muestra asignación vigente separada y aclara ausencia de activación por calendario.
- [C] Ampliadas pruebas `nutrition-planning.test.cjs` y `nutrition-profile-ui.test.cjs`: caso 160/200/63 = 2007 kcal en los tres objetivos, igualdad del resto del plan con el motor, recálculo, revisión invalidada, asignación vigente intacta durante edición, persistencia del snapshot y representación tras recarga. Bundle probado en VM y UI con DOM simulado; sin prueba visual humana.
- [C] Ejecutado únicamente `node --test pilot-backend/tests/nutrition-planning.test.cjs pilot-backend/tests/nutrition-profile-ui.test.cjs`: 10/10 aprobadas, sin intentos fallidos. Sin cambios en motor original, SQL, backend, seguridad ni datos remotos; sin commit, push o despliegue.

## 2026-11-17 — Corrección del recálculo del coach
- [C] Añadido adaptador puro `nutrika/domain/nutrition-planning.cjs`; conectado en `nutrika/pilot-profile-ui.js`. Ediciones actualizan energía, fases, pausas y transición con valores actuales; errores eliminan resultados obsoletos. Se conserva invalidación de revisión. La asignación aprobada vigente alimenta el plan al recargar; los snapshots originales no se reescriben.
- [C] `server/manual-macros-assets.cjs` publica el adaptador y sus dependencias en el bundle existente. `.dockerignore` incluye el adaptador y la prueba de cierre de dependencias reconoce el require interno del bundle. No se modifican fórmulas originales, SQL, servicio transaccional ni autenticación en esta corrección.
- [C] Verificado en el motor: `calcPlan` acepta kcal y proteína editadas, grasa/carbohidratos afectan la energía pero las filas se redistribuyen según estrategia; pausas usan TDEE del perfil. `calcGoalTimeline` solo usa objetivo, pesos y opcionalmente grasa corporal; no ofrece estimación sensible a energía. `buildEngine` original no está conectado al módulo; no se generan menús.
- [C] Ejecutado `node --test pilot-backend/tests/nutrition-planning.test.cjs pilot-backend/tests/nutrition-profile-ui.test.cjs pilot-backend/tests/local-nutrition-preview.test.cjs`: 10 aprobadas y 1 fallo inicial por ausencia de structuredClone en el sandbox VM de prueba. Corregido el fixture con esa API y ejecutado solo `node --test --test-name-pattern="served browser bundle" pilot-backend/tests/nutrition-planning.test.cjs`: 1 aprobada.
- [C] Ejecutado `node --test --test-name-pattern="Docker context" pilot-backend/tests/render-readonly.test.cjs`: 1 aprobada. Total 12 casos distintos aprobados; no se repitió la batería previa de 43. Pruebas de UI usan DOM simulado, bundle ejecutado en VM y preview con HTTP/SQL local; pendiente validación visual humana.
- [C] Sin operaciones remotas, commit, push o despliegue. Reiniciar el lanzador local y actualizar la página para cargar el bundle nuevo; la base desechable pierde sus datos al detener el proceso.

## 2026-11-17 — Mecanismo de validación visual local
- [C] Añadidos `pilot-backend/server/local-nutrition-preview.cjs`, `pilot-backend/local-preview/nutrition.html`, `nutrition.js` y `pilot-backend/tests/local-nutrition-preview.test.cjs`. Sin cambios en funciones validadas, SQL, reglas nutricionales, lanzadores existentes o .dockerignore.
- [C] El lanzador reutiliza servicio, API, transporte e interfaz de perfil. Inicializa PGlite en memoria con las migraciones y SQL existentes y un gimnasio, cliente y coach ficticios. No abre conexiones PostgreSQL/Supabase ni lee credenciales del entorno. Solo escucha en loopback; restringe Host/Origin, rutas y CSP.
- [C] Ejecutado únicamente `node --test pilot-backend/tests/local-nutrition-preview.test.cjs`: 2/2 aprobadas, sin intentos fallidos. Verificados guardado de perfil, propuesta pendiente sin prescripción, aprobación exclusiva del coach, lectura posterior a recarga de página, rechazo de token desconocido y origen/host ajenos, cero llamadas fetch remotas y exclusión del paquete Docker. No se repitieron las 43 pruebas de fase 1.
- [C] Arranque desde la raíz: `node pilot-backend/server/local-nutrition-preview.cjs`. URL: `http://127.0.0.1:3017/preview/nutrition.html`. La página enlaza vistas CLIENT y COACH; Ctrl+C cierra el proceso y descarta la base. Los datos sobreviven a F5 mientras el proceso siga abierto.
- [C] Pendiente validación visual humana; el recorrido automatizado fue HTTP con SQL real local, no control de navegador. Sin commit, push, despliegue ni cambios remotos. Los tres documentos se actualizan para corregir el pendiente anterior de ausencia de lanzador visual local.

## 2026-11-16 ? Implementaci?n local de recuperaci?n de Nutrika, fase 1
- [C] Base local: pilot/isolated-activation, HEAD 6b8687f. Se conservaron archivos ajenos sin seguimiento. Sin commit, push ni despliegue.
- [C] A?adidos domain/nutrika-calculator.cjs, client-profile.cjs, nutrition-proposal.cjs; pilot-profile-service.js y pilot-profile-ui.js; server/client-profile-service.cjs y client-profile-http.cjs; activation-drafts/complex-profile-proposals.sql. Original index.html y coach.html intactos.
- [C] Conexiones m?nimas en pilot-auth-ui.js, pilot-client-home-ui.js, pilot-http.cjs, diary-infrastructure.cjs, complex-infrastructure.cjs y .dockerignore. Mi plan deja de anunciar objetivos pendientes solamente si la integraci?n est? habilitada. No se modific? l?gica de Alimentaci?n, Progreso ni reglas de autenticaci?n; se conect? limpieza/revalidaci?n del perfil a los eventos existentes.
- [C] SQL aditivo probado en PGlite desechable: perfil/propuestas separados de prescripci?n, aprobaci?n at?mica reutilizando RPC existente, rollback forzado despu?s de insertar macros, replay, l?mites/confirmaciones, revisiones obsoletas de perfil y asignaci?n, aislamiento entre gimnasios, revocaci?n y denegaci?n de acceso SQL directo del navegador. No se aplic? a ninguna base existente.
- [C] Pruebas nuevas: nutrition-calculator.test.cjs (3, incluye 54 combinaciones de equivalencia), nutrition-profile-persistence.test.cjs (1 con escenarios transaccionales), nutrition-profile-ui.test.cjs (4), nutrition-profile-http.test.cjs (2). Regresiones: complex-auth-ui.test.cjs (15, incluida conexi?n de perfil nueva), render-readonly.test.cjs (9), client-home-ui.test.cjs (9). Total: 43 pruebas distintas aprobadas.
- [C] Ejecuci?n conjunta de los cuatro archivos nuevos con complex-auth-ui y render-readonly: 34/34. Tras ampliar pruebas de persistencia y conectar el estado de objetivos en Mi plan, ejecuci?n espec?fica de persistence, UI, complex-auth-ui y client-home-ui: 29/29. No se repitieron otras suites.
- [C] Intento fallido: la primera corrida con render-readonly termin? 28/29; el verificador del contexto Docker interpret? la l?nea vac?a a?adida a .dockerignore como una ruta. Eliminada esa l?nea, el mismo control pas?. Una lectura de pilot-http.test.cjs fall? porque no existe; los nombres pilot-http.test.cjs y complex-deployment.test.cjs de scripts antiguos no se contabilizaron como pruebas ejecutadas. Se usaron los archivos existentes de HTTP nuevos y render-readonly.
- [C] git diff --check sin errores; ?nicamente avisos LF/CRLF. Sin validaci?n visual en navegador real ni validaci?n remota. Interfaz nueva en espa?ol, dentro del soporte de traducci?n parcial existente.
- [C] Antes de habilitar: revisar/aprobar el SQL aditivo y sus grants en el proyecto aislado, definir su verificaci?n de integridad sin alterar hashes hist?ricos, autorizar su aplicaci?n y habilitar expl?citamente nutritionProfiles en la composici?n autorizada. Commit, push y despliegue requieren autorizaciones separadas. Los lanzadores actuales mantienen el m?dulo apagado.


## 2026-11-16 — Preparación de commit de entrenamiento y Peso y hábitos
- [C] Revisados diff y tres archivos nuevos: alcance limitado a ambas mejoras, dos pruebas y continuidad; diez archivos en total, incluida la entrada de `.dockerignore` requerida por el módulo nuevo. Índice inicialmente vacío.
- [C] Rama `pilot/isolated-activation`; consulta remota confirmó la misma base que HEAD: `c72ab1fffcc7cf0c7e2f55e126d113beb04134dd`. Sin modificaciones funcionales ni repetición de las pruebas ya aprobadas.
- [U] Autorizados commit y push exclusivamente a esa rama; excluidos AGENTS.md, CSV y SQL. Despliegue y validación remota quedan fuera de esta sesión.

## Reanudación de entrenamiento múltiple y Peso y hábitos
- [U] Sesión interrumpida por límite de uso; solicitado inspeccionar y continuar sin repetir implementación ni sobrescribir cambios.
- [C] Diff y archivos nuevos confirman ambas mejoras completas, incluido módulo de validación, exclusividad, historia, resumen, carga inmediata y persistencia compatible. Sin modificaciones adicionales al código.
- [C] Ejecutado por la solicitud de reanudación: `node --test pilot-backend/tests/training-ui.test.cjs pilot-backend/tests/training-persistence.test.cjs`, 9/9 aprobadas. Sin fallos. `git diff --check` sin errores (avisos LF/CRLF). No se repitieron las suites adicionales ya aprobadas.
- [C] No se requiere cambio de esquema/funciones SQL ni migración histórica según prueba local con SQL existente. No se modificaron Supabase, Render o producción; sin commit, push ni despliegue. Validación visual y latencia reales siguen pendientes.

## 2026-11-16 — Entrenamiento múltiple y carga de Peso y hábitos
- [C] Rama `pilot/isolated-activation`, sin cambios versionados al comenzar. Causa de la espera visible: `show()` borraba el contenido y esperaba `Promise.all(historial, macros)` antes de dibujar; el shell abre sin esperar y su temporizador de 350 ms únicamente enfoca.
- [C] Modificados `nutrika/pilot-tracking-ui.js`, `nutrika/domain/tracking/observations.cjs`, `record-validation.cjs`; añadido `training.cjs`. Persistencia en `values.trainingActivities`, validación de opciones y exclusividad; campo legacy compatible. `.dockerignore` incluye el nuevo módulo necesario en la imagen futura, sin construir ni desplegar.
- [C] Formulario con carga inmediata y lectura de macros no bloqueante; errores de historial impiden edición, respuestas tardías no restauran información y el guardado interrumpe pasos posteriores si se limpió la vista.
- [C] Nuevas pruebas `pilot-backend/tests/training-ui.test.cjs` y `training-persistence.test.cjs`: combinaciones, NONE excluyente, guardado solo de entrenamiento, compatibilidad legacy, revisión append-only, resumen, carga lenta, rechazo/logout, lectura SQL, replay y aislamiento de dos gimnasios.
- [C] `node --test pilot-backend/tests/training-ui.test.cjs pilot-backend/tests/training-persistence.test.cjs pilot-backend/tests/progress-transport.test.cjs pilot-backend/tests/client-home-ui.test.cjs`: 32/32. Tras añadir una prueba del resumen y ampliar compatibilidad con clientes anteriores, `node --test pilot-backend/tests/training-ui.test.cjs`: 8/8. Total de 33 pruebas distintas aprobadas. Sin intentos fallidos. `git diff --check` sin errores, solo avisos LF/CRLF.
- [C] PGlite ejecutó las migraciones existentes y el servicio real de seguimiento en una base local desechable con datos sintéticos; el JSON de actividades sobrevivió a guardar/leer sin cambios SQL. No se probó reinicio de servidor ni persistencia remota. Sin cambios en Supabase, Render o producción; sin commit, push ni despliegue.

## 2026-11-16 — Preparación de commit de Progreso
- [C] Revisados diff y nueva prueba de transporte: únicamente corrección de Progreso, tres archivos de pruebas y tres documentos de continuidad (diez archivos en total). Índice inicialmente vacío; rama `pilot/isolated-activation`.
- [C] Consulta remota confirmó `c7e22e5ed4fc0dbf743f40c16c94e2a7373693ce`, igual que HEAD, antes de crear el commit. Sin cambios funcionales ni repetición de las 59 pruebas aprobadas; `git diff --check` sin errores.
- [U] Autorizados commit y push únicamente a esa rama; validación en Render pendiente de un despliegue autorizado por separado.

## 2026-11-16 — Corrección mínima de Progreso
- [C] Rama `pilot/isolated-activation`, sin modificaciones versionadas al inicio. Confirmado por lectura: `label` se propagaba al historial y guardado; el contrato del backend lo rechaza. Los errores solo aparecían en Hoy; las consultas de macros de formulario y resumen compartían cancelación.
- [C] Modificados `nutrika/pilot-tracking-service.js`, `pilot-auth-ui.js`, `pilot-client-home-ui.js` y `pilot-client-i18n.js`: campos permitidos, modelos separados, estados de carga/error/reintento y comprobación de sesión tras leer el JSON. Sin cambios en formulario, gráfica, backend, SQL ni reglas nutricionales.
- [C] Pruebas ampliadas en `pilot-backend/tests/client-home-ui.test.cjs` y `complex-auth-ui.test.cjs`; añadido `progress-transport.test.cjs`. 18 regresiones nuevas: contratos de historial/peso/hábitos, sesión ausente o cambiada, rechazo, invalidación tardía, destinos separados, carga/error/reintento y concurrencia de macros.
- [C] Primera ejecución: 59/59 aprobadas con `node --test pilot-backend/tests/progress-transport.test.cjs pilot-backend/tests/client-home-ui.test.cjs pilot-backend/tests/complex-auth-ui.test.cjs pilot-backend/tests/client-food-ui.test.cjs`. Sin intentos de prueba fallidos en esta implementación. `git diff --check` sin errores; avisos habituales LF/CRLF.
- [C] Sin commit, push, despliegue ni modificaciones remotas. Pendiente validación visual y persistencia real; no se verificaron permisos de base de datos desplegada. Las pruebas de aislamiento comprueban destinos, sesión y descarte de respuestas en transporte/UI; no sustituyen la validación de RLS en preproducción.

## 2026-11-16 — Preparación de commit y push
- [U] Autorizados commit de los siete archivos de la corrección y push exclusivamente a `pilot/isolated-activation`, sin despliegue.
- [C] Diff revisado: solo continuidad visual, protección de identidad/respuestas tardías, pruebas y documentación. Índice inicialmente vacío; archivos sin seguimiento excluidos.
- [C] La consulta inicial `git ls-remote` falló por conexión bloqueada en el entorno restringido. Repetida con permiso de red, confirmó la rama remota en `50f25726e0269b5f6f2448eec962154fb4344a86` antes del nuevo commit.
- [C] No se cambió código durante esta preparación ni se repitieron las 34 pruebas ya aprobadas.
- [C] El primer `git add` fue bloqueado por permisos sobre `.git/index.lock`; la repetición con permiso ampliado preparó exclusivamente los siete archivos autorizados.

## 2026-11-16 — Corrección del vaciado de Alimentación
- [C] Revisión inicial: Git no tenía modificaciones versionadas pendientes. `50f2572` ya conservaba el contenedor autorizado, pero `refreshDiary()` y `show()` borraban el diario antes de descargar los datos.
- [C] Modificados `nutrika/pilot-auth-ui.js` y `nutrika/pilot-diary-ui.js`: suspensión sin borrar DOM, recarga bloqueada, sustitución tras validar usuario y destino, conservación de fecha y descarte de respuestas tardías. Se conserva el resumen de inicio durante revalidaciones para evitar su limpieza.
- [C] Pruebas modificadas: `pilot-backend/tests/client-food-ui.test.cjs` (13 regresiones nuevas con UI real y DOM/servicios simulados) y `pilot-backend/tests/complex-auth-ui.test.cjs` (sesión sintética en fixture del diario).
- [C] Primer intento: 27/32 pruebas pasaron; 5 fallaron porque el chequeo de identidad también se aplicaba a vistas sin diario. Corregido limitándolo a vistas con diario; siguiente ejecución 32/32. Añadidas dos regresiones de cambio de sesión sin evento y carga en pestaña oculta; resultado final 34/34.
- [C] Comando ejecutado: `node --test pilot-backend/tests/complex-auth-ui.test.cjs pilot-backend/tests/client-food-ui.test.cjs`. `git diff --check` sin errores (avisos de conversión LF/CRLF de Git).
- [C] Sin cambios remotos, commit, push ni despliegue. Pendiente comprobación visual en navegador real; no se evaluó el servicio desplegado.

## Corrección local del parpadeo al recuperar foco (sin desplegar)
- [U] La vista vuelve automáticamente sin credenciales tras el parpadeo.
- [C] Causa en código: revalidar ocultaba `pilot-access`, haciendo visible el login mediante CSS; ocultar la pestaña también limpiaba la vista.
- [C] Se conserva la vista con interacción bloqueada durante la revalidación; rechazo y logout siguen ocultando/limpiando, y las respuestas obsoletas no restauran acceso.
- [C] 83/83 pruebas en `complex-auth-ui`, `pilot-auth`, `password-links`, `recovery-resume`, `recovery-errors`, `render-readonly` y `client-home-ui`; 10 regresiones nuevas. Sin cambios remotos ni commit. Pendiente validación visual; no se cambió la carga inicial con F5.

Reconstruido el 2026-11-14 a partir de `git log` (73 commits), del código y de
los documentos del repositorio. Los hechos de sesiones anteriores al resumen
disponible no tienen otra fuente que los commits. Las marcas de evidencia se
explican en `ESTADO_ACTUAL.md`.

## 1. Nutrika original (2026-07-10 → 2026-09-17) [C: commits y código]

Aplicación monolítica en `nutrika/index.html` (3 577 líneas) y `nutrika/coach.html`
(709 líneas), con Supabase propio (`skwjntfknzakhcjlxlnh`), tablas `profiles`,
`plan_meta` y `daily_logs`, y la RPC `claim_client`.

Funcionalidades, con sus commits:
- Generador de comidas y macros: `b560551`. Motor `buildEngine` (index.html:1604).
- Calculadora de objetivos: `calcTargets` (:1853), `distributeMacros` (:1906).
- Plan de acción con *reverse dieting* y meta numérica: `2a4922e`, `d9f8425`,
  `c7cef2e`. Funciones `calcPlan` (:1912) y `calcGoalTimeline` (:1983).
- Edición de proteína y grasa con calorías fijas: `db78cb4`.
- Comidas fuera del plan y escaneo de código de barras: `4ab6f9a`, `2c9a463`,
  `1e9abfc`, `244cd40`.
- Base de alimentos (30 Day Challenge) y correcciones USDA: `d62fd31`, `d2539dc`,
  `0e47519`.
- Recetario Complex Training 12 Week Challenge (10 recetas), porciones a partir
  de la meta y relleno de macros: `3257a12`, `3011e15`, `865e2ad`, `4e114ee`, `f3eb883`.
- Proteína calculada sobre el peso meta si la diferencia supera 10 kg: `558cbb0`.
- Sincronización en la nube con Supabase: `d0049f3`, `4454333`, `88f93e9`.
- % de grasa corporal, historial y gráficas: `3d63150`. Funciones
  `buildTrendChart` (:2680) y `buildHabitBars` (:2705).
- Vista de coach, resumen semanal y asignación multi-coach / multi-gimnasio:
  `7e4611e`, `e982d52`, `b255eb1`, `3713fb0`.
- Fotos de progreso (frente, lado y espalda) en Supabase Storage: `fecfc06`.
  Función `uploadProgressPhoto` (:2286).
- Acceso por correo y contraseña (sustituye al magic link y al código):
  `6595c06`, `b88ffe4`, `d40fe7a`.
- Registro diario con progreso de macros y navegación por días: `7586be8`.
- Correcciones de seguridad y fechas (XSS, carreras, zona horaria): `5d6a320`,
  `f509498`, `23f09c2`. Rediseño visual: `5249946`.
- Nombres anteriores: `platoos` (`14cc262`), después Nutrika (`495ca20`).

Ninguna de estas páginas se sirve en el piloto Twogramms [C: `pilot-http.cjs`].

## 2. Piloto Twogramms (2026-10-21 → 2026-11-13) [C: commits]

- `2912afa`, `8ee227b`: Render en solo lectura y preproducción con Docker.
- `33dd07c` → `a1669f6`: recuperación de contraseña e invitaciones (enlaces
  privados, sesión verificada, callbacks implícitos).
- `f5ad9ae`, `a1cc1ec`: alta de clientes y activación automática al primer inicio.
- `9462850` → `f884856`: correcciones de revisiones P1/P2 (permisos, roles,
  aislamiento de proyecto, clasificación de errores, `setCoachClient`).
- `eb142b5` → `b1745ee`: runner local contra twogramms-test (CSP, origen
  `http://127.0.0.1`).
- `93cb311`, `0e4e264`, `7e46479`: autoservicio de gimnasio y rol COACH para
  OWNER; corrección de un `ReferenceError` en `render()`.
- `d157bdd` (2026-11-12): arranque aislado `isolated-pilot.cjs`; paquete SQL
  (001, 002, 005 y `complex-*`) con manifiesto; experiencia del cliente con Hoy,
  Alimentación, Progreso y Mi plan; diario por comidas con
  `mealId`/`mealType`, campos que el dominio ya guardaba; vista previa sintética;
  i18n parcial.
- `e0a9aba` (2026-11-13): clasificación de HTTP 429 y de los errores PKCE en
  la recuperación.
- `b707b58` (2026-11-14): archivos de continuidad `ESTADO_ACTUAL.md`,
  `DECISIONES.md` e `HISTORIAL_TECNICO.md`; enviado a `origin`.
- 2026-11-14: `CLAUDE.md` con las reglas de continuidad; commit local.

## 3. Estado de las funciones de Nutrika en Twogramms [C: código]
- **Reutilizado:** macros manuales del coach, solo lectura para el cliente;
  tolerancias de adherencia; lógica de tendencia de peso y barras de hábitos
  (trasladadas a `pilot-client-home-ui.js`).
- **Desarrollado y conectado solo con la activación aislada:** diario, peso,
  hábitos, historial del coach y alimentos personales.
- **No integrado:** calculadora de objetivos y plan, generador de menús y
  recetario, % de grasa, fotos de progreso y escáner de código de barras.

## 4. Activación de twogramms-test (cronología de 2026-11-12/13)
1. Primera verificación remota (CSV del 2026-11-12, 432 filas, previa a 005):
   faltaban las tablas de 005; los objetos `complex-*` estaban ausentes [C: CSV
   local]. La misma verificación marcó con BLOQUEO los privilegios de
   `anon`/`authenticated` sobre las tablas de identidad, con RLS forzado y solo
   políticas SELECT [C]. Sin revisión posterior.
2. Instalación de 005 y de `complex-macros`, `-diary`, `-tracking` y
   `-personal-foods`; verificación 18/18 [U].
3. Commit `d157bdd` y push de la rama [C].
4. Render configurado con la rama y Auto-Deploy OFF [U].
5. Autorización del par en `complex_macro_scope` [U: `scope_cliente = true`].

## 5. Intentos fallidos y diagnósticos

### 5.1 HTTP 400 en el diario y el seguimiento (abierto)
| Fecha | Acción | Resultado |
|---|---|---|
| 2026-11-13 | Consulta del estado del cliente | Membresía, rol, scope y LOGIN correctos [U] |
| 2026-11-13 | Propuesta de prueba desde Render Shell | No disponible en el plan Free [U] |
| 2026-11-13 | `twogramms-db-check.cjs` local por Session Pooler | 28P01 [U] |
| 2026-11-13 | Cambio de contraseña (verificador SCRAM) en Supabase y Render, 1.ª vez | 28P01 persiste [U] |
| 2026-11-13 | Segundo cambio de contraseña | 28P01 persiste [U] |
| 2026-11-13 | Comparación del algoritmo SCRAM contra PostgreSQL (PGlite) | Idéntico [C] |
| 2026-11-13 | Prueba directa, sin pooler | 28P01; longitud de contraseña 32 [U] |
| 2026-11-13 | Comprobación de configuración efectiva (sin autenticar) | Propuesta; resultado no recibido |

Conclusión provisional: el código del cliente PostgreSQL no altera las
credenciales [C], y el 28P01 también ocurre sin pooler [U]. La causa está en la
correspondencia entre la contraseña enviada y la almacenada en el proyecto
destino [H]. Ver H1 y H2 en `ESTADO_ACTUAL.md`.

### 5.2 Recuperación de contraseña
| Fecha | Acción | Resultado |
|---|---|---|
| 2026-11-13 | Diagnóstico del mensaje genérico | Cualquier error de Auth acababa en `AUTH_FAILED` [C] |
| 2026-11-13 | Varios correos de recuperación seguidos | Nuevas solicitudes bloqueadas [U]; límite 429 probable [H] |
| 2026-11-13 | Corrección `e0a9aba` | Mensajes específicos; 6 pruebas nuevas, 83/83 [C] |

## 6. Información no verificable desde el repositorio
- El estado real de Render: comando efectivo, variables, despliegue de
  `e0a9aba` y registros.
- El contenido real de twogramms-test (objetos instalados, roles, datos y
  contraseña vigente) y en qué proyecto se ejecutó cada `ALTER ROLE`.
- Los registros de Supabase (Auth, Postgres y Pooler).
- Si el repositorio de GitHub es público.
- El estado del proyecto compartido `otswebncqidqthqplztj` y del Nutrika
  original `skwjntfknzakhcjlxlnh`.
- Las decisiones o pruebas de sesiones anteriores que no dejaron commit ni
  documento.
