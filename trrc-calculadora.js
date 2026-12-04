/*!
 * Calculadora de prescripción de TRRC · NefroPase
 * Dr. Marco Moro · Servicio de Nefrología · v1.3 (4 de diciembre de 2026)
 * Basada en: protocolo HGM 2025 de TRRC, Manual Permanyer 2021 de TRRC,
 * borrador KDIGO 2026 de LRA (cap. 5), ATN 2008, RENAL 2009 y Murugan 2018/2019.
 * Herramienta docente de apoyo al cálculo. No sustituye el juicio clínico ni el protocolo de la unidad.
 *
 * Integración: en index.html, justo antes de cerrar el body, agregar una etiqueta script
 *   con src="trrc-calculadora.js" (el archivo va junto a index.html en el repositorio).
 * El módulo crea su propio botón en la barra superior (🧮) y su propio modal.
 * No lee ni guarda datos de pacientes.
 */
(function () {
  'use strict';
  if (window.__trrcCalcLoaded) return;
  window.__trrcCalcLoaded = true;

  // ---------- estilos (todo con prefijo trrc-) ----------
  const css = `
  #trrcModal{display:none;position:fixed;inset:0;z-index:6000;background:rgba(15,23,42,.6);align-items:flex-start;justify-content:center;padding:12px;overflow-y:auto;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
  #trrcModal .trrc-card{background:#fff;width:100%;max-width:880px;border-radius:14px;box-shadow:0 10px 25px rgba(0,0,0,.3);overflow:clip;margin:auto 0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#0f172a}
  .trrc-head{background:linear-gradient(135deg,#1e3a8a,#1e40af);color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .trrc-head h2{font-size:17px;font-weight:800;margin:0}
  .trrc-head small{display:block;font-size:11px;opacity:.85;font-weight:600}
  .trrc-x{background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer;flex:none}
  .trrc-tabs{display:flex;gap:6px;padding:10px 12px 0;background:#eff6ff;border-bottom:1px solid #cbd5e1;overflow-x:auto}
  .trrc-tab{border:0;background:transparent;padding:9px 12px;font-weight:700;font-size:13px;color:#475569;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}
  .trrc-tab.on{color:#1e40af;border-bottom-color:#1e40af}
  .trrc-body{padding:14px 16px 18px}
  .trrc-sticky{position:sticky;top:0;z-index:2;background:#1e3a8a;color:#fff;font-size:12.5px;font-weight:700;padding:7px 16px;display:flex;flex-wrap:wrap;gap:4px 14px}
  .trrc-sticky b{color:#fde68a}
  .trrc-sticky .bad{color:#fca5a5}
  .trrc-sec{font-size:12px;font-weight:800;letter-spacing:.06em;color:#1e40af;text-transform:uppercase;margin:14px 0 6px}
  .trrc-sec:first-child{margin-top:0}
  .trrc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  @media(max-width:700px){.trrc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .trrc-f label{display:block;font-size:11.5px;font-weight:700;color:#475569;margin-bottom:3px}
  .trrc-f input,.trrc-f select{width:100%;padding:8px 9px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:16px;background:#fff;color:#0f172a;box-sizing:border-box}
  @media(min-width:600px){.trrc-f input,.trrc-f select{font-size:14px}}
  .trrc-f input:focus,.trrc-f select:focus{outline:none;border-color:#1e40af;background:#eff6ff}
  .trrc-f input:disabled,.trrc-f select:disabled{opacity:.5;background:#f1f5f9}
  .trrc-f .trrc-hint{font-size:10.5px;color:#64748b;margin-top:2px}
  .trrc-res{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
  @media(max-width:700px){.trrc-res{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .trrc-k{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px}
  .trrc-k .l{font-size:11px;font-weight:700;color:#64748b}
  .trrc-k .v{font-size:19px;font-weight:800;color:#0f172a;line-height:1.2}
  .trrc-k .u{font-size:11px;font-weight:600;color:#64748b}
  .trrc-k.main{background:#1e40af;border-color:#1e40af}.trrc-k.main .l,.trrc-k.main .u{color:#dbeafe}.trrc-k.main .v{color:#fff}
  .trrc-k.ok{border-color:#059669;background:#ecfdf5}.trrc-k.warn{border-color:#d97706;background:#fffbeb}.trrc-k.bad{border-color:#dc2626;background:#fef2f2}
  .trrc-k.ok .v{color:#047857}.trrc-k.warn .v{color:#b45309}.trrc-k.bad .v{color:#b91c1c}
  .trrc-alerts{display:flex;flex-direction:column;gap:6px;margin-top:10px}
  .trrc-al{font-size:13px;padding:8px 10px;border-radius:8px;border-left:4px solid}
  .trrc-al.bad{background:#fef2f2;border-color:#dc2626;color:#7f1d1d}.trrc-al.warn{background:#fffbeb;border-color:#d97706;color:#78350f}.trrc-al.ok{background:#ecfdf5;border-color:#059669;color:#064e3b}.trrc-al.info{background:#eff6ff;border-color:#1e40af;color:#1e3a8a}
  .trrc-order{white-space:pre-wrap;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;background:#0f172a;color:#e2e8f0;border-radius:10px;padding:12px;margin-top:8px;line-height:1.45}
  .trrc-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
  .trrc-b{border:0;border-radius:8px;padding:9px 14px;font-weight:700;font-size:13px;cursor:pointer;background:#1e40af;color:#fff}
  .trrc-b.light{background:#e2e8f0;color:#0f172a}
  .trrc-tbl{width:100%;border-collapse:collapse;font-size:12.5px;margin-top:6px}
  .trrc-tbl th{background:#eff6ff;text-align:left;padding:6px;border:1px solid #cbd5e1}
  .trrc-tbl td{padding:6px;border:1px solid #e2e8f0;vertical-align:top}
  .trrc-foot{font-size:11px;color:#64748b;margin-top:14px;line-height:1.4;border-top:1px solid #e2e8f0;padding-top:8px}
  .trrc-formula{font-size:12px;color:#334155;background:#f1f5f9;border-radius:8px;padding:8px 10px;margin-top:8px;line-height:1.55}
  .trrc-chk{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:#334155;margin-top:6px}
  .trrc-chk input{width:auto}
  .trrc-step{display:flex;gap:10px;align-items:flex-start;margin:18px 0 8px;padding-top:12px;border-top:1px solid #e2e8f0}
  .trrc-step:first-child{margin-top:0;padding-top:0;border-top:0}
  .trrc-step .n{flex:none;width:28px;height:28px;border-radius:50%;background:#1e40af;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center}
  .trrc-step b{display:block;font-size:14.5px;color:#1e3a8a}
  .trrc-step small{display:block;font-size:12px;color:#475569;line-height:1.45;margin-top:2px}
  .trrc-sr{margin-top:8px;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:7px 10px;font-size:13px;color:#0f172a;line-height:1.5}
  .trrc-sr b{color:#1e3a8a}
  .trrc-check{border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.6;border:1.5px solid}
  .trrc-check.ok{background:#ecfdf5;border-color:#059669}.trrc-check.bad{background:#fef2f2;border-color:#dc2626}.trrc-check.warn{background:#fffbeb;border-color:#d97706}
  .trrc-check .t{font-weight:800;font-size:14px;margin-bottom:4px}
  .trrc-check .i{display:flex;gap:6px}
  #btnTRRC{background:rgba(255,255,255,.2);border:none;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:17px}
  `;
  const st = document.createElement('style'); st.id = 'trrcStyles'; st.textContent = css; document.head.appendChild(st);

  // ---------- utilidades ----------
  const $ = id => document.getElementById(id);
  const num = id => { const e = $(id); if (!e) return NaN; const v = parseFloat(String(e.value).replace(',', '.')); return v; };
  const r0 = x => isFinite(x) ? Math.round(x).toLocaleString('en-US') : '—';
  const r1 = x => isFinite(x) ? (Math.round(x * 10) / 10).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '—';
  const r2 = x => isFinite(x) ? x.toFixed(2) : '—';
  const pct = x => isFinite(x) ? (x * 100).toFixed(1) + ' %' : '—';
  const round10 = x => Math.round(x / 10) * 10;
  const clampPct = x => isFinite(x) ? Math.min(100, Math.max(0, x)) / 100 : 0;
  const field = (id, label, val, hint, attrs) => `<div class="trrc-f"><label for="${id}">${label}</label><input id="${id}" type="number" inputmode="decimal" step="any" value="${val}" ${attrs || ''}>${hint ? `<div class="trrc-hint">${hint}</div>` : ''}</div>`;
  const sel = (id, label, opts, hint) => `<div class="trrc-f"><label for="${id}">${label}</label><select id="${id}">${opts.map(o => `<option value="${o[0]}"${o[2] ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>${hint ? `<div class="trrc-hint">${hint}</div>` : ''}</div>`;
  const kpi = (l, v, u, cls) => `<div class="trrc-k ${cls || ''}"><div class="l">${l}</div><div class="v">${v}</div><div class="u">${u || ''}</div></div>`;

  // ---------- HTML ----------
  const html = `
  <div class="trrc-card" role="dialog" aria-modal="true" aria-labelledby="trrcTitle">
    <div class="trrc-head"><div><h2 id="trrcTitle">🧮 Calculadora de TRRC</h2><small>Prescripción personalizada · protocolo HGM + KDIGO 2026 (borrador)</small></div><button class="trrc-x" id="trrcClose" title="Cerrar">✕</button></div>
    <div class="trrc-tabs">
      <button class="trrc-tab on" data-t="p">1 · Prescripción</button>
      <button class="trrc-tab" data-t="r">2 · Revisión 24 h</button>
      <button class="trrc-tab" data-t="f">3 · Fármacos</button>
      <button class="trrc-tab" data-t="t">4 · Recambio plasmático</button>
      <button class="trrc-tab" data-t="m">Metas</button>
    </div>
    <div class="trrc-sticky" id="trrcSticky"></div>
    <div class="trrc-body">
      <!-- PRESCRIPCIÓN: en el orden en que se arma la orden -->
      <div data-p="p">
        <div class="trrc-step"><span class="n">1</span><div><b>Modalidad</b><small>Difusión (dializante), convección (reposición) o ambas. Ninguna es superior en mortalidad: elige por FF, acceso y disponibilidad.</small></div></div>
        <div class="trrc-grid">
          ${sel('trrcMod', 'Modalidad', [['HDF', 'CVVHDF (HGM)', 1], ['HD', 'CVVHD'], ['H', 'CVVH']])}
        </div>
        <div class="trrc-sr" id="trrcS1"></div>

        <div class="trrc-step"><span class="n">2</span><div><b>Peso y dosis de efluente</b><small>Q<sub>ef</sub> = dosis meta × peso × (1 + compensación). Meta KDIGO: <i>entregar</i> 20–25 mL/kg/h; se prescribe 25 + 20 %.</small></div></div>
        <div class="trrc-grid">
          ${field('trrcPeso', 'Peso seco previo (kg)', 80, 'Antes de la enfermedad crítica')}
          ${field('trrcTalla', 'Talla (cm)', 170, 'Para peso ideal / ajustado')}
          ${sel('trrcSexo', 'Sexo', [['H', 'Hombre', 1], ['M', 'Mujer']])}
          ${sel('trrcPesoUso', 'Peso para la dosis', [['auto', 'Automático (ajustado si IMC ≥ 30)', 1], ['real', 'Peso seco previo'], ['ajust', 'Peso ajustado'], ['ideal', 'Peso ideal']])}
        </div>
        <div class="trrc-grid" style="margin-top:8px">
          ${field('trrcDosis', 'Dosis meta (mL/kg/h)', 25, 'KDIGO: entregar 20–25')}
          ${field('trrcComp', 'Compensación (%)', 20, 'Pérdidas esperadas (HGM)')}
        </div>
        <div class="trrc-sr" id="trrcS2"></div>

        <div class="trrc-step"><span class="n">3</span><div><b>Acceso y flujo de sangre</b><small>Q<sub>p</sub> = Q<sub>b</sub> × 60 × (1 − Hto). El Q<sub>b</sub> casi no cambia la depuración: fija el denominador de la FF y el tope de la reposición post (Q<sub>p</sub> × 0.25).</small></div></div>
        <div class="trrc-grid">
          ${field('trrcQb', 'Q<sub>b</sub> (mL/min)', 120, 'HGM: 100 citrato · 120 otras')}
          ${field('trrcHto', 'Hematocrito (%)', 30)}
        </div>
        <div class="trrc-sr" id="trrcS3"></div>

        <div class="trrc-step"><span class="n">4</span><div><b>Anticoagulación y PBP</b><small>Con citrato, PBP = citrato meta × Q<sub>b</sub> (L/h) ÷ citrato de la bolsa. Sin citrato, el HGM deja la PBP en 100 mL/h.</small></div></div>
        <div class="trrc-grid">
          ${sel('trrcAnti', 'Anticoagulación', [['sin', 'Sin anticoagulación', 1], ['hep', 'Heparina no fraccionada'], ['cit', 'Citrato regional']])}
          ${field('trrcCitDosis', 'Citrato meta (mmol/L sangre)', 3, 'Solo citrato')}
          ${field('trrcCitBolsa', 'Citrato en bolsa (mmol/L)', 18, 'Prismocitrate 18/0')}
          ${field('trrcPBP', 'PBP manual (mL/h)', '', 'Vacío = automático')}
        </div>
        <div class="trrc-sr" id="trrcS4"></div>

        <div class="trrc-step"><span class="n">5</span><div><b>Líquidos: UF neta</b><small>Va antes del reparto porque el dializante es lo que sobra. UF neta = (ingresos − otros egresos + |meta|) ÷ 24. Ritmo prudente ≈ 1–1.75 mL/kg/h.</small></div></div>
        <div class="trrc-grid">
          ${field('trrcIng', 'Ingresos obligados (mL/24 h)', 2400, 'Infusiones, NPT/NE, fármacos, calcio')}
          ${field('trrcEgr', 'Otros egresos (mL/24 h)', 240, 'Orina, drenajes, sondas')}
          ${field('trrcMeta', 'Meta de balance (mL/24 h)', -1000, 'Negativo = quitar líquido')}
          ${sel('trrcUFmodo', 'UF neta', [['bal', 'Calcular por balance', 1], ['man', 'Escribir en mL/h']])}
        </div>
        <div class="trrc-grid" style="margin-top:8px">
          ${field('trrcUFman', 'UF neta (mL/h)', 130, 'Eliminación de líquidos del paciente')}
        </div>
        <div class="trrc-sr" id="trrcS5"></div>

        <div class="trrc-step"><span class="n">6</span><div><b>Reparto: dializante y reposición</b><small>Disponible = Q<sub>ef</sub> − PBP − UF neta. Se divide en dializante (difusión) y reposición (convección), y la reposición en pre y post.</small></div></div>
        <div class="trrc-grid">
          ${sel('trrcReparto', 'Reposición en', [['pct', 'Porcentaje (%)', 1], ['ml', 'mL/h fijos (HGM)']])}
          ${field('trrcDialPct', 'Dializante (% del disponible)', 50, 'CVVHDF; el resto es reposición')}
          ${field('trrcPrePct', 'Reposición pre (%)', 50, 'Post = 100 − pre')}
          <div class="trrc-f"><label>&nbsp;</label><label class="trrc-chk"><input type="checkbox" id="trrcRound" checked> Redondear a 10 mL/h</label></div>
        </div>
        <div class="trrc-grid" style="margin-top:8px">
          ${field('trrcPre', 'Reposición pre (mL/h)', 0, 'Solo en modo mL/h')}
          ${field('trrcPost', 'Reposición post (mL/h)', 100, 'Solo en modo mL/h (HGM: 100)')}
        </div>
        <div class="trrc-sr" id="trrcS6"></div>

        <div class="trrc-step"><span class="n">7</span><div><b>Comprobación</b><small>La orden tiene que cuadrar: la suma de las bombas es el efluente, ningún flujo negativo, FF &lt; 20–25 %, post ≤ Q<sub>p</sub> × 0.25 y Hto posfiltro &lt; 45 %.</small></div></div>
        <div class="trrc-check" id="trrcCheck"></div>
        <div class="trrc-res" id="trrcOut" style="margin-top:10px"></div>
        <div class="trrc-alerts" id="trrcAlerts"></div>
        <div class="trrc-formula" id="trrcFormulas"></div>

        <div class="trrc-step"><span class="n">8</span><div><b>Orden para el expediente</b><small>Revalora cada 24 h en la pestaña 2: volumen entregado, tiempo sin terapia y BUN efluente/sangre.</small></div></div>
        <div class="trrc-order" id="trrcOrder"></div>
        <div class="trrc-btns"><button class="trrc-b" id="trrcCopy">📋 Copiar orden</button><button class="trrc-b light" id="trrcToRev">Usar en revisión 24 h →</button><button class="trrc-b light" id="trrcReset">Restablecer</button></div>
      </div>
      <!-- REVISIÓN 24 H -->
      <div data-p="r" hidden>
        <div class="trrc-sec">Lo prescrito</div>
        <div class="trrc-grid">
          ${field('trrcRQef', 'Q<sub>ef</sub> prescrito (mL/h)', 2400)}
          ${field('trrcRFD', 'Factor de dilución', 0.98, 'Viene de la pestaña 1')}
          ${field('trrcRPeso', 'Peso para la dosis (kg)', 80)}
          ${field('trrcRUFp', 'UF neta prescrita (mL/h)', 130)}
        </div>
        <div class="trrc-sec">Lo que reporta la máquina (últimas 24 h)</div>
        <div class="trrc-grid">
          ${field('trrcRVef', 'Efluente entregado (L)', 50.4, 'Historia → Volúmenes')}
          ${field('trrcRUFe', 'UF neta entregada (mL)', 2900, 'Eliminación de líquidos del paciente')}
          ${field('trrcRBUNe', 'BUN efluente (mg/dL)', 54, 'Puerto amarillo')}
          ${field('trrcRBUNs', 'BUN sangre prefiltro (mg/dL)', 60, 'Puerto rojo, misma hora')}
        </div>
        <div class="trrc-sec">Balance real</div>
        <div class="trrc-grid">
          ${field('trrcRIng', 'Ingresos reales (mL/24 h)', 2500)}
          ${field('trrcREgr', 'Otros egresos reales (mL/24 h)', 200)}
        </div>
        <div class="trrc-sec">Resultado</div>
        <div class="trrc-res" id="trrcROut"></div>
        <div class="trrc-alerts" id="trrcRAlerts"></div>
        <div class="trrc-formula">Tiempo efectivo = 24 × V entregado / V prescrito · Dosis entregada = V entregado × FD × (BUN efluente / BUN sangre) / peso / 24 · Balance = ingresos − (UF entregada + otros egresos)</div>
      </div>

      <!-- FÁRMACOS -->
      <div data-p="f" hidden>
        <div class="trrc-sec">Aclaramiento extracorpóreo de un fármaco</div>
        <div class="trrc-grid">
          ${field('trrcFQef', 'Q<sub>ef</sub> real (mL/h)', 2400)}
          ${field('trrcFFD', 'Factor de dilución', 0.98)}
          ${field('trrcFPU', 'Unión a proteínas (%)', 10, 'Ficha técnica del fármaco')}
          ${field('trrcFSc', 'Sc manual', '', 'Vacío = 1 − fracción unida')}
        </div>
        <div class="trrc-res" id="trrcFOut" style="margin-top:10px"></div>
        <div class="trrc-alerts"><div class="trrc-al info">Equivalencia orientativa: ajusta el mantenimiento como si el paciente tuviera una TFG cercana al aclaramiento calculado (más la función renal residual). <b>Da siempre la dosis de carga completa.</b> Revisa de nuevo si cambias la dosis o hay muchas horas sin terapia. En CVVHD pura, el coeficiente de saturación cae en moléculas grandes (vancomicina): el cálculo sobreestima.</div></div>
      </div>

      <!-- RECAMBIO PLASMÁTICO (membrana, PrisMax/Prismaflex TPE 2000) -->
      <div data-p="t" hidden>
        <div class="trrc-step"><span class="n">1</span><div><b>Volumen plasmático estimado</b><small>Fórmula de Kaplan: VPE (L) = 0.065 × peso (kg) × (1 − Hto).</small></div></div>
        <div class="trrc-grid">
          ${field('trrcTPeso', 'Peso (kg)', 80)}
          ${field('trrcTHto', 'Hematocrito (%)', 30)}
        </div>
        <div class="trrc-sr" id="trrcT1"></div>

        <div class="trrc-step"><span class="n">2</span><div><b>Volumen a recambiar</b><small>Habitual 1–1.5 volúmenes plasmáticos. Fracción removida por sesión = 1 − e<sup>−n</sup>: 1 volumen ≈ 63 %, 1.5 ≈ 78 %; más de 1.5 añade poco.</small></div></div>
        <div class="trrc-grid">
          ${field('trrcTN', 'Volúmenes plasmáticos (n)', 1, 'Entre 1 y 1.5')}
          ${field('trrcTSes', 'Sesiones programadas', 5, 'Según indicación (ASFA)')}
        </div>
        <div class="trrc-sr" id="trrcT2"></div>

        <div class="trrc-step"><span class="n">3</span><div><b>Acceso y flujo de sangre</b><small>Set TPE 2000: Q<sub>b</sub> de 100 a 400 mL/min; habitual 100–200. Q<sub>p</sub> = Q<sub>b</sub> × 60 × (1 − Hto).</small></div></div>
        <div class="trrc-grid">
          ${field('trrcTQb', 'Q<sub>b</sub> (mL/min)', 150, 'Habitual 100–200')}
        </div>
        <div class="trrc-sr" id="trrcT3"></div>

        <div class="trrc-step"><span class="n">4</span><div><b>Tasa de extracción de plasma y tiempo</b><small>En membrana se extrae ≈ 30 % del plasma que pasa por el filtro: FF plasmática = extracción ÷ Q<sub>p</sub> ≤ 30 %. Tope de la máquina ≈ 2,000 mL/h. Tiempo = volumen ÷ extracción.</small></div></div>
        <div class="trrc-grid">
          ${field('trrcTRem', 'Extracción de plasma (mL/h)', '', 'Vacío = 25 % de Q<sub>p</sub> (máx. 2,000)')}
        </div>
        <div class="trrc-sr" id="trrcT4"></div>

        <div class="trrc-step"><span class="n">5</span><div><b>Líquido de reposición</b><small>Albúmina al 5 % es lo habitual; se puede iniciar con 25–30 % de solución salina. PFC si hay coagulopatía, PTT o sangrado; con ≥ 3 sesiones por semana, los últimos 500 mL con PFC.</small></div></div>
        <div class="trrc-grid">
          ${sel('trrcTRep', 'Reposición', [['alb', 'Albúmina 5 %', 1], ['mix', 'Albúmina 5 % + últimos 500 mL de PFC'], ['pfc', 'Plasma fresco congelado (PFC)']])}
          ${field('trrcTSal', 'Solución salina al inicio (%)', 0, '0–30 % del volumen')}
          ${sel('trrcTAlbC', 'Albúmina de stock', [['20', 'Albúmina 20 % (10 g/50 mL)', 1], ['25', 'Albúmina 25 % (12.5 g/50 mL)']])}
          ${field('trrcTBolsa', 'Volumen por bolsa de PFC (mL)', 250, 'Revisar la etiqueta')}
        </div>
        <div class="trrc-sr" id="trrcT5"></div>

        <div class="trrc-step"><span class="n">6</span><div><b>Anticoagulación y calcio</b><small>En membrana suele bastar heparina: bolo 40–60 UI/kg (3,000–5,000 UI) y 1,000 UI/h según necesidad. Calcio profiláctico y Ca iónico, sobre todo con PFC (contiene citrato).</small></div></div>
        <div class="trrc-grid">
          ${sel('trrcTAnti', 'Anticoagulación', [['hep', 'Heparina no fraccionada', 1], ['sin', 'Sin anticoagulación']])}
          ${field('trrcTHepB', 'Bolo de heparina (UI/kg)', 50, '40–60 UI/kg')}
          ${field('trrcTHepI', 'Infusión de heparina (UI/h)', 1000, 'Según necesidad')}
        </div>
        <div class="trrc-sr" id="trrcT6"></div>

        <div class="trrc-step"><span class="n">7</span><div><b>Comprobación</b><small>La reposición suma el volumen a recambiar, FF plasmática ≤ 30 %, extracción ≤ 2,000 mL/h, Q<sub>b</sub> dentro del rango del set y 1–1.5 volúmenes.</small></div></div>
        <div class="trrc-check" id="trrcTCheck"></div>
        <div class="trrc-res" id="trrcTOut" style="margin-top:10px"></div>

        <div class="trrc-step"><span class="n">8</span><div><b>Orden para el expediente</b><small>Fármacos que se unen a proteínas y anticuerpos terapéuticos (IgG IV, rituximab): administrarlos después de la sesión.</small></div></div>
        <div class="trrc-order" id="trrcTOrder"></div>
        <div class="trrc-btns"><button class="trrc-b" id="trrcTCopy">📋 Copiar orden</button></div>
        <div class="trrc-formula">Fuentes: Ahmed y Kaplan, <i>CJASN</i> 2020;15:1364-70 (recambio por membrana); Kaplan, <i>AJKD</i> 2008;52:1180-96; ASFA 2023, <i>J Clin Apher</i> 2023;38:77-278 (indicaciones y número de sesiones); ficha del set TPE 2000 (Vantive/Baxter).</div>
      </div>

      <!-- METAS -->
      <div data-p="m" hidden>
        <table class="trrc-tbl">
          <tr><th>Parámetro</th><th>Meta</th><th>Fuente</th></tr>
          <tr><td>Dosis entregada</td><td>20–25 mL/kg/h (prescribir 25 × 1.2)</td><td>KDIGO 2026 Rec. 5.3.1 (1B); ATN; RENAL</td></tr>
          <tr><td>Fracción de filtración</td><td>&lt; 20–25 %</td><td>Permanyer; HGM</td></tr>
          <tr><td>Reposición post máxima</td><td>Q<sub>p</sub> × 0.25</td><td>Hoja de prescripción</td></tr>
          <tr><td>Tiempo sin terapia</td><td>&lt; 10 % (&lt; 2.4 h/día)</td><td>HGM; KDIGO 2026 PP 5.10.2</td></tr>
          <tr><td>FUN/BUN</td><td>0.9–1.0 a 24 h; &gt; 0.8 a 48–72 h</td><td>HGM</td></tr>
          <tr><td>Dosis y UF entregadas / prescritas</td><td>&gt; 80 %</td><td>HGM</td></tr>
          <tr><td>Ritmo de UF neta</td><td>≈ 1–1.75 mL/kg/h (observacional)</td><td>Murugan 2018 y 2019</td></tr>
          <tr><td>Citrato: Ca<sup>2+</sup> posfiltro</td><td>&lt; 0.5 mmol/L (habitual 0.25–0.35)</td><td>HGM</td></tr>
          <tr><td>Citrato: Ca<sup>2+</sup> sistémico · Ca total/Ca<sup>2+</sup></td><td>0.9–1.29 mmol/L · &lt; 2.5</td><td>HGM</td></tr>
          <tr><td>Heparina: TTPa</td><td>Paciente 40–45 s · circuito &gt; 65 s</td><td>HGM</td></tr>
          <tr><td>Electrolitos</td><td>Soluciones con K 4; reponer P y Mg desde 48 h; bicarbonato como amortiguador</td><td>HGM; KDIGO 2026 PP 5.7.1</td></tr>
        </table>
        <div class="trrc-formula">Heparina (HGM): bolo de 20 UI/kg e infusión de 10 UI/kg/h (500 UI/mL). Citrato: dializante y reposición <b>sin calcio</b>, calcio en infusión por el retorno venoso. Peso ajustado = PI + 0.4 × (PR − PI).</div>
      </div>

      <div class="trrc-foot">Herramienta de apoyo al cálculo con fines docentes, basada en el protocolo HGM 2025, el Manual Permanyer 2021 y el borrador KDIGO 2026. No es un dispositivo médico validado: verifica cada orden contra el protocolo de tu unidad y el juicio clínico. No guarda ni envía datos.</div>
    </div>
  </div>`;

  // ---------- montaje ----------
  function mount() {
    if ($('trrcModal')) return;
    const m = document.createElement('div'); m.id = 'trrcModal'; m.innerHTML = html; document.body.appendChild(m);
    // botón en la barra de NefroPase (si existe); si no, botón flotante
    const anchor = $('btnNotif') || $('btnDriveCfg');
    if (!$('btnTRRC')) {
      const b = document.createElement('button'); b.id = 'btnTRRC'; b.title = 'Calculadora de TRRC'; b.type = 'button'; b.textContent = '🧮';
      b.addEventListener('click', open);
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor);
      else { Object.assign(b.style, { position: 'fixed', right: '16px', bottom: '16px', zIndex: 5900, background: '#1e40af', color: '#fff', width: '52px', height: '52px', fontSize: '24px', boxShadow: '0 6px 16px rgba(0,0,0,.3)' }); document.body.appendChild(b); }
    }
    $('trrcClose').addEventListener('click', close);
    m.addEventListener('click', e => { if (e.target === m) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.style.display === 'flex') close(); });
    m.querySelectorAll('.trrc-tab').forEach(t => t.addEventListener('click', () => tab(t.dataset.t)));
    m.querySelectorAll('input,select').forEach(i => { i.addEventListener('input', calcAll); i.addEventListener('change', calcAll); });
    $('trrcAnti').addEventListener('change', onAnti);
    $('trrcMod').addEventListener('change', onMod);
    $('trrcReparto').addEventListener('change', onModes); $('trrcUFmodo').addEventListener('change', onModes);
    $('trrcCopy').addEventListener('click', copyOrder);
    $('trrcTCopy').addEventListener('click', copyT);
    $('trrcToRev').addEventListener('click', toReview);
    $('trrcReset').addEventListener('click', () => { m.remove(); mount(); open(); });
    onAnti(); onMod(); onModes(); calcAll();
  }
  function open() { mount(); $('trrcModal').style.display = 'flex'; }
  function close() { $('trrcModal').style.display = 'none'; }
  function tab(t) {
    document.querySelectorAll('#trrcModal .trrc-tab').forEach(x => x.classList.toggle('on', x.dataset.t === t));
    document.querySelectorAll('#trrcModal [data-p]').forEach(x => x.hidden = x.dataset.p !== t);
    $('trrcSticky').hidden = t !== 'p';
  }
  function onAnti() {
    const a = $('trrcAnti').value;
    $('trrcQb').value = a === 'cit' ? 100 : 120;
    $('trrcCitDosis').disabled = $('trrcCitBolsa').disabled = a !== 'cit';
    calcAll();
  }
  function onMod() {
    const md = $('trrcMod').value;
    if (md === 'HD') $('trrcPost').value = 0; else if (num('trrcPost') === 0) $('trrcPost').value = 100;
    $('trrcDialPct').value = md === 'HD' ? 100 : md === 'H' ? 0 : (num('trrcDialPct') === 0 || num('trrcDialPct') === 100 ? 50 : $('trrcDialPct').value);
    onModes();
  }
  function onModes() {
    const pct = $('trrcReparto').value === 'pct', md = $('trrcMod').value;
    $('trrcDialPct').disabled = !pct || md !== 'HDF'; $('trrcPrePct').disabled = !pct || md === 'HD';
    $('trrcPre').disabled = pct; $('trrcPost').disabled = pct;
    $('trrcUFman').disabled = $('trrcUFmodo').value !== 'man';
    calcAll();
  }

  // ---------- cálculo de prescripción ----------
  let LAST = null;
  function prescribe() {
    const peso = num('trrcPeso'), talla = num('trrcTalla'), sexo = $('trrcSexo').value, hto = num('trrcHto') / 100;
    const mod = $('trrcMod').value, anti = $('trrcAnti').value;
    const dosis = num('trrcDosis'), comp = (num('trrcComp') || 0) / 100;
    const qbMin = num('trrcQb'), round = $('trrcRound').checked;
    const R = x => round ? round10(x) : x;
    const al = [];

    // pesos
    const imc = (isFinite(talla) && talla > 0) ? peso / Math.pow(talla / 100, 2) : NaN;
    const pi = isFinite(talla) ? Math.max(0, (sexo === 'H' ? 50 : 45.5) + 0.91 * (talla - 152.4)) : NaN;
    const pa = isFinite(pi) ? pi + 0.4 * (peso - pi) : NaN;
    let uso = $('trrcPesoUso').value, pDosis = peso, pLbl = 'peso seco previo';
    if (uso === 'auto') uso = (isFinite(imc) && imc >= 30 && isFinite(pa)) ? 'ajust' : 'real';
    if (uso === 'ajust' && isFinite(pa)) { pDosis = pa; pLbl = 'peso ajustado'; }
    else if (uso === 'ideal' && isFinite(pi)) { pDosis = pi; pLbl = 'peso ideal'; }

    // flujos de sangre
    const qbH = qbMin * 60, qp = qbH * (1 - hto);
    const qef = R(dosis * pDosis * (1 + comp));

    // PBP
    let pbp; const pbpMan = num('trrcPBP');
    if (isFinite(pbpMan)) pbp = pbpMan;
    else if (anti === 'cit') pbp = R(num('trrcCitDosis') * (qbH / 1000) / num('trrcCitBolsa') * 1000);
    else pbp = 100;
    let pre = num('trrcPre') || 0;
    let post = num('trrcPost') || 0;

    // UF neta
    const ing = num('trrcIng') || 0, egr = num('trrcEgr') || 0, meta = num('trrcMeta') || 0;
    const ufManual = $('trrcUFmodo').value === 'man', ufMan = ufManual ? num('trrcUFman') : NaN;
    let uf = isFinite(ufMan) ? ufMan : R(Math.max(0, (ing - egr - meta) / 24));
    if (!ufManual) $('trrcUFman').value = uf;
    if (!ufManual && (ing - egr - meta) < 0) al.push(['warn', 'Con estos ingresos y egresos la UF neta calculada sería negativa: se programa en 0. Revisa la meta de balance.']);

    // reparto según modalidad
    let qd; const pctMode = $('trrcReparto').value === 'pct';
    const dialPct = mod === 'HD' ? 1 : mod === 'H' ? 0 : clampPct(num('trrcDialPct'));
    const prePct = clampPct(num('trrcPrePct'));
    if (pctMode) {
      const disp = qef - pbp - uf;                       // lo que queda para dializante + reposición
      qd = R(Math.max(0, disp) * dialPct);
      const rep = Math.max(0, disp - qd);
      pre = mod === 'HD' ? 0 : R(rep * prePct); post = mod === 'HD' ? 0 : rep - pre;
      if (mod === 'HD') qd = disp;
      $('trrcPre').value = pre; $('trrcPost').value = post;
    } else if (mod === 'H') { qd = 0; post = Math.max(0, qef - pbp - pre - uf); }
    else { qd = qef - pbp - pre - post - uf; }

    const conv = pbp + pre + post + uf;
    const ff = conv / (qp + pbp + pre);
    const fd = qp / (qp + pbp + pre);
    const htoOut = hto * qbH / (qbH - post - uf);
    const postMax = qp * 0.25;
    const kEf = qef * fd;                                    // depuración de urea estimada sin pérdidas
    const dosisEntEst = kEf / pDosis / (1 + comp);           // con las pérdidas que compensa el %
    const ufKg = uf / pDosis;
    const balPac = ing - egr - uf * 24;

    // alertas
    if (!(peso > 0) || !(qbMin > 0) || !(hto > 0)) al.push(['bad', 'Faltan datos: peso, Q<sub>b</sub> o hematocrito.']);
    if (qd < 0) al.push(['bad', `El dializante sale negativo (${r0(qd)} mL/h): la PBP, la reposición y la UF ya superan la dosis. Sube la dosis o el Q<sub>b</sub>, o baja la UF o la reposición.`]);
    if (ff > 0.25) al.push(['bad', `FF de ${pct(ff)} (> 25 %): riesgo de coagulación. Pasa convección a dializante (CVVHDF), mueve reposición de post a pre o sube el Q<sub>b</sub>.`]);
    else if (ff > 0.20) al.push(['warn', `FF de ${pct(ff)}: en zona límite (20–25 %). Vigila la vida del filtro.`]);
    if (post > postMax) al.push(['bad', `La reposición post (${r0(post)} mL/h) supera el máximo de Q<sub>p</sub> × 0.25 = ${r0(postMax)} mL/h.`]);
    if (htoOut > 0.45) al.push(['bad', `Hto posfiltro estimado de ${(htoOut * 100).toFixed(0)} %: hemoconcentración excesiva.`]);
    else if (htoOut > 0.40) al.push(['warn', `Hto posfiltro estimado de ${(htoOut * 100).toFixed(0)} % (zona 40–50 %).`]);
    if (ufKg > 1.75) al.push(['warn', `UF neta de ${r2(ufKg)} mL/kg/h: por arriba de 1.75 se asoció a mayor mortalidad (Murugan 2019, observacional). Valora la perfusión antes de mantenerla.`]);
    if (qbMin > 200) al.push(['warn', 'Q<sub>b</sub> > 200 mL/min: no alarga la vida del filtro en TRRC y aumenta la carga de citrato.']);
    if (qbMin < 100) al.push(['warn', 'Q<sub>b</sub> < 100 mL/min: aumenta la FF y el riesgo de coagulación.']);
    if (dosis > 30) al.push(['warn', 'Dosis meta > 30 mL/kg/h: sin beneficio en ATN ni RENAL (más hipofosfatemia). Úsala solo de forma transitoria con una indicación precisa.']);
    if (dosisEntEst < 20 && qd >= 0) al.push(['warn', `Con el factor de dilución, la dosis entregada esperada queda en ${r1(dosisEntEst)} mL/kg/h (< 20). Sube la compensación o la dosis.`]);
    if (fd < 0.8) al.push(['info', `Factor de dilución de ${r2(fd)}: más del 20 % del efluente no depura. Considera compensarlo en la dosis.`]);
    if (uso === 'ajust') al.push(['info', `IMC de ${r1(imc)}: la dosis se calculó con el peso ajustado (${r1(pa)} kg = PI + 0.4 × (PR − PI)).`]);
    if (anti === 'cit') al.push(['info', `Citrato: dializante y reposición <b>sin calcio</b>; calcio por el retorno venoso. Medir Ca<sup>2+</sup> posfiltro (meta < 0.5 mmol/L) y sistémico (0.9–1.29), y el cociente Ca total/Ca<sup>2+</sup> (< 2.5).`]);
    if (anti === 'hep') al.push(['info', `Heparina (HGM): bolo de ${r0(20 * peso)} UI (20 UI/kg) e infusión de ${r0(10 * peso)} UI/h = ${r1(10 * peso / 500)} mL/h a 500 UI/mL. TTPa: paciente 40–45 s, circuito > 65 s.`]);
    if (!al.some(a => a[0] === 'bad' || a[0] === 'warn')) al.unshift(['ok', 'La orden cuadra: FF, Hto posfiltro y reposición dentro de metas.']);

    return { peso, talla, imc, pi, pa, pDosis, pLbl, hto, mod, anti, dosis, comp, qbMin, qbH, qp, qef, pbp, pre, post, uf, qd, conv, ff, fd, htoOut, postMax, kEf, dosisEntEst, ufKg, ing, egr, meta, balPac, al, pctMode, dialPct, prePct, ufManual };
  }

  const MODN = { HDF: 'CVVHDF (hemodiafiltración venovenosa continua)', HD: 'CVVHD (hemodiálisis venovenosa continua)', H: 'CVVH (hemofiltración venovenosa continua)' };
  const ANTN = { cit: 'Citrato regional', hep: 'Heparina no fraccionada', sin: 'Sin anticoagulación' };

  function renderP() {
    const p = prescribe(); LAST = p;
    const ffc = p.ff > 0.25 ? 'bad' : p.ff > 0.20 ? 'warn' : 'ok';
    const hc = p.htoOut > 0.45 ? 'bad' : p.htoOut > 0.40 ? 'warn' : 'ok';
    const uc = p.ufKg > 1.75 ? 'warn' : 'ok';
    const qdc = p.qd < 0 ? 'bad' : '';
    $('trrcOut').innerHTML =
      kpi('Q<sub>ef</sub> · dosis', r0(p.qef), `mL/h · ${r1(p.qef / p.pDosis)} mL/kg/h`, 'main') +
      kpi('Q<sub>b</sub>', r0(p.qbMin), `mL/min · Q<sub>p</sub> ${r0(p.qp)} mL/h`) +
      kpi('PBP', r0(p.pbp), p.anti === 'cit' ? 'mL/h · citrato' : 'mL/h') +
      kpi('Dializante (Q<sub>d</sub>)', r0(p.qd), 'mL/h', qdc) +
      kpi('Reposición pre', r0(p.pre), `mL/h${repPct(p, p.pre)}`) +
      kpi('Reposición post', r0(p.post), `mL/h${repPct(p, p.post)} · máx ${r0(p.postMax)}`, p.post > p.postMax ? 'bad' : '') +
      kpi('UF neta', r0(p.uf), `mL/h · ${r2(p.ufKg)} mL/kg/h · ${p.ufManual ? 'manual' : 'por balance'}`, uc) +
      kpi('UF total (convectiva)', r0(p.conv), 'mL/h = PBP + pre + post + UF neta') +
      kpi('Balance esperado', (p.balPac > 0 ? '+' : '') + r0(p.balPac), 'mL/24 h con estos ingresos') +
      kpi('Fracción de filtración', pct(p.ff), 'meta < 20–25 %', ffc) +
      kpi('Factor de dilución', r2(p.fd), `K efectiva ${r0(p.kEf)} mL/h`) +
      kpi('Hto posfiltro', isFinite(p.htoOut) ? (p.htoOut * 100).toFixed(0) + ' %' : '—', 'estimado', hc) +
      kpi('Dosis entregada esperada', r1(p.dosisEntEst), 'mL/kg/h si se pierde el %', p.dosisEntEst >= 20 && p.dosisEntEst <= 27 ? 'ok' : 'warn') +
      kpi('Peso usado', r1(p.pDosis), `kg · ${p.pLbl}${isFinite(p.imc) ? ' · IMC ' + r1(p.imc) : ''}`);
    $('trrcAlerts').innerHTML = p.al.map(a => `<div class="trrc-al ${a[0]}">${a[1]}</div>`).join('');
    $('trrcFormulas').innerHTML = 'Resumen de fórmulas · ' +
      `Q<sub>ef</sub> = ${p.dosis} × ${r1(p.pDosis)} × ${(1 + p.comp).toFixed(2)} = <b>${r0(p.qef)}</b> · ` +
      (p.pctMode && p.mod !== 'HD' ? `Disponible = Q<sub>ef</sub> − PBP − UF = ${r0(p.qef)} − ${r0(p.pbp)} − ${r0(p.uf)} = ${r0(p.qef - p.pbp - p.uf)} → dializante ${Math.round(p.dialPct * 100)} % = <b>${r0(p.qd)}</b>; reposición ${r0(p.pre + p.post)} (pre ${Math.round(p.prePct * 100)} % = <b>${r0(p.pre)}</b>, post <b>${r0(p.post)}</b>) · ` :
      `Q<sub>d</sub> = Q<sub>ef</sub> − PBP − pre − post − UF = ${r0(p.qef)} − ${r0(p.pbp)} − ${r0(p.pre)} − ${r0(p.post)} − ${r0(p.uf)} = <b>${r0(p.qd)}</b> · `) +
      `FF = (${r0(p.pbp)} + ${r0(p.pre)} + ${r0(p.post)} + ${r0(p.uf)}) / (${r0(p.qp)} + ${r0(p.pbp + p.pre)}) = <b>${pct(p.ff)}</b> · ` +
      `UF = (${r0(p.ing)} − ${r0(p.egr)} − (${r0(p.meta)})) / 24 · ` +
      (p.anti === 'cit' ? `PBP = ${num('trrcCitDosis')} mmol/L × ${r1(p.qbH / 1000)} L/h / ${num('trrcCitBolsa')} mmol/L · ` : '') +
      `Hto post = Hto × Q<sub>b</sub> / (Q<sub>b</sub> − post − UF)`;
    $('trrcOrder').textContent = orderText(p);
    renderSteps(p);
    $('trrcSticky').innerHTML = `<span>Q<sub>ef</sub> <b>${r0(p.qef)}</b></span><span>Q<sub>b</sub> <b>${r0(p.qbMin)}</b></span><span>PBP <b>${r0(p.pbp)}</b></span><span>Q<sub>d</sub> <b class="${p.qd < 0 ? 'bad' : ''}">${r0(p.qd)}</b></span><span>Pre <b>${r0(p.pre)}</b></span><span>Post <b>${r0(p.post)}</b></span><span>UF <b>${r0(p.uf)}</b></span><span>FF <b class="${p.ff > 0.25 ? 'bad' : ''}">${pct(p.ff)}</b></span>`;
    // sincroniza pestañas 2 y 3 sin pisar lo que el usuario ya cambió
    syncIfUntouched('trrcFQef', p.qef); syncIfUntouched('trrcFFD', +p.fd.toFixed(2));
  }
  const MODD = { HDF: 'difusión (dializante) + convección (reposición pre y post)', HD: 'solo difusión: todo lo disponible va al dializante, sin reposición', H: 'solo convección: todo lo disponible va a reposición pre y post, sin dializante' };
  function renderSteps(p) {
    const disp = p.qef - p.pbp - p.uf;
    $('trrcS1').innerHTML = `<b>${MODN[p.mod]}</b>: ${MODD[p.mod]}.`;
    $('trrcS2').innerHTML = `Peso usado: <b>${r1(p.pDosis)} kg</b> (${p.pLbl}${isFinite(p.imc) ? `; IMC ${r1(p.imc)}` : ''}${p.pLbl === 'peso ajustado' ? `; PI ${r1(p.pi)} + 0.4 × (${r1(p.peso)} − ${r1(p.pi)})` : ''}).<br>Q<sub>ef</sub> = ${p.dosis} × ${r1(p.pDosis)} × ${(1 + p.comp).toFixed(2)} = <b>${r0(p.qef)} mL/h</b> (${r1(p.qef / p.pDosis)} mL/kg/h prescritos).`;
    $('trrcS3').innerHTML = `Q<sub>b</sub> = ${r0(p.qbMin)} mL/min = ${r0(p.qbH)} mL/h de sangre.<br>Q<sub>p</sub> = ${r0(p.qbMin)} × 60 × ${(1 - p.hto).toFixed(2)} = <b>${r0(p.qp)} mL/h</b> · reposición post máxima = ${r0(p.qp)} × 0.25 = <b>${r0(p.postMax)} mL/h</b>.`;
    let s4 = '';
    if (isFinite(num('trrcPBP'))) s4 = `PBP manual: <b>${r0(p.pbp)} mL/h</b>.`;
    else if (p.anti === 'cit') s4 = `PBP = ${num('trrcCitDosis')} × ${r1(p.qbH / 1000)} L/h ÷ ${num('trrcCitBolsa')} = <b>${r0(p.pbp)} mL/h</b> de citrato. Dializante y reposición sin calcio; calcio por el retorno.`;
    else s4 = `PBP fija del HGM: <b>${r0(p.pbp)} mL/h</b> (predilución mínima).`;
    if (p.anti === 'hep') s4 += `<br>Heparina: bolo ${r0(20 * p.peso)} UI (20 UI/kg) · infusión ${r0(10 * p.peso)} UI/h (10 UI/kg/h) = ${r1(10 * p.peso / 500)} mL/h a 500 UI/mL.`;
    $('trrcS4').innerHTML = s4;
    $('trrcS5').innerHTML = p.ufManual ? `UF neta escrita: <b>${r0(p.uf)} mL/h</b> = ${r2(p.ufKg)} mL/kg/h · balance esperado ${(p.balPac > 0 ? '+' : '') + r0(p.balPac)} mL/24 h.`
      : `UF neta = (${r0(p.ing)} − ${r0(p.egr)} + ${r0(Math.abs(p.meta))}) ÷ 24 = ${r1((p.ing - p.egr - p.meta) / 24)} → <b>${r0(p.uf)} mL/h</b> = ${r2(p.ufKg)} mL/kg/h · balance esperado ${(p.balPac > 0 ? '+' : '') + r0(p.balPac)} mL/24 h.`;
    const rt = p.pre + p.post;
    $('trrcS6').innerHTML = p.pctMode
      ? `Disponible = ${r0(p.qef)} − ${r0(p.pbp)} − ${r0(p.uf)} = <b>${r0(disp)} mL/h</b>.<br>` + (p.mod === 'HD' ? `Dializante = todo el disponible = <b>${r0(p.qd)} mL/h</b>.` : `Dializante ${Math.round(p.dialPct * 100)} % = <b>${r0(p.qd)}</b> · reposición ${r0(rt)} → pre ${Math.round(p.prePct * 100)} % = <b>${r0(p.pre)}</b>, post ${100 - Math.round(p.prePct * 100)} % = <b>${r0(p.post)} mL/h</b>.`)
      : `Pre y post fijos: <b>${r0(p.pre)}</b> y <b>${r0(p.post)} mL/h</b>.<br>Dializante = ${r0(p.qef)} − ${r0(p.pbp)} − ${r0(p.pre)} − ${r0(p.post)} − ${r0(p.uf)} = <b>${r0(p.qd)} mL/h</b>.`;
    // comprobación
    const sum = p.qd + p.pbp + p.pre + p.post + p.uf, items = [];
    const it = (st, t) => items.push([st, t]);
    it(Math.abs(sum - p.qef) <= 1 ? 'ok' : 'bad', `Suma: ${r0(p.qd)} + ${r0(p.pbp)} + ${r0(p.pre)} + ${r0(p.post)} + ${r0(p.uf)} = ${r0(sum)} ${Math.abs(sum - p.qef) <= 1 ? '=' : '≠'} Q<sub>ef</sub> ${r0(p.qef)} mL/h`);
    const neg = [['dializante', p.qd], ['PBP', p.pbp], ['pre', p.pre], ['post', p.post], ['UF neta', p.uf]].filter(x => !(x[1] >= 0)).map(x => x[0]);
    it(neg.length ? 'bad' : 'ok', neg.length ? `Flujo negativo o vacío: ${neg.join(', ')}` : 'Ningún flujo negativo');
    it(p.ff > 0.25 ? 'bad' : p.ff > 0.20 ? 'warn' : 'ok', `FF = ${r0(p.conv)} ÷ ${r0(p.qp + p.pbp + p.pre)} = ${pct(p.ff)} (meta &lt; 20–25 %)`);
    it(p.post > p.postMax ? 'bad' : 'ok', `Reposición post ${r0(p.post)} ≤ máximo ${r0(p.postMax)} mL/h`);
    it(p.htoOut > 0.45 ? 'bad' : p.htoOut > 0.40 ? 'warn' : 'ok', `Hto posfiltro ≈ ${(p.htoOut * 100).toFixed(0)} % (meta &lt; 45 %)`);
    it(p.ufKg > 1.75 ? 'warn' : 'ok', `UF neta ${r2(p.ufKg)} mL/kg/h (≈ 1–1.75)`);
    it(p.dosisEntEst < 20 || p.dosisEntEst > 27 ? 'warn' : 'ok', `Dosis entregada esperada ${r1(p.dosisEntEst)} mL/kg/h (factor de dilución ${r2(p.fd)}; meta 20–25)`);
    const worst = items.some(x => x[0] === 'bad') ? 'bad' : items.some(x => x[0] === 'warn') ? 'warn' : 'ok';
    const ico = { ok: '✅', warn: '⚠️', bad: '❌' };
    $('trrcCheck').className = 'trrc-check ' + worst;
    $('trrcCheck').innerHTML = `<div class="t">${worst === 'ok' ? '✅ La orden cuadra' : worst === 'warn' ? '⚠️ Cuadra, pero revisa los puntos en ámbar' : '❌ La orden no cuadra: corrige los puntos en rojo'}</div>` + items.map(x => `<div class="i"><span>${ico[x[0]]}</span><span>${x[1]}</span></div>`).join('');
  }
  function repPct(p, v) { const t = p.pre + p.post; return t > 0 ? ` · ${Math.round(v / t * 100)} % de la reposición` : ''; }
  function syncIfUntouched(id, v) { const e = $(id); if (e && !e.dataset.touched) e.value = v; }

  function orderText(p) {
    const L = [];
    L.push('PRESCRIPCIÓN DE TRRC');
    L.push(`Modalidad: ${MODN[p.mod]}`);
    L.push(`Peso para la dosis: ${r1(p.pDosis)} kg (${p.pLbl}) · Hto ${r0(p.hto * 100)} %`);
    L.push(`Dosis de efluente: ${r0(p.qef)} mL/h (${r1(p.qef / p.pDosis)} mL/kg/h; meta entregada ${p.dosis} mL/kg/h + ${r0(p.comp * 100)} %)`);
    L.push(`Flujo de sangre (Qb): ${r0(p.qbMin)} mL/min`);
    L.push(`PBP: ${r0(p.pbp)} mL/h${p.anti === 'cit' ? ` (citrato ${num('trrcCitBolsa')} mmol/L; ${num('trrcCitDosis')} mmol/L de sangre)` : ''}`);
    const rt = p.pre + p.post, pc = v => rt > 0 ? ` (${Math.round(v / rt * 100)} %)` : '';
    L.push(`Reposición prefiltro: ${r0(p.pre)} mL/h${pc(p.pre)}`);
    L.push(`Reposición posfiltro: ${r0(p.post)} mL/h${pc(p.post)}`);
    L.push(`Dializante: ${r0(p.qd)} mL/h`);
    L.push(`Eliminación de líquidos (UF neta): ${r0(p.uf)} mL/h${p.ufManual ? '' : ` · meta de balance ${r0(p.meta)} mL/24 h`}`);
    L.push(`Anticoagulación: ${ANTN[p.anti]}`);
    if (p.anti === 'cit') L.push('  Dializante y reposición sin calcio; calcio por el retorno venoso según Ca2+ sistémico. Ca2+ posfiltro meta < 0.5 mmol/L; sistémico 0.9–1.29 mmol/L; Ca total/Ca2+ < 2.5.');
    if (p.anti === 'hep') L.push(`  Bolo ${r0(20 * p.peso)} UI; infusión ${r0(10 * p.peso)} UI/h (${r1(10 * p.peso / 500)} mL/h a 500 UI/mL). TTPa paciente 40–45 s; circuito > 65 s.`);
    L.push(`Comprobación: FF ${pct(p.ff)} · factor de dilución ${r2(p.fd)} · Hto posfiltro estimado ${(p.htoOut * 100).toFixed(0)} %`);
    L.push('Soluciones con bicarbonato y K 4 mEq/L. Reponer fósforo y magnesio. Revalorar dosis y UF cada 24 h (V entregado, tiempo sin terapia, BUN efluente/sangre).');
    return L.join('\n');
  }
  function copyOrder() {
    const t = $('trrcOrder').textContent;
    const ok = () => { if (typeof window.showToast === 'function') window.showToast('📋 Orden de TRRC copiada'); else { const b = $('trrcCopy'); b.textContent = '✅ Copiada'; setTimeout(() => b.textContent = '📋 Copiar orden', 1800); } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fallback); else fallback();
    function fallback() { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { } a.remove(); }
  }
  function toReview() {
    if (!LAST) return;
    $('trrcRQef').value = LAST.qef; $('trrcRFD').value = +LAST.fd.toFixed(2); $('trrcRPeso').value = +LAST.pDosis.toFixed(1); $('trrcRUFp').value = LAST.uf;
    tab('r'); calcAll();
  }

  // ---------- revisión 24 h ----------
  function renderR() {
    const qef = num('trrcRQef'), fd = num('trrcRFD'), peso = num('trrcRPeso'), ufp = num('trrcRUFp');
    const vef = num('trrcRVef'), ufe = num('trrcRUFe'), be = num('trrcRBUNe'), bs = num('trrcRBUNs');
    const ing = num('trrcRIng'), egr = num('trrcREgr');
    const vp = qef * 24 / 1000, tef = 24 * vef / vp, down = 1 - vef / vp, fb = be / bs;
    const del = vef * fd * fb, dk = del * 1000 / peso / 24, rel = del / vp;
    const ufRel = ufe / (ufp * 24), bal = ing - (ufe + egr);
    const al = [];
    if (down > 0.10) al.push(['bad', `Tiempo sin terapia de ${pct(down)} (${r1(24 - tef)} h): meta < 10 %. Busca coagulación, alarmas del acceso, traslados y cambios de bolsa.`]);
    if (fb < 0.8) al.push(['bad', `FUN/BUN de ${r2(fb)}: filtro saturado o tapado. Cambia el filtro y revisa la anticoagulación.`]);
    else if (fb < 0.9) al.push(['warn', `FUN/BUN de ${r2(fb)}: vigila la saturación (meta 0.9–1.0 a las 24 h).`]);
    if (dk < 20) al.push(['bad', `Dosis entregada de ${r1(dk)} mL/kg/h (< 20). Corrige primero el tiempo sin terapia y el filtro; si persiste, sube la prescripción.`]);
    else if (dk > 30) al.push(['warn', `Dosis entregada de ${r1(dk)} mL/kg/h (> 30): sin beneficio adicional; considera bajarla.`]);
    if (rel < 0.8) al.push(['warn', `Dosis entregada/prescrita de ${pct(rel)} (meta > 80 %).`]);
    if (ufRel < 0.8) al.push(['warn', `UF entregada/prescrita de ${pct(ufRel)} (meta > 80 %).`]);
    if (!al.length) al.push(['ok', 'Dosis, filtro y UF dentro de metas.']);
    $('trrcROut').innerHTML =
      kpi('Dosis entregada', r1(dk), 'mL/kg/h', dk >= 20 && dk <= 30 ? 'ok' : 'bad') +
      kpi('Tiempo efectivo', r1(tef), `h · sin terapia ${pct(down)}`, down > 0.10 ? 'bad' : 'ok') +
      kpi('FUN/BUN', r2(fb), 'saturación del efluente', fb < 0.8 ? 'bad' : fb < 0.9 ? 'warn' : 'ok') +
      kpi('Entregada/prescrita', pct(rel), `${r1(del)} de ${r1(vp)} L`, rel < 0.8 ? 'warn' : 'ok') +
      kpi('UF entregada/prescrita', pct(ufRel), `${r0(ufe)} de ${r0(ufp * 24)} mL`, ufRel < 0.8 ? 'warn' : 'ok') +
      kpi('Balance real 24 h', (bal > 0 ? '+' : '') + r0(bal), 'mL', '');
    $('trrcRAlerts').innerHTML = al.map(a => `<div class="trrc-al ${a[0]}">${a[1]}</div>`).join('');
  }

  // ---------- fármacos ----------
  function renderF() {
    const qef = num('trrcFQef'), fd = num('trrcFFD'), pu = num('trrcFPU'), scm = num('trrcFSc');
    const sc = isFinite(scm) ? scm : Math.max(0, 1 - (pu || 0) / 100);
    const cl = sc * qef * fd / 60;
    $('trrcFOut').innerHTML = kpi('Sc usado', r2(sc), isFinite(scm) ? 'manual' : '1 − fracción unida') +
      kpi('CL<sub>TRRC</sub>', r1(cl), 'mL/min', 'main') + kpi('CL<sub>TRRC</sub>', r1(cl * 60 / 1000), 'L/h') +
      kpi('Equivale a TFG de', '≈ ' + r0(cl), 'mL/min (orientativo)');
  }

  // ---------- recambio plasmático ----------
  let TORD = '';
  function renderT() {
    const peso = num('trrcTPeso'), hto = num('trrcTHto') / 100, n = num('trrcTN'), ses = num('trrcTSes');
    const qbMin = num('trrcTQb'), remMan = num('trrcTRem'), rep = $('trrcTRep').value, salPct = clampPct(num('trrcTSal'));
    const albC = num('trrcTAlbC') / 100, bolsa = num('trrcTBolsa'), anti = $('trrcTAnti').value, hepB = num('trrcTHepB'), hepI = num('trrcTHepI');
    const vpe = 0.065 * peso * (1 - hto) * 1000;                 // mL
    const vex = round10(vpe * n), frac = 1 - Math.exp(-n);
    const qp = qbMin * 60 * (1 - hto);
    const rem = isFinite(remMan) ? remMan : Math.min(2000, Math.floor(qp * 0.25 / 10) * 10);
    const ffp = rem / qp, horas = vex / rem;
    const sal = round10(vex * salPct);
    const pfc = rep === 'pfc' ? vex - sal : rep === 'mix' ? Math.min(500, vex - sal) : 0;
    const alb = vex - sal - pfc;
    const gAlb = alb * 0.05, vStock = gAlb / albC, vDil = alb - vStock, frascos = Math.ceil(vStock / 50 - 1e-9), bolsas = bolsa > 0 ? Math.ceil(pfc / bolsa - 1e-9) : 0;
    const hm = h => isFinite(h) ? `${Math.floor(h)} h ${Math.round((h - Math.floor(h)) * 60)} min` : '—';
    $('trrcT1').innerHTML = `VPE = 0.065 × ${r1(peso)} × ${(1 - hto).toFixed(2)} = <b>${r0(vpe)} mL</b> (${r2(vpe / 1000)} L).`;
    $('trrcT2').innerHTML = `Volumen a recambiar = ${r0(vpe)} × ${n} = <b>${r0(vex)} mL</b> por sesión · fracción removida ≈ 1 − e<sup>−${n}</sup> = <b>${Math.round(frac * 100)} %</b> de lo que hay en el plasma (sin contar el rebote).`;
    $('trrcT3').innerHTML = `Q<sub>p</sub> = ${r0(qbMin)} × 60 × ${(1 - hto).toFixed(2)} = <b>${r0(qp)} mL/h</b> de plasma pasan por el filtro.`;
    $('trrcT4').innerHTML = `${isFinite(remMan) ? 'Extracción manual' : `Extracción = ${r0(qp)} × 0.25 (máx. 2,000)`} = <b>${r0(rem)} mL/h</b> · FF plasmática = ${r0(rem)} ÷ ${r0(qp)} = <b>${pct(ffp)}</b> · tiempo = ${r0(vex)} ÷ ${r0(rem)} = <b>${hm(horas)}</b>.`;
    $('trrcT5').innerHTML = (sal ? `Solución salina al inicio: <b>${r0(sal)} mL</b>. ` : '') +
      (alb > 0 ? `Albúmina 5 %: <b>${r0(alb)} mL</b> = ${r1(gAlb)} g → ${r0(vStock)} mL de albúmina al ${num('trrcTAlbC')} % (<b>${frascos} frascos de 50 mL</b>) + ${r0(vDil)} mL de solución salina. ` : '') +
      (pfc > 0 ? `PFC: <b>${r0(pfc)} mL</b> ≈ <b>${bolsas} bolsas</b> de ${r0(bolsa)} mL. ` : '') +
      `<br>Por ${r0(ses)} sesiones: ${alb > 0 ? `${r0(gAlb * ses)} g de albúmina (${frascos * ses} frascos)` : ''}${alb > 0 && pfc > 0 ? ' y ' : ''}${pfc > 0 ? `${bolsas * ses} bolsas de PFC` : ''}.`;
    $('trrcT6').innerHTML = anti === 'hep' ? `Heparina: bolo ${hepB} × ${r1(peso)} = <b>${r0(hepB * peso)} UI</b> · infusión <b>${r0(hepI)} UI/h</b> (${r1(hepI / 500)} mL/h a 500 UI/mL). Vigila sangrado y TTPa.` : `Sin anticoagulación: vigila TMP y coagulación del filtro.`;
    // comprobación
    const items = [], it = (s, t) => items.push([s, t]), sum = sal + alb + pfc;
    it(Math.abs(sum - vex) <= 1 ? 'ok' : 'bad', `Reposición: ${r0(sal)} + ${r0(alb)} + ${r0(pfc)} = ${r0(sum)} ${Math.abs(sum - vex) <= 1 ? '=' : '≠'} volumen a recambiar ${r0(vex)} mL`);
    it(sal >= 0 && alb >= 0 && pfc >= 0 && rem > 0 && qp > 0 ? 'ok' : 'bad', 'Ningún volumen negativo o vacío');
    it(ffp > 0.30 ? 'bad' : ffp > 0.25 ? 'warn' : 'ok', `FF plasmática ${pct(ffp)} (≤ 30 %)`);
    it(rem > 2000 ? 'bad' : 'ok', `Extracción ${r0(rem)} mL/h (≤ 2,000)`);
    it(qbMin < 100 || qbMin > 400 ? 'bad' : qbMin > 200 ? 'warn' : 'ok', `Q<sub>b</sub> ${r0(qbMin)} mL/min (set 100–400; habitual 100–200)`);
    it(n < 1 || n > 1.5 ? 'warn' : 'ok', `${n} ${n === 1 ? 'volumen plasmático' : 'volúmenes plasmáticos'} (1–1.5)`);
    it(salPct > 0.30 ? 'warn' : 'ok', `Solución salina ${Math.round(salPct * 100)} % del volumen (≤ 30 %)`);
    if (anti === 'hep') it(hepB < 40 || hepB > 60 ? 'warn' : 'ok', `Bolo de heparina ${hepB} UI/kg (40–60)`);
    const worst = items.some(x => x[0] === 'bad') ? 'bad' : items.some(x => x[0] === 'warn') ? 'warn' : 'ok', ico = { ok: '✅', warn: '⚠️', bad: '❌' };
    $('trrcTCheck').className = 'trrc-check ' + worst;
    $('trrcTCheck').innerHTML = `<div class="t">${worst === 'ok' ? '✅ La prescripción cuadra' : worst === 'warn' ? '⚠️ Cuadra, pero revisa los puntos en ámbar' : '❌ No cuadra: corrige los puntos en rojo'}</div>` + items.map(x => `<div class="i"><span>${ico[x[0]]}</span><span>${x[1]}</span></div>`).join('');
    $('trrcTOut').innerHTML = kpi('VPE', r0(vpe), 'mL', '') + kpi('Volumen a recambiar', r0(vex), `mL · ${n} VPE · ${Math.round(frac * 100)} % removido`, 'main') +
      kpi('Q<sub>b</sub> / Q<sub>p</sub>', r0(qbMin), `mL/min · Q<sub>p</sub> ${r0(qp)} mL/h`) + kpi('Extracción', r0(rem), `mL/h · FF ${pct(ffp)}`, ffp > 0.30 ? 'bad' : ffp > 0.25 ? 'warn' : 'ok') +
      kpi('Duración', hm(horas), 'por sesión') + kpi('Albúmina', r1(gAlb), `g · ${frascos} frascos al ${num('trrcTAlbC')} %`) + kpi('PFC', r0(pfc), `mL · ${bolsas} bolsas`) + kpi('Solución salina', r0(sal + Math.max(0, vDil)), 'mL (inicio + dilución)');
    const RN = { alb: 'Albúmina 5 %', mix: 'Albúmina 5 % + últimos 500 mL de PFC', pfc: 'Plasma fresco congelado' };
    const L = ['RECAMBIO PLASMÁTICO TERAPÉUTICO (membrana, TPE 2000)',
      `Peso ${r1(peso)} kg · Hto ${r0(hto * 100)} % · VPE ${r0(vpe)} mL (Kaplan)`,
      `Volumen a recambiar: ${r0(vex)} mL (${n} VPE; ≈ ${Math.round(frac * 100)} % removido) · sesión 1 de ${r0(ses)}`,
      `Qb ${r0(qbMin)} mL/min · extracción de plasma ${r0(rem)} mL/h (FF plasmática ${pct(ffp)}) · duración ≈ ${hm(horas)}`,
      `Reposición: ${RN[rep]}, igual al volumen extraído${sal ? `; iniciar con ${r0(sal)} mL de solución salina 0.9 %` : ''}`];
    if (alb > 0) L.push(`  Albúmina 5 %: ${r0(alb)} mL (${r1(gAlb)} g = ${frascos} frascos de albúmina al ${num('trrcTAlbC')} % en ${r0(vDil)} mL de solución salina 0.9 %)`);
    if (pfc > 0) L.push(`  PFC: ${r0(pfc)} mL (${bolsas} bolsas); premedicar por riesgo de reacción`);
    L.push(anti === 'hep' ? `Heparina: bolo ${r0(hepB * peso)} UI; infusión ${r0(hepI)} UI/h según necesidad` : 'Sin anticoagulación');
    L.push('Calcio profiláctico; Ca iónico, Mg, BH y tiempos de coagulación antes y después. IgG IV, rituximab y fármacos unidos a proteínas: después de la sesión.');
    TORD = L.join('\n'); $('trrcTOrder').textContent = TORD;
  }
  function copyT() {
    const t = TORD, b = $('trrcTCopy'), ok = () => { if (typeof window.showToast === 'function') window.showToast('📋 Orden de recambio copiada'); else { b.textContent = '✅ Copiada'; setTimeout(() => b.textContent = '📋 Copiar orden', 1800); } };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    function fb() { const a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { } a.remove(); }
  }

  function calcAll() { try { renderP(); renderR(); renderF(); renderT(); } catch (e) { console.error('TRRC', e); } }
  document.addEventListener('input', e => { if (e.target && (e.target.id === 'trrcFQef' || e.target.id === 'trrcFFD')) e.target.dataset.touched = '1'; }, true);

  window.abrirCalculadoraTRRC = open;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
