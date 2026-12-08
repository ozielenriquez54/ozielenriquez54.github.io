# Propuesta de publicación nutricional — 2026-12-07

Propuesta para autorización; sin commit, push ni despliegue.

## Resultado y base

[U] Ejecución manual: APPLIED_4_MIGRATIONS, stage=complete, preflight=PASSED, records=PRESERVED, permissions=PASSED, última migración 004-weekly-menu-storage.sql, tablesCompared=18. Proyecto autorizado fadbkbdbpuoekolfcbjm. No repetir migraciones. Resultado aportado por el usuario; no se ha repetido consulta remota.

[C] Rama pilot/isolated-activation; HEAD 6b8687f600d20ed9117d123feec90008a97058b5. Índice vacío. Estado actual del remoto Git y de Render no consultado en esta preparación.

## Archivos exactos del commit propuesto

[nutrition-release-20261207.files.txt](nutrition-release-20261207.files.txt) contiene **51 rutas exactas**, relativas a la raíz y sin comodines:

- 38 archivos de aplicación/catálogo: módulos nutricionales, interfaz cliente/coach e idioma, servicios HTTP, persistencia semanal, composición aislada y perfiles de alimentos.
- Cinco pruebas existentes/aprobadas: complex-auth-ui, isolated-pilot, render-readonly, isolated-launch-options y weekly-menu-store.
- Ocho archivos de empaquetado/trazabilidad: .dockerignore, tres documentos de continuidad, plantilla isolated-pilot.env.example, evidencia USDA menu-food-source-evidence.json, esta propuesta y su lista de archivos.

La lista describe cambios respecto a HEAD; las dependencias ya versionadas permanecen en el commit base. No usar git add . ni agregar directorios completos. La evidencia USDA respalda las referencias de catalog-approvals.json. La plantilla contiene marcadores, no secretos reales.

Todo lo no incluido queda excluido y se conserva localmente: respaldos/dumps, .codex, AGENTS.md sin seguimiento, CSV de Supabase, verificacion-piloto.sql, local-preview, scripts server/local-*, server/restore-local-preview.cjs, importadores, archivos .env reales, CA y ejecutores manuales. Los nuevos SQL complex-* y todo remote-integration-20261201 quedan fuera: la migración ya ocurrió por separado y no forma parte del arranque. Otras pruebas de desarrollo y sus fixtures/previews permanecen locales; las cinco seleccionadas no sustituyen toda la evidencia histórica.

[C] La lista de inclusión .dockerignore contiene los nuevos módulos necesarios. Dockerfile existente pilot-backend/deployment/Dockerfile intacto: usuario node y CMD predeterminado conservados. Pruebas, documentos, SQL y herramientas locales no entran en la imagen. Solo se propone cambiar el override del servicio aislado.

## Evidencia reutilizada

[C: continuidad] Imagen twogramms-nutrition-candidate:20261206 construida y empaquetado aprobado, sin red/puertos y con credenciales ficticias. Composición HTTP candidata 1/1; opciones de arranque 2/2; adaptador semanal 3/3; ensayo transaccional 15/15; persistencia/concurrencia 5/5. No reejecutados. Las 81 combinaciones aprobadas corresponden al menú documentado, no a todos los perfiles.

[U] Migraciones y conservación/permisos remotos aprobados según JSON recibido. Auth real, recorrido cliente/coach, sesiones y reversión operativa tras desplegar permanecen pendientes. Publicación no equivale a piloto listo para clientes.

## Acciones concretas a autorizar

1. **Commit:** exclusivamente las 51 rutas de la lista, en pilot/isolated-activation. Título propuesto: feat(nutrition): activar candidato nutricional aislado con persistencia semanal. Antes, cotejar diff e índice exactos; detenerse ante cambios nuevos o datos sensibles.
2. **Push:** normal, únicamente a origin/pilot/isolated-activation, sin force. Verificar primero destino remoto y rama mediante lectura; detenerse si divergió, sin reset/rebase/merge automático. No publicar imagen en otro registro.
3. **Despliegue:** manual del nuevo SHA únicamente en twogramms-preprod-test, conservando Auto-Deploy Off. Antes, verificar identidad, commit/comando actuales y disponibilidad del despliegue anterior; las capturas históricas no prueban el estado actual. Conservar variables/secretos/CA existentes; nunca usar credencial administrativa en el backend. Detenerse ante configuración o permisos faltantes.

Comando candidato, desde /app/pilot-backend:

    node server/isolated-pilot.cjs --nutrition-pilot

Conecta perfiles, inventario, revisiones y menú semanal SQL; no migra. Después del despliegue, comprobar salud/configuración, SHA nuevo e indicadores profileAvailable/journeyAvailable. Aceptación funcional remota queda pendiente como etapa separada.

## Regreso a 6b8687f

Referencia exacta: **6b8687f600d20ed9117d123feec90008a97058b5**. La autorización de despliegue propuesta incluye regresar a esa versión en el mismo servicio ante fallo del candidato.

Restablecer el comando anterior:

    node server/isolated-pilot.cjs

Restaurar el despliegue previo de ese SHA y verificar versión activa y comando. El commit anterior no admite --nutrition-pilot; retirar la opción es obligatorio al regresar. Comprobar antes de activar que el mecanismo permita recuperar la versión y coordinar el cambio de comando; si no hay versión recuperable, no desplegar. Reversión operativa aún no ensayada.

Quitar solo la opción sobre la imagen nueva no acredita regreso a 6b8687f. No reset --hard, force-push, reversión SQL, restauración de dumps encima ni borrado de tablas/filas. Conservar las cuatro migraciones y registros. Producción, servidor 3929 y base recuperada quedan fuera del alcance.
