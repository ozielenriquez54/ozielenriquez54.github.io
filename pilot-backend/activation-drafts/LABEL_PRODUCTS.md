# Productos con etiqueta reutilizables — piloto

Implementación local sobre la copia publicada `7fae6532bd59666ca04b5f21f09d3dea80f4d367`.
No ejecutada en Supabase ni desplegada. No iniciar publicación del código antes de activar el almacenamiento.

## Activación pendiente

1. Preparar un paquete aislado con los cambios de productos compartidos; conservar el resto de la versión publicada.
2. La autorización del usuario para la base exclusiva del piloto ya fue otorgada. Ejecutar `publicar-etiquetas.ps1` e introducir la contraseña privadamente para aplicar `complex-label-products.sql` mediante el propietario controlado ya usado en las activaciones del piloto. Crea solamente una tabla privada y dos funciones nuevas; no altera políticas ni funciones existentes. No incluye migración de alimentos personales anteriores.
3. Publicar exclusivamente en `twogramms-preprod-test`, Auto-Deploy Off, conservando `node server/isolated-pilot.cjs --nutrition-pilot`. La consulta del registro compartido requiere esas funciones; no desplegar antes del paso anterior.
4. Con dos cuentas de prueba distintas, guardar una nueva etiqueta con marca y opción de reutilización, buscar su código desde la segunda y comprobar fuente/porción/macros. Guardar una copia no registra consumo ni añade automáticamente alimentos al inventario seleccionado.

## Comportamiento y límites

- Solo las altas con `shareLabel: true`, código, marca, procedencia `LABEL` y perfil `AS_SOLD` se comparten. El usuario puede desmarcar la reutilización. Sin aprobación del coach.
- Se conserva referencia exacta (cantidad/unidad), marca, fuente y valores nutricionales. El cliente confirma la coincidencia con su empaque. Los datos de Open Food Facts conservan referencia y atribución ODbL.
- Cada cliente guarda su propia copia y mantiene privados sus identificadores, inventario y consumos. La consulta global permite recuperar metadatos del producto por código, después de autorizar el ámbito propio.
- Datos distintos para un mismo código se ofrecen como variantes explícitas; nunca se actualizan alimentos ni snapshots históricos. Una copia ya guardada tiene prioridad al buscar desde su propietario.
- Los productos personales guardados antes de este cambio siguen privados: no se exportan retrospectivamente. La integración culinaria en recetas permanece fuera de este cambio.
- La tabla no concede acceso directo a clientes, anon, authenticated, service_role ni al rol de servidor; este último ejecuta únicamente las funciones nuevas autorizadas. No se publica identidad de quien aportó la etiqueta.

## Reversión

Referencia de código: `7fae6532bd59666ca04b5f21f09d3dea80f4d367`. Verificar disponibilidad en Render antes de publicar.
Revertir código deja las etiquetas compartidas almacenadas e inactivas para esa versión; las copias personales y los consumos conservan su formato anterior. No borrar la tabla para revertir la aplicación.

## Evidencia local

- Cuatro casos de integración con PGlite desechable: reutilización entre gimnasios, relectura desde otro servicio, variantes con Diario intacto, controles de acceso y prioridad HTTP sin consulta externa para productos compartidos.
- Dos casos de interfaz ES/EN: selección explícita de variante con porción de 32 g, y formularios reales de inventario/Diario con guardado explícito y opción privada.
- Sin conexión remota, modificación de cuentas reales, commit, push ni despliegue.
