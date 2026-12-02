// 저장소: Supabase가 있으면 서버, 없으면 이 폰에만
(function () {
  const C = window.CONFIG;
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('void1203_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('void1203_' + k, JSON.stringify(v)); } catch (e) {} },
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2));
  let device = LS.get('device', null); if (!device) { device = uuid(); LS.set('device', device); }
  const DEMO = !(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  const sb = DEMO ? null : window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  let ownerKey = device;
  (async () => { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(device)); ownerKey = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) {} })();
  const FAKE = ['쭈니바라기', '하츄별', '1203대원', '쭈콩', '밤하늘하츄', '쭈쭈', '새벽교신', '보라하츄', '행성지기'];

  window.STORE = {
    DEMO, device, LS,
    get ownerKey() { return ownerKey; },
    get myName() { return LS.get('name', ''); },
    set myName(v) { LS.set('name', v); },
    async saveMessage(name, msg) {
      LS.set('my_msg', msg);
      if (DEMO) return;
      const { error } = await sb.rpc('save_message', { p_device: device, p_name: name, p_msg: msg, p_first: '', p_why: '', p_best: '' }); if (error) console.warn(error);
    },
    async submitClear(name, ms) {
      const best = LS.get('best_ms', null); if (best == null || ms < best) LS.set('best_ms', ms);
      if (DEMO) { const l = LS.get('demo_rank', []); l.push({ name, ms, device }); LS.set('demo_rank', l); return; }
      const { error } = await sb.rpc('submit_clear', { p_device: device, p_name: name, p_ms: Math.round(ms) }); if (error) console.warn(error);
    },
    async topClears() {
      if (DEMO) {
        const fake = FAKE.map((n, i) => ({ name: n, ms: 95000 + i * 17000 + Math.floor(Math.random() * 8000) }));
        const best = new Map();
        [...fake, ...LS.get('demo_rank', [])].forEach(x => { const k = x.device || x.name; if (!best.has(k) || best.get(k).ms > x.ms) best.set(k, x); });
        return [...best.values()].sort((a, b) => a.ms - b.ms).slice(0, 10);
      }
      const { data } = await sb.from('clears').select('name,ms').order('ms', { ascending: true }).limit(10);
      return data || [];
    },
  };
})();
