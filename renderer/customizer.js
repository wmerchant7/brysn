// Customizer UI wiring
(function(){
  const qs = (s)=>document.querySelector(s);
  function openPanel(){ qs('#customizerPanel').style.display='block'; qs('#customizerPanel').setAttribute('aria-hidden','false'); }
  function closePanel(){ qs('#customizerPanel').style.display='none'; qs('#customizerPanel').setAttribute('aria-hidden','true'); }
  qs('#customizerToggle')?.addEventListener('click', ()=>{ const p=qs('#customizerPanel'); if(!p || p.style.display==='block'){ closePanel(); } else { openPanel(); }});
  qs('#closeCustomizer')?.addEventListener('click', closePanel);

  function applySettingsToDOM(settings){
    if(!settings) return;
    if(settings.accent) document.documentElement.style.setProperty('--accent', settings.accent);
    if(settings.uiScale) document.documentElement.style.setProperty('--ui-scale', settings.uiScale);
    if(settings.cardRadius) document.documentElement.style.setProperty('--radius', settings.cardRadius+'px');
    if(settings.theme) document.documentElement.dataset.theme = settings.theme;
    if(settings.bgPreset){
      switch(settings.bgPreset){
        case 'light': document.documentElement.dataset.theme='light'; break;
        case 'organic': document.documentElement.style.setProperty('--bg','#f3efe6'); document.documentElement.style.setProperty('--fg','#08203a'); break;
        default: document.documentElement.dataset.theme='focus';
      }
    }
  }

  // Save/load presets in localStorage
  function savePreset(){
    const preset = {
      accent: qs('#accentColor').value,
      uiScale: qs('#uiScale').value,
      cardRadius: qs('#cardRadius').value,
      bgPreset: qs('#bgPreset').value
    };
    localStorage.setItem('jarvis_preset', JSON.stringify(preset));
    alert('Preset saved locally.');
  }
  function loadPreset(){
    const raw = localStorage.getItem('jarvis_preset');
    if(!raw) return null;
    try{ return JSON.parse(raw);}catch(e){return null}
  }

  qs('#applyPreset')?.addEventListener('click', ()=>{
    const s={accent:qs('#accentColor').value, uiScale:qs('#uiScale').value, cardRadius:qs('#cardRadius').value, bgPreset:qs('#bgPreset').value};
    applySettingsToDOM(s);
    // store to state via window.applyCustomizerState if provided
    if(window.applyCustomizerState) window.applyCustomizerState(s);
  });
  qs('#savePreset')?.addEventListener('click', savePreset);

  // Jarvis-driven customization: send a short prompt to assistant and expect JSON in reply
  qs('#jarvisApply')?.addEventListener('click', async ()=>{
    const text = qs('#jarvisCustomizerInput').value.trim();
    if(!text) return alert('Type a customization instruction for Jarvis.');
    qs('#jarvisApply').disabled = true;
    try{
      const resp = await fetch('http://localhost:3000/api/assistant', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({messages:[{role:'system', content:'You are a UI stylist. Reply only with a JSON object containing optional keys: accent (hex), uiScale (number string), cardRadius (number), bgPreset (dark|light|organic), theme (focus|light|dark).'}, {role:'user', content: text}]})});
      const data = await resp.json();
      const reply = data?.choices?.[0]?.message?.content || JSON.stringify(data);
      // try to extract JSON from reply
      let json = null;
      try{ json = JSON.parse(reply); } catch(e){
        // attempt to find JSON within text
        const m = reply.match(/\{[\s\S]*\}/);
        if(m) try{ json = JSON.parse(m[0]); }catch(e){}
      }
      if(!json) return alert('Jarvis did not return valid JSON. Response:\n'+reply);
      applySettingsToDOM(json);
      if(window.applyCustomizerState) window.applyCustomizerState(json);
      alert('Jarvis customization applied.');
    }catch(err){ console.error(err); alert('Jarvis customization failed.'); }
    qs('#jarvisApply').disabled = false;
  });

  // initialize panel with saved preset
  document.addEventListener('DOMContentLoaded', ()=>{
    const p = loadPreset();
    if(p){ qs('#accentColor').value = p.accent || '#38bdf8'; qs('#uiScale').value = p.uiScale || '1.3'; qs('#cardRadius').value = p.cardRadius || '22'; qs('#bgPreset').value = p.bgPreset || 'dark'; applySettingsToDOM(p); }
  });
})();
