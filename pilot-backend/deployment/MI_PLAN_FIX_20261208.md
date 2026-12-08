# Corrección de Mi plan — propuesta 2026-12-08

Publicación autorizada el 2026-12-08; ejecución externa pendiente por restricciones de esta sesión. Rama: pilot/isolated-activation.

## Alcance exacto

Lista cerrada: [mi-plan-fix-20261208.files.txt](mi-plan-fix-20261208.files.txt), nueve archivos:

1. nutrika/pilot-auth-ui.js
2. nutrika/pilot-client-journey.js
3. nutrika/pilot-profile-ui.js
4. pilot-backend/tests/mi-plan-session-save.test.cjs
5. ESTADO_ACTUAL.md
6. DECISIONES.md
7. HISTORIAL_TECNICO.md
8. pilot-backend/deployment/MI_PLAN_FIX_20261208.md
9. pilot-backend/deployment/mi-plan-fix-20261208.files.txt

Excluir todo archivo fuera de esta lista: respaldos, .codex, credenciales, CA, SQL, ejecutores, datos, otros ensayos y previews. No usar el manifiesto de 51 archivos del lanzamiento anterior ni git add . Los dos archivos de pruebas de desarrollo originales permanecen locales; no incluirlos porque contienen otros ensayos y dependencias de previews.

## Cambio

[C] SIGNED_IN del mismo actor suspende/revalida sin borrar el borrador. Logout, cambio de usuario/cliente o pérdida vigente de acceso lo eliminan. Lecturas invalidadas por una revalidación posterior no vacían la vista. No guardar borradores en almacenamiento persistente.

[C] newId conserva su retorno síncrono para que operationId sea texto, no una promesa serializada como objeto vacío. Resultado incierto conserva formulario y bloquea otro envío hasta consulta explícita del estado. No cambia reglas nutricionales, esquema, permisos ni backend.

## Verificación reutilizada

[C] Cinco casos específicos aprobados en la sesión anterior: 4/4 nuevos y 1/1 ampliado. Incluyen identidad/foco/logout/scope, borrador, lectura obsoleta, identificador inválido rechazado antes de escritura y resultado incierto sin reenvío automático.

[C] Los cinco bloques de prueba y sus helpers sintéticos se copiaron sin cambios a mi-plan-session-save.test.cjs para excluir ensayos ajenos. Solo sintaxis del archivo nuevo comprobada; no se ejecutaron nuevamente las pruebas. No se afirma una nueva ejecución del archivo consolidado.

## Estado remoto del perfil

[U] Formulario vacío y botón Consultar estado ausente. Esto no demuestra ausencia del perfil en la base.

[C] Sin conector Supabase disponible, ni acceso autenticado de navegador utilizable según impedimentos registrados. Comprobación de presencia de variables de conexión: ausentes; no se mostraron valores. No se reintentó navegador/red rechazados ni se consultaron registros.

[H] Persistencia remota pendiente de lectura autenticada del endpoint GET /api/nutrition-profile para el cliente autorizado. Compartir únicamente existencia/revisión, nunca perfil, identificadores o tokens. No repetir guardado mientras no se aclare el estado. Esta limitación no impide preparar el código local.

## Publicación futura y reversión

[C] Base local: 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2. Índice vacío al preparar. No se certificó ese SHA como despliegue remoto activo.

Proponer después un commit exclusivo de la lista, push normal de pilot/isolated-activation y despliegue manual solo en twogramms-preprod-test, autorizados por el usuario. Conservar Auto-Deploy Off y comando node server/isolated-pilot.cjs --nutrition-pilot. No migraciones.

Referencia de reversión de esta corrección: 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2, con el mismo comando nutricional. Recuperar esa versión de aplicación conserva el estado anterior a la corrección y también sus defectos conocidos; nunca revertir datos o SQL. Antes de desplegar, comprobar disponibilidad de esa versión en Render; no confundirla con la referencia 6b8687f del lanzamiento inicial, cuyo comando no admite --nutrition-pilot.

Pendientes: lectura autenticada del perfil, ejecución de publicación autorizada y aceptación posterior de Mi plan con sesión real. Sin cambios a producción, servidor 3929 ni base recuperada.

## Ejecutor autorizado para PowerShell normal

