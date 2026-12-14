import {prepareVoice,revokeVoice,voiceSupported,voiceEnabled} from "./voice";
import { type Profile, food, clear, newSession, stopped } from "./state";
import { names } from "./lines";
import { icon } from "./items";

const states = {
  introduced: "Presentada",
  recognized: "Reconocida",
  understood: "Comprendida",
  mastered: "Dominada",
};

export function family(p: Profile, done: () => void, save?: () => Promise<void>) {
  const panel = document.querySelector("dialog")!;
  const show = (title: string, body: string) => {
    panel.innerHTML = `<button class="circle exit" aria-label="Cerrar">${icon("close")}</button>
      <h2 id="panel-title">${title}</h2>${body}`;
    panel.querySelector<HTMLButtonElement>(".exit")!.onclick = () =>
      panel.close();
  };
  const limit = (id: "limit" | "daily", title: string) => `<label>${title}
    <select name="${id}">${[0, 5, 10, 15, 20, 30, 45, 60].map((n) => `<option value="${n}" ${n === p[id] ? "selected" : ""}>${n ? n + " min" : "Sin límite"}</option>`).join("")}</select></label>`;
  function summary() {
    const mastered = food.filter(
      (w) => p.results[w]?.state === "mastered",
    ).length;
    show(
      "Progreso familiar",
      `<p>${Math.floor(p.total / 60)} min de juego hoy · ${p.episodes} ${p.episodes === 1 ? "desayuno" : "desayunos"} en total</p>
      <h3>Nivel 1 · Semillita</h3>
      <p>${mastered} de 3 palabras dominadas en este cuento</p>
      <table><thead><tr><th>Palabra</th><th>Sin ayuda</th><th>Con ayuda</th></tr></thead>
      <tbody>${food
        .map((w) => {
          const result = p.results[w];
          return `<tr><th>${names[w]} · ${w}<small>${result ? states[result.state] : "Por descubrir"}</small></th>
          <td>${result?.evidence.independent ?? 0}</td><td>${result?.evidence.assisted ?? 0}</td></tr>`;
        })
        .join("")}</tbody></table>
      <form>${limit("limit", "Por sesión")}${limit("daily", "Por día")}
      <label>Mostrar subtítulos<input type="checkbox" name="captions" ${p.captions ? "checked" : ""}></label>
      <details id="voice-settings"><summary>Micrófono · ${voiceEnabled()?"activado":"apagado"}</summary>
      <p>Prueba solo para adultos. Al tocar el micrófono, Vosk reconoce una palabra en español en este dispositivo durante un máximo de cinco segundos. Pipalo no guarda ni envía la grabación o la transcripción. Para pronunciar la respuesta, el navegador puede enviar la frase del juego a su servicio de voz.</p>
      <p>La primera descarga es de unos 40 MB. El navegador pedirá permiso al tocar el micrófono. Para desactivar, vuelve aquí o recarga la página. También puedes revocar el permiso en los ajustes del sitio.</p>
      ${voiceSupported()?'<label>Autorizo la prueba con mi propia voz en esta pestaña<input name="voice" type="checkbox" '+(voiceEnabled()?"checked":"")+'></label>':'<p>Usa un navegador compatible con HTTPS. Puedes seguir jugando con dibujos.</p>'}
      </details>
      <p role="status"></p>
      <button class="primary">Guardar y volver</button></form>
      ${stopped(p) && p.limit && p.active >= p.limit * 60 ? '<button id="renew">Nueva sesión</button>' : ""}
      <p>El progreso se guarda solo en este navegador. Si borras sus datos, se perderá.</p>
      <button id="delete">Borrar progreso</button>`,
    );
    panel.querySelector("form")!.onsubmit = async (e) => {
      e.preventDefault();
      const values = new FormData(panel.querySelector("form")!);
      if(values.has("voice")&&!voiceEnabled()){
        const status=panel.querySelector<HTMLElement>('[role="status"]')!;
        const submit=panel.querySelector<HTMLButtonElement>("form .primary")!;
        status.textContent="Preparando el reconocimiento de voz…";
        submit.disabled=true;
        try{
          await prepareVoice();
          if(!panel.open||!submit.isConnected||!voiceEnabled())return;
        }catch{
          status.textContent="No se pudo descargar el modelo. Puedes guardar y jugar sin micrófono.";
          panel.querySelector<HTMLInputElement>('[name="voice"]')!.checked=false;
          return;
        }finally{submit.disabled=false;}
      }else if(!values.has("voice"))revokeVoice();
      p.limit = Number(values.get("limit"));
      p.daily = Number(values.get("daily"));
      p.captions = values.has("captions");
      // The save must complete before the dialog closes and the app can
      // reload or navigate away, so settings never silently revert.
      await save?.();
      panel.close();
    };
    panel.querySelector<HTMLInputElement>('[name="voice"]')?.addEventListener("change",e=>{
      if(!(e.target as HTMLInputElement).checked)revokeVoice();
    });
    panel.querySelector("#renew")?.addEventListener("click", () => {
      newSession(p);
      panel.close();
    });
    panel.querySelector("#delete")!.addEventListener("click", () => {
      revokeVoice();
      show(
        "¿Borrar el progreso?",
        `<p>Perderás las palabras, los regalos y los ajustes en este dispositivo.</p>
        <button id="yes">Sí, borrar todo</button><button id="cancel">Cancelar</button>`,
      );
      panel.querySelector("#cancel")!.addEventListener("click", summary);
      panel.querySelector("#yes")!.addEventListener("click", async () => {
        await clear();
        location.reload();
      });
    });
  }
  const a = 7 + Math.floor(Math.random() * 8),
    b = 4 + Math.floor(Math.random() * 6);
  show(
    "Para la familia",
    `<form><label>¿Cuánto es ${a} + ${b}?
    <input aria-label="Respuesta" type="text" inputmode="numeric" maxlength="2" required autocomplete="off"></label>
    <p role="alert"></p><button class="primary">Ver progreso</button></form>`,
  );
  panel.querySelector("form")!.onsubmit = (e) => {
    e.preventDefault();
    const input = panel.querySelector("input")!;
    if (Number(input.value) === a + b) summary();
    else {
      panel.querySelector("p")!.textContent = "Inténtalo de nuevo.";
      input.select();
    }
  };
  panel.onclose = () => {
    if(!voiceEnabled())revokeVoice();
    done();
  };
  panel.showModal();
  panel.querySelector("input")!.focus();
}
