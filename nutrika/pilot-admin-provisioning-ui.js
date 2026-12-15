'use strict';
(function (root) {
  // UI "Agregar cliente" para el panel de coach. Mismo patrón que
  // pilot-coach-history-ui.js (mount/clear/refresh) y el manejo de estado
  // ocupado/errores de pilot-auth-ui.js. No decide por sí sola si está
  // autorizada a mostrarse — vive dentro de #pilot-access, que ya se
  // oculta/muestra según el estado de autenticación.
  //
  // Elección de UX deliberada: el selector de "coach asignado" pide el ID
  // del coach (no un nombre) porque no pude confirmar si profiles expone un
  // nombre/correo legible por otro coach sin verificar su contrato — ver
  // PROVISIONING-GAP.md. El gimnasio NO se pide a mano: se obtiene de la
  // propia membresía activa de quien inició sesión (gym_memberships ya es
  // legible sin modo admin) — el servidor igual valida que esa membresía
  // sea OWNER/ADMIN activa en ese gym_id exacto.
  //
  // Solo OWNER/ADMIN pueden EJECUTAR esta alta (COACH no tiene permiso; ver
  // PROVISIONER_ROLES en pilot-admin-provisioning-service.cjs). Esta vista
  // vive en coach.html, cuyo propio acceso (pilot-auth.js) exige el rol
  // 'COACH' en gym_memberships — así que un OWNER/ADMIN puro, sin 'COACH'
  // en su arreglo de roles, NUNCA llega a ver esta página. Documentado como
  // hallazgo de integración en PROVISIONING-GAP.md: no se modifica aquí el
  // modelo de acceso por página existente. Mientras tanto, esta vista
  // vuelve a leer el rol real para no mostrar un formulario que el
  // servidor rechazaría igual.
  const MESSAGES = {
    AUTH_REQUIRED: 'Tu sesión expiró. Vuelve a iniciar sesión.',
    '42501': 'Tu cuenta no tiene permiso de OWNER/ADMIN activo para dar de alta clientes en este gimnasio.',
    INVALID_EMAIL: 'Escribe un correo válido.',
    INVALID_NAME: 'Escribe un nombre.',
    // Corregido: el coach destino exige el rol COACH literal (confirmado
    // contra el contrato real de pilot_set_coach_client); OWNER/ADMIN ya no
    // sustituyen a COACH, salvo que la misma persona también tenga COACH.
    INVALID_COACH: 'El coach indicado no tiene una membresía activa con el rol COACH en este gimnasio.',
    INVALID_GYM: 'No se pudo determinar tu gimnasio activo. Vuelve a iniciar sesión.',
    USER_NOT_FOUND: 'Ese correo todavía no tiene cuenta en Twogramms y la creación automática no está disponible en este entorno. Contacta al administrador del proyecto.',
    REVISION_CONFLICT: 'Otra operación modificó este registro al mismo tiempo. Intenta de nuevo.',
    RELATED_RECORD_NOT_FOUND: 'Uno de los registros relacionados no se encontró. Verifica los datos e intenta de nuevo.',
    // P2 (auditoría sobre el commit 206d95e, "error 23503 clasificado
    // incorrectamente" / "cliente inexistente confundido con perfil
    // pendiente"): addClient() ya nunca convierte esto en PENDING_PROFILE
    // — es una inconsistencia real (membresía y perfil existen, pero la
    // asignación coach-cliente no pudo completarse) que requiere revisión
    // administrativa, no esperar a que se resuelva sola.
    CLIENT_RECORD_MISSING: 'La cuenta ya existe pero su registro de cliente quedó inconsistente. No se guardó ninguna reanudación automática: contacta al administrador del proyecto antes de reintentar.',
    // Caso defensivo: addClient() ya convierte esto en un resultado normal
    // (PENDING_PROFILE), nunca en un error — este mensaje solo aparecería
    // si otra ruta llegara a propagarlo sin pasar por esa conversión.
    PROFILE_NOT_FOUND: 'Esa persona todavía no inició sesión por primera vez. Vuelve a intentarlo después de que lo haga.',
    ADMIN_INVITE_EMAIL_EXISTS: 'Ese correo ya tiene una cuenta activada en Twogramms.',
    ADMIN_INVITE_UNAVAILABLE: 'Reenviar invitaciones no está disponible en este entorno.',
    // P1 (auditoría sobre el commit 26fd7fc): resendInvite ahora exige una
    // solicitud de activación pendiente y vigente en este gimnasio.
    NO_PENDING_ACTIVATION: 'Ese correo no tiene ninguna solicitud de activación pendiente en este gimnasio. Usa "Agregar cliente" en vez de reenviar.',
    // P1 (auditoría sobre el commit 26fd7fc, "sobrescritura de roles"): la
    // cuenta ya tiene un rol administrativo, pero está inactivo — reactivarlo
    // requiere una acción administrativa aparte, nunca "agregar cliente".
    BLOCKED_PRIVILEGED_ROLE: 'Esa cuenta ya tiene un rol administrativo (OWNER/ADMIN/COACH) inactivo en este gimnasio. Reactivarlo requiere una acción administrativa aparte, no se puede hacer agregándola como cliente.',
    RATE_LIMIT_EXCEEDED: 'Demasiadas solicitudes seguidas. Espera un minuto e intenta de nuevo.',
    PROVISIONING_SERVICE_UNAVAILABLE: 'No se pudo completar la operación. Intenta de nuevo.',
    PROVISIONING_RESULT_UNKNOWN: 'No se pudo confirmar el resultado (problema de conexión). Verifica el estado antes de reintentar.',
  };
  const t=value=>root.PilotAccessLocale?.text(value)??value;
  function messageFor(code) { const fallback=MESSAGES[code] ?? 'No se pudo completar la operación. Intenta de nuevo.';return root.PilotAccessLocale?.message('provision',code,fallback)??fallback; }

  function mount(container, { client, document: doc = root.document }) {
    let actor=null,epoch = 0, busy = false, signature=null, checking=0, translateOptions=()=>{};
    const bindings=new Map();let statusValue=null,statusNode=null;
    const node = (tag, text) => { const n = doc.createElement(tag); if (text !== undefined){const target=tag==='label'&&root.PilotAccessLocale?doc.createElement('span'):n;bindings.set(target,String(text));target.textContent=t(String(text));if(target!==n)n.append(target);} return n; };
    const setStatus=fn=>{statusValue=fn;if(statusNode)statusNode.textContent=fn();};
    root.PilotClientShell?.onLanguageChange(()=>{for(const [n,value]of bindings)n.textContent=t(value);translateOptions();if(statusValue&&statusNode)statusNode.textContent=statusValue();});

    function clear() { checking++;actor=null;signature=null;translateOptions=()=>{};epoch++;busy=false;bindings.clear();statusValue=null;statusNode=null;container.replaceChildren(); }

    async function call(path, { method = 'POST', body: payload } = {}) {
      try {
      const session = await client.auth.getSession();
      const token = session.data?.session?.access_token;
      if (session.error || session.data?.session?.user?.id!==actor || !token) return { error: 'AUTH_REQUIRED' };
      const res = await fetch(path, {
        method, headers: payload ? { 'Content-Type': 'application/json; charset=utf-8', Authorization: 'Bearer ' + token } : { Authorization: 'Bearer ' + token },
        body: payload ? JSON.stringify(payload) : undefined,
      });
      const json = await res.json().catch(() => ({ error: 'PROVISIONING_RESULT_UNKNOWN' }));
      return res.ok ? { data: json.data } : { error: json.error ?? 'PROVISIONING_SERVICE_UNAVAILABLE' };
      } catch { return { error:'PROVISIONING_RESULT_UNKNOWN' }; }
    }

    // Lee TODAS las membresías activas (nunca solo la primera — P2,
    // auditoría sobre el commit 26fd7fc, "multigimnasio") para poder exigir
    // una selección explícita cuando quien inició sesión es OWNER/ADMIN en
    // más de un gimnasio. Elegir silenciosamente memberships.data[0] podía
    // enviar el alta a un gimnasio distinto del que la persona pretendía.
    async function ownActiveMemberships() {
      const session = await client.auth.getSession();
      const id = session.data?.session?.user?.id;
      if (!id) return null;
      const memberships = await client.from('gym_memberships').select('gym_id,roles,active').eq('user_id', id).eq('active', true);
      if(memberships.error)return null;
      const rows=(memberships.data??[]).filter(r=>r.active).map(r=>({gymId:r.gym_id,roles:r.roles??[],id}));
      const gyms=rows.filter(r=>r.roles.some(role=>['OWNER','ADMIN'].includes(role))).map(r=>r.gymId);
      if(gyms.length){
        const [names,coaches]=await Promise.all([
          client.from('gym_memberships').select('gym_id,gym:gyms(name)').eq('user_id',id).eq('active',true).in('gym_id',gyms).then(r=>r.error?[]:r.data).catch(()=>[]),
          client.from('gym_memberships').select('gym_id,user_id,roles,active').in('gym_id',gyms).eq('active',true).contains('roles',['COACH']).then(r=>r.error?[]:r.data).catch(()=>[])
        ]);
        for(const row of rows){
          row.name=names?.find(g=>g.gym_id===row.gymId)?.gym?.name;
          const ids=(coaches??[]).filter(c=>c.active&&c.gym_id===row.gymId&&c.roles?.includes('COACH')).map(c=>c.user_id);
          if(row.roles.includes('COACH'))ids.unshift(id);
          row.coaches=[...new Set(ids.filter(Boolean))];
        }
      }
      const after=await client.auth.getSession();
      return !after.error&&after.data?.session?.user?.id===id?rows:null;
    }

    async function refresh() {
      const attempt=++checking;
      let ownRows = null;
      try { ownRows = await ownActiveMemberships(); } catch { /* fail closed */ }
      if(attempt!==checking)return;
      const next=JSON.stringify(ownRows);
      if(ownRows&&signature===next)return;
      clear();actor=ownRows?.[0]?.id;signature=next;
      const ticket = epoch;
      const heading = node('h3', 'Agregar cliente'); container.append(heading);
      const status = node('p'); status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); container.append(status);
      statusNode=status;

      if (ticket !== epoch) return;
      if (!ownRows || ownRows.length === 0) { setStatus(()=>messageFor('INVALID_GYM')); return; }
      const eligible = ownRows.filter(r => r.roles.includes('OWNER') || r.roles.includes('ADMIN'));
      if (eligible.length === 0) { setStatus(()=>t('Tu cuenta tiene acceso a esta vista pero no permiso de OWNER/ADMIN para dar de alta clientes.')); return; }
      // Nunca se preselecciona un gimnasio cuando hay más de uno elegible:
      // gymId queda null hasta que la propia persona lo elige explícitamente
      // (o, si solo hay uno, es ese — sin fricción adicional para el caso
      // común). El backend (authorizeCaller) revalida de todas formas que
      // el gymId recibido sea exactamente uno donde el actor es OWNER/ADMIN
      // activo — esta UI nunca es la única barrera.
      let gymId = eligible.length === 1 ? eligible[0].gymId : null;

      const form = doc.createElement('form');
      const nameField = node('label', 'Nombre '), nameInput = doc.createElement('input'); nameInput.required = true; nameInput.maxLength = 200; nameField.append(nameInput);
      const emailField = node('label', 'Correo '), emailInput = doc.createElement('input'); emailInput.type = 'email'; emailInput.required = true; emailField.append(emailInput);
      const coachField = doc.createElement('label'), coachInput = doc.createElement('select'),caption=doc.createElement('span');
      coachInput.required=true;coachField.append(caption,coachInput);
      const candidates=()=>eligible.find(r=>r.gymId===gymId)?.coaches??[];
      function showCoaches(){
        const en=root.PilotClientI18n?.getLang()==='en',ids=candidates(),previous=coachInput.value;
        caption.textContent=en?'Assigned coach':'Coach asignado';
        coachInput.replaceChildren();
        const placeholder=doc.createElement('option');placeholder.value='';
        placeholder.textContent=ids.length?(en?'Select a coach':'Selecciona un coach'):(en?'No available coach':'Sin coach disponible');
        coachInput.append(placeholder);
        const self=eligible.find(r=>r.gymId===gymId)?.id;
        for(const id of ids){
          const option=doc.createElement('option');option.value=id;
          option.textContent=id===self?(en?'Me':'Yo'):'Coach · '+id.slice(-8);
          coachInput.append(option);
        }
        coachInput.value=ids.includes(previous)?previous:ids.includes(self)?self:'';
      }
      const submit = node('button', 'Agregar cliente'); submit.type = 'submit';
      const resend = node('button', 'Reenviar invitación'); resend.type = 'button';

      let gymSelect = null;
      if (eligible.length > 1) {
        const gymField = node('label', 'Gimnasio ');
        gymSelect = doc.createElement('select'); gymSelect.required = true;
        const placeholder = node('option','Selecciona un gimnasio…'); placeholder.value = ''; gymSelect.append(placeholder);
        for (const row of eligible) { const opt = doc.createElement('option'); opt.value = row.gymId; opt.textContent = row.name || 'Gym '+(eligible.indexOf(row)+1); gymSelect.append(opt); }
        gymSelect.value = '';
        gymSelect.addEventListener('change', () => { gymId = gymSelect.value || null;coachInput.value='';showCoaches(); });
        gymField.append(gymSelect);
        form.append(nameField, emailField, coachField, gymField, submit);
      } else {
        form.append(nameField, emailField, coachField, submit);
      }
      translateOptions=()=>{
        showCoaches();
        if(gymSelect)eligible.forEach((r,i)=>{gymSelect.children[i+1].textContent=r.name||((root.PilotClientI18n?.getLang()==='en'?'Gym ':'Gimnasio ')+(i+1));});
      };
      translateOptions();container.append(form, resend);

      function setBusy(value) { busy = value; [nameInput, emailInput, coachInput, submit, resend, gymSelect].forEach(el => { if (el) el.disabled = value; }); }

      // P2 (auditoría sobre el commit 60afc33, "selector multigimnasio"):
      // form.reset() SOLO restaura los valores visibles de los controles —
      // nunca dispara 'change', así que el listener de gymSelect de arriba
      // NO se ejecuta y la variable `gymId` (JS, fuera del DOM) seguía
      // apuntando al gimnasio de la operación anterior aunque el <select>
      // ya se viera vacío otra vez. Eso permitía reenviar/dar de alta con
      // un gymId DISTINTO del que la propia interfaz mostraba seleccionado.
      // Se sincroniza aquí explícitamente al mismo estado que al montar.
      function resetGymSelection() {
        if (gymSelect) gymSelect.value = '';
        gymId = eligible.length === 1 ? eligible[0].gymId : null;showCoaches();
      }

      form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy) return;
        // Verificado de nuevo aquí (no solo al montar): el valor viene
        // SIEMPRE de la selección explícita o del único gimnasio elegible,
        // nunca de un valor por defecto silencioso.
        if (!gymId || !eligible.some(r => r.gymId === gymId)) { setStatus(()=>t('Selecciona el gimnasio antes de continuar.')); return; }
        if(!candidates().includes(coachInput.value))return;
        setBusy(true); setStatus(()=>t('Agregando…'));
        const result = await call('/api/admin/clients', { body: { name: nameInput.value.trim(), email: emailInput.value.trim(), coachId: coachInput.value.trim(), gymId } });
        if (ticket !== epoch) return;
        setBusy(false);
        if (result.error) { setStatus(()=>messageFor(result.error)); return; }
        setStatus(()=>result.data.status === 'PENDING_PROFILE'
          ? t(result.data.invite ? 'Invitación enviada a ' : 'Ya existe una invitación pendiente para ') + result.data.email + t('. Falta que esa persona inicie sesión al menos una vez. ')
            + (result.data.autoResumable
              ? t('La asignación se completará automáticamente en ese momento, sin que tengas que hacer nada más.')
              : t('La activación automática no está disponible en este entorno todavía: repite "Agregar cliente" manualmente después de que esa persona inicie sesión (no se reenviará la invitación).'))
          : t(result.data.invite ? 'Cliente agregado. Invitación enviada a ' : 'Cliente agregado y asignado a ') + result.data.email + '.');
        form.reset();
        resetGymSelection();
      });

      resend.addEventListener('click', async () => {
        if (busy) return;
        if (!gymId || !eligible.some(r => r.gymId === gymId)) { setStatus(()=>t('Selecciona el gimnasio antes de continuar.')); return; }
        if (!emailInput.value.trim()) { setStatus(()=>t('Escribe el correo antes de reenviar.')); return; }
        setBusy(true); setStatus(()=>t('Reenviando…'));
        const result = await call('/api/admin/clients/resend-invite', { body: { email: emailInput.value.trim(), gymId } });
        if (ticket !== epoch) return;
        setBusy(false);
        setStatus(()=>result.error ? messageFor(result.error) : t('Invitación reenviada a ') + result.data.email + '.');
      });
    }

    return { clear, refresh, sessionChanged(id){if(actor!==id)clear();} };
  }

  const api = { mount };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PilotAdminProvisioningUI = api;
})(typeof globalThis === 'object' ? globalThis : this);