Antes de continuar, comprobar en Render, exclusivamente en twogramms-preprod-test: Rollback disponible para 61f54057f8ee3e15610ddf6dd8e3574f7bea58e2 (sin ejecutarlo), Auto-Deploy Off y comando node server/isolated-pilot.cjs --nutrition-pilot. Si falta cualquiera, detenerse.

<!-- MI_PLAN_PUBLISH_BEGIN -->
```powershell
& {
  $ErrorActionPreference = 'Stop'
  Set-Location -LiteralPath 'C:\Users\jessl\twogramms-piloto-limpio'
  function Git-Checked {
    $result = @(& git @args)
    if ($LASTEXITCODE -ne 0) { throw 'Git falló; detenido. No reintentar automáticamente.' }
    return $result
  }
  $base = '61f54057f8ee3e15610ddf6dd8e3574f7bea58e2'
  $branch = 'pilot/isolated-activation'
  $manifest = 'pilot-backend/deployment/mi-plan-fix-20261208.files.txt'
  $expected = @(
    'nutrika/pilot-auth-ui.js'
    'nutrika/pilot-client-journey.js'
    'nutrika/pilot-profile-ui.js'
    'pilot-backend/tests/mi-plan-session-save.test.cjs'
    'ESTADO_ACTUAL.md'
    'DECISIONES.md'
    'HISTORIAL_TECNICO.md'
    'pilot-backend/deployment/MI_PLAN_FIX_20261208.md'
    'pilot-backend/deployment/mi-plan-fix-20261208.files.txt'
  )
  function Assert-Exact($actual) {
    if (@($actual).Count -ne 9 -or @(Compare-Object -CaseSensitive $expected @($actual)).Count) {
      throw 'Discrepancia de archivos; detenido. No modificar el índice automáticamente.'
    }
  }
  Assert-Exact @(Get-Content -Encoding UTF8 -LiteralPath $manifest)
  foreach ($path in $expected) {
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { throw 'Falta un archivo autorizado.' }
  }
  if ((Git-Checked branch --show-current) -cne $branch) { throw 'Rama incorrecta.' }
  if ((Git-Checked rev-parse HEAD) -cne $base) { throw 'HEAD distinto de la base; detenerse para revisar.' }
  if ((Git-Checked cat-file -t $base) -ne 'commit') { throw 'Base no recuperable localmente.' }
  if (@(Git-Checked diff --cached --name-only).Count) { throw 'El índice no está vacío.' }
  $confirmation = Read-Host 'Solo tras verificar en twogramms-preprod-test Rollback de 61f5405, Auto-Deploy Off y comando nutricional: escribe VERIFICADO'
  if ($confirmation -cne 'VERIFICADO') { throw 'Recuperación/configuración Render sin verificar.' }
  Git-Checked add -- @expected
  Assert-Exact @(Git-Checked diff --cached --name-only)
  Git-Checked diff --cached --check
  Git-Checked commit -m 'fix(nutrition): conservar borrador y corregir guardado de Mi plan'
  $sha = [string](Git-Checked rev-parse HEAD)
  if ((Git-Checked rev-parse 'HEAD^') -cne $base) { throw 'Padre inesperado; no publicar.' }
  Assert-Exact @(Git-Checked diff-tree --no-commit-id --name-only -r HEAD)
  if (@(Git-Checked diff --cached --name-only).Count) { throw 'Índice no vacío después del commit; no publicar.' }
  Write-Host "COMMIT=$sha"
  Git-Checked push origin 'HEAD:refs/heads/pilot/isolated-activation'
  $remote = @(Git-Checked ls-remote --heads origin 'refs/heads/pilot/isolated-activation')
  if ($remote.Count -ne 1 -or ($remote[0] -split '\s+')[0] -cne $sha) { throw 'No se confirmó el SHA remoto; no desplegar.' }
  Write-Host "PUSH_CONFIRMED=$sha"
  Write-Host 'Render: despliegue manual de este SHA exacto únicamente en twogramms-preprod-test. Mantener Auto-Deploy Off y node server/isolated-pilot.cjs --nutrition-pilot. Verificar Live, SHA y módulos sin guardar perfiles.'
}
```
<!-- MI_PLAN_PUBLISH_END -->

Si falla tras crear el commit, conservar el SHA y detenerse: no volver a ejecutar el bloque completo, no reset, force ni otro commit automático. El ejecutor no usa ni guarda credenciales; Git utiliza su autenticación normal existente. El estado Live y la aceptación autenticada no se presumen a partir del push.
