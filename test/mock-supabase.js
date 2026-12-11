/* In-memory Supabase mock for UI testing only. State persists in localStorage across page loads. */
(function () {
  const K = '__mockdb', SK = '__mocksess';
  const uuid = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); });
  const T = ['profiles','organizations','representatives','food_listings','food_requests','pickup_otps','requirements','notifications','messages','reports','badge_definitions','org_badges','certificates','verification_documents','contact_messages','faqs','testimonials','audit_log','rep_locations','users','document_reviews','leaderboard_overrides','app_settings','landing_snapshots','conversations','conversation_messages'];
  let db = JSON.parse(localStorage.getItem(K) || 'null');
  if (!db) {
    db = {}; T.forEach((t) => (db[t] = []));
    db.badge_definitions = [
      { code: 'first_donation', applies_to: 'donor', name: 'First donation', metric: 'donations', threshold: 1 },
      { code: 'regular_giver', applies_to: 'donor', name: 'Regular giver', metric: 'donations', threshold: 5 },
      { code: 'first_pickup', applies_to: 'ngo', name: 'First pickup', metric: 'donations', threshold: 1 }];
  }
  T.forEach((t) => { if (!db[t]) db[t] = []; });
  const save = () => localStorage.setItem(K, JSON.stringify(db));
  const uid = () => localStorage.getItem(SK);
  const me = () => db.users.find((u) => u.id === uid());
  const prof = () => db.profiles.find((p) => p.id === uid());
  const org = (id) => db.organizations.find((o) => o.id === id);
  const myOrg = () => db.organizations.find((o) => o.owner_id === uid());
  const now = () => new Date().toISOString();
  const notify = (orgId, title, body) => { const o = org(orgId); if (o) db.notifications.push({ id: uuid(), user_id: o.owner_id, title, body: body || null, read: false, created_at: now() }); };
  const err = (m) => ({ data: null, error: { message: m } });
  const award = (orgId) => {
    const o = org(orgId); if (!o) return;
    const done = db.food_requests.filter((r) => r.status === 'completed').filter((r) => { const l = db.food_listings.find((x) => x.id === r.listing_id); return r.ngo_org_id === orgId || l.donor_org_id === orgId; });
    const units = done.reduce((a, r) => a + r.quantity, 0);
    db.badge_definitions.filter((b) => b.applies_to === o.kind).forEach((b) => {
      const v = b.metric === 'donations' ? done.length : units;
      if (v >= b.threshold && !db.org_badges.find((x) => x.org_id === orgId && x.badge_code === b.code)) {
        db.org_badges.push({ org_id: orgId, badge_code: b.code, earned_at: now() });
        db.certificates.push({ id: uuid(), org_id: orgId, badge_code: b.code, title: b.name, serial: 'AS-' + Math.random().toString(36).slice(2, 12).toUpperCase(), issued_at: now() });
        notify(orgId, 'New badge earned', b.name);
      }
    });
  };
  const rpcs = {
    link_my_rep() {
      const u = me(); if (!u) return err('Not signed in');
      let r = db.representatives.find((x) => x.user_id === u.id);
      if (!r) { r = db.representatives.find((x) => (x.email || '').toLowerCase() === u.email.toLowerCase() && !x.user_id); if (!r) return { data: { linked: false }, error: null }; r.user_id = u.id; if (!myOrg() && prof().role !== 'admin') prof().role = 'rep'; notify(r.org_id, 'Representative joined', r.name); }
      return { data: { linked: true, rep_id: r.id, name: r.name, org_name: org(r.org_id).name }, error: null };
    },
    rep_my_pickups() {
      const reps = db.representatives.filter((x) => x.user_id === uid()).map((x) => x.id);
      return { data: db.food_requests.filter((r) => reps.includes(r.rep_id) && ['accepted', 'completed'].includes(r.status)).map((r) => {
        const l = db.food_listings.find((x) => x.id === r.listing_id), d = org(l.donor_org_id), n = org(r.ngo_org_id), o = db.pickup_otps.find((x) => x.request_id === r.id);
        return { request_id: r.id, status: r.status, trip_status: r.trip_status || 'assigned', eta: r.eta || null, quantity: r.quantity, listing_title: l.title, unit: l.unit, category: l.category, pickup_by: l.pickup_by, safety_notes: l.safety_notes, photo_path: l.photo_path, donor_name: d.name, donor_phone: d.phone, donor_address: d.address, donor_lat: d.lat, donor_lng: d.lng, ngo_name: n.name, ngo_phone: n.phone, ngo_address: n.address, ngo_lat: n.lat, ngo_lng: n.lng, trip_started_at: r.trip_started_at, arrived_at: r.arrived_at, collected_at: r.collected_at, delivered_at: r.delivered_at, trip_updated_at: r.trip_updated_at, otp: r.status === 'accepted' && o ? o.otp : null, created_at: r.created_at };
      }), error: null };
    },
    set_trip_status(a) {
      const r = db.food_requests.find((x) => x.id === a.p_request); if (!r) return err('Request not found');
      const isRep = db.representatives.find((x) => x.id === r.rep_id && x.user_id === uid());
      if (!isRep && org(r.ngo_org_id).owner_id !== uid()) return err('Only the assigned representative or the NGO can update this pickup');
      if (a.p_status === 'delivered') { if (r.status !== 'completed' || r.trip_status !== 'collected') return err('Mark delivered only after the donor has confirmed the OTP'); }
      else if (r.status !== 'accepted') return err('This pickup is not active');
      r.trip_status = a.p_status; r.eta = a.p_eta || (a.p_status === 'arrived' ? now() : r.eta); r.trip_updated_at = now();
      if (a.p_status === 'on_the_way') r.trip_started_at = r.trip_started_at || now(); if (a.p_status === 'arrived') r.arrived_at = now(); if (a.p_status === 'delivered') r.delivered_at = now();
      const l = db.food_listings.find((x) => x.id === r.listing_id);
      const msg = (r.rep_name || 'The representative') + (a.p_status === 'on_the_way' ? ' is on the way' : ' has arrived') + ' for "' + l.title + '"';
      notify(l.donor_org_id, 'Pickup update', msg); notify(r.ngo_org_id, 'Pickup update', msg); return { data: null, error: null };
    },
    public_leaderboard(a) {
      const pct = Number((db.app_settings.find((x) => x.key === 'leaderboard_percent') || { value: 25 }).value);
      const rows = db.organizations.filter((o) => o.kind === a.p_kind && o.verification === 'approved' && !o.suspended).map((o) => {
        const done = db.food_requests.filter((r) => r.status === 'completed' && (o.kind === 'ngo' ? r.ngo_org_id === o.id : db.food_listings.find((l) => l.id === r.listing_id).donor_org_id === o.id));
        const ov = db.leaderboard_overrides.find((x) => x.org_id === o.id);
        return { org_id: o.id, name: o.name, org_type: o.org_type, pickups: done.length, units: done.reduce((x, r) => x + r.quantity, 0), action: ov && ov.action };
      }).filter((x) => x.pickups > 0 && x.action !== 'hide').sort((x, y) => (y.action === 'pin') - (x.action === 'pin') || y.units - x.units);
      const n = Math.max(1, Math.ceil(rows.length * pct / 100));
      return { data: rows.map((x, i) => ({ ...x, rank: i + 1, curated: !!x.action, pinned: x.action === 'pin' })).filter((x) => x.rank <= n || x.pinned), error: null };
    },
    latest_landing() { const s = db.landing_snapshots[db.landing_snapshots.length - 1]; return { data: s ? { ...s.data, taken_at: s.taken_at } : {}, error: null }; },
    admin_refresh_landing() {
      if (prof().role !== 'admin') return err('Admins only');
      const d = db.food_requests.filter((r) => r.status === 'completed');
      db.landing_snapshots.push({ id: uuid(), taken_at: now(), data: { pickups: d.length, units: d.reduce((x, r) => x + r.quantity, 0), week_pickups: d.length, week_units: d.reduce((x, r) => x + r.quantity, 0), listings_week: db.food_listings.length, top_donor: (rpcs.public_leaderboard({ p_kind: 'donor' }).data[0] || {}).name || null } });
      db.audit_log.push({ id: uuid(), admin_id: uid(), action: 'landing_refreshed', details: {}, created_at: now() }); return { data: null, error: null };
    },
    admin_set_leaderboard(a) {
      if (prof().role !== 'admin') return err('Admins only');
      db.leaderboard_overrides = db.leaderboard_overrides.filter((x) => x.org_id !== a.p_org);
      if (a.p_action !== 'clear') { if (!(a.p_reason || '').trim()) return err('A reason is required'); db.leaderboard_overrides.push({ org_id: a.p_org, action: a.p_action, boost: a.p_boost || 0, reason: a.p_reason, admin_id: uid() }); }
      db.audit_log.push({ id: uuid(), admin_id: uid(), action: 'leaderboard_' + a.p_action, details: { reason: a.p_reason }, created_at: now() }); return { data: null, error: null };
    },
    admin_set_setting(a) { if (prof().role !== 'admin') return err('Admins only'); db.app_settings = db.app_settings.filter((x) => x.key !== a.p_key); db.app_settings.push({ key: a.p_key, value: a.p_value }); return { data: null, error: null }; },
    admin_warn_org(a) { if (prof().role !== 'admin') return err('Admins only'); const r = db.reports.find((x) => x.id === a.p_report); if (r.status === 'open') r.status = 'reviewing'; notify(r.reported_org, 'Warning from AnnSetu admin', a.p_message); db.audit_log.push({ id: uuid(), admin_id: uid(), action: 'report_warning', details: { message: a.p_message }, created_at: now() }); return { data: null, error: null }; },
    public_listings_preview() { return { data: db.food_listings.filter((l) => l.status === 'active' && new Date(l.pickup_by) > new Date() && l.qty_reserved < l.quantity).map((l) => ({ ...l, donor_name: org(l.donor_org_id).name })), error: null }; },
    is_admin() { return { data: prof() && prof().role === 'admin', error: null }; },
    create_request(a) {
      const o = myOrg(); if (!o || o.kind !== 'ngo' || o.verification !== 'approved' || o.suspended) return err('Only verified, active NGOs can request food');
      const rep = db.representatives.find((r) => r.id === a.p_rep && r.org_id === o.id); if (!rep) return err('Choose one of your own representatives');
      const l = db.food_listings.find((x) => x.id === a.p_listing);
      if (!l || l.status !== 'active' || new Date(l.pickup_by) <= new Date()) return err('This listing is no longer available');
      if (a.p_qty < 1 || a.p_qty > l.quantity - l.qty_reserved) return err('Quantity exceeds what is available');
      if (db.food_requests.find((r) => r.listing_id === l.id && r.ngo_org_id === o.id && r.status === 'pending')) return err('duplicate key value violates unique constraint');
      if (l.reserved_for && l.reserved_for !== o.id) return err('This food is reserved for another organisation');
      const r = { id: uuid(), listing_id: l.id, ngo_org_id: o.id, rep_id: rep.id, rep_name: rep.name, rep_phone: rep.phone, quantity: a.p_qty, status: 'pending', created_at: now() };
      db.food_requests.push(r);
      if (l.reserved_for === o.id) { // pledged food: accepted automatically
        l.qty_reserved += a.p_qty; if (l.qty_reserved === l.quantity) l.status = 'reserved'; r.status = 'accepted';
        db.pickup_otps.push({ request_id: r.id, ngo_org_id: o.id, otp: String(Math.floor(1000 + Math.random() * 9000)), expires_at: l.pickup_by });
        notify(l.donor_org_id, 'Pickup arranged', rep.name + ' will collect ' + l.title); return { data: r.id, error: null };
      }
      notify(l.donor_org_id, 'New food request', a.p_qty + ' ' + l.unit + ' of ' + l.title); return { data: r.id, error: null };
    },
    respond_request(a) {
      const r = db.food_requests.find((x) => x.id === a.p_request), l = db.food_listings.find((x) => x.id === r.listing_id);
      if (org(l.donor_org_id).owner_id !== uid()) return err('Not your listing'); if (r.status !== 'pending') return err('Request already handled');
      if (a.p_accept) {
        if (l.status !== 'active') return err('Listing is no longer active'); if (r.quantity > l.quantity - l.qty_reserved) return err('Not enough quantity left');
        l.qty_reserved += r.quantity; if (l.qty_reserved === l.quantity) l.status = 'reserved'; r.status = 'accepted';
        db.pickup_otps.push({ request_id: r.id, ngo_org_id: r.ngo_org_id, otp: String(1000 + Math.floor(Math.random() * 9000)), attempts: 0, expires_at: new Date(Date.now() + 864e5).toISOString() });
        notify(r.ngo_org_id, 'Request accepted', 'Collect ' + l.title);
      } else { r.status = 'rejected'; notify(r.ngo_org_id, 'Request rejected', l.title); }
      return { data: null, error: null };
    },
    cancel_request(a) {
      const r = db.food_requests.find((x) => x.id === a.p_request);
      if (r.status === 'accepted') { const l = db.food_listings.find((x) => x.id === r.listing_id); l.qty_reserved -= r.quantity; if (l.status === 'reserved') l.status = 'active'; db.pickup_otps = db.pickup_otps.filter((o) => o.request_id !== r.id); }
      r.status = 'cancelled'; return { data: null, error: null };
    },
    confirm_pickup(a) {
      const r = db.food_requests.find((x) => x.id === a.p_request), l = db.food_listings.find((x) => x.id === r.listing_id), o = db.pickup_otps.find((x) => x.request_id === r.id);
      if (!o) return err('No active OTP for this request'); if (o.otp !== a.p_otp) { o.attempts++; return { data: false, error: null }; }
      r.status = 'completed'; r.completed_at = now(); r.trip_status = 'collected'; r.collected_at = now(); db.pickup_otps = db.pickup_otps.filter((x) => x.request_id !== r.id);
      if (l.qty_reserved === l.quantity) l.status = 'completed'; award(l.donor_org_id); award(r.ngo_org_id); notify(r.ngo_org_id, 'Pickup confirmed', l.title); return { data: true, error: null };
    },
    review_org(a) {
      if (prof().role !== 'admin') return err('Admins only');
      if (a.p_approve && !db.verification_documents.find((d) => d.org_id === a.p_org && d.status === 'approved') && !org(a.p_org).no_certificate) return err('Approve at least one verification document first');
      if (!a.p_approve && !(a.p_note || '').trim()) return err('A note is required when rejecting');
      const o = org(a.p_org); o.verification = a.p_approve ? 'approved' : 'rejected'; o.verification_note = a.p_note;
      db.audit_log.push({ id: uuid(), admin_id: uid(), action: a.p_approve ? 'org_approved' : 'org_rejected', target_table: 'organizations', details: { note: a.p_note }, created_at: now() });
      notify(o.id, a.p_approve ? 'Organisation verified' : 'Verification rejected', a.p_note); return { data: null, error: null };
    },
    review_document(a) { const d = db.verification_documents.find((x) => x.id === a.p_doc); d.status = a.p_status; d.reviewer_note = a.p_note; db.audit_log.push({ id: uuid(), admin_id: uid(), action: 'document_' + a.p_status, target_table: 'verification_documents', details: {}, created_at: now() }); return { data: null, error: null }; },
    suspend_org(a) { const o = org(a.p_org); o.suspended = a.p_suspend; o.suspended_reason = a.p_reason; return { data: null, error: null }; },
    admin_withdraw_listing(a) { db.food_listings.find((l) => l.id === a.p_listing).status = 'withdrawn'; return { data: null, error: null }; },
    resolve_report(a) { const r = db.reports.find((x) => x.id === a.p_report); r.status = a.p_status; r.admin_note = a.p_note; return { data: null, error: null }; },
    update_location(a) { db.rep_locations = db.rep_locations.filter((x) => x.request_id !== a.p_request); db.rep_locations.push({ request_id: a.p_request, lat: a.p_lat, lng: a.p_lng, updated_at: now() }); return { data: null, error: null }; },
    _conv(donor, ngo) { let c = db.conversations.find((x) => x.donor_org_id === donor && x.ngo_org_id === ngo); if (!c) { c = { id: uuid(), donor_org_id: donor, ngo_org_id: ngo, created_at: now(), last_message_at: now() }; db.conversations.push(c); } return c; },
    _msg(c, body) { const m = { id: uuid(), conversation_id: c.id, sender_id: uid(), body, created_at: now() }; db.conversation_messages.push(m); c.last_message_at = m.created_at; const to = org(c.donor_org_id).owner_id === uid() ? c.ngo_org_id : c.donor_org_id; notify(to, 'Message from ' + myOrg().name, body.slice(0, 80)); return m; },
    fulfil_need(a) {
      const o = myOrg(); if (!o || o.kind !== 'donor' || o.verification !== 'approved') return err('Only verified, active donors can fulfil needs');
      const n = db.requirements.find((x) => x.id === a.p_need); if (!n) return err('Need not found'); if (n.status !== 'open') return err('Another donor has already pledged this need');
      if (!(a.p_quantity >= 1)) return err('Enter a quantity');
      const l = { id: uuid(), donor_org_id: o.id, title: n.title, category: a.p_category, quantity: a.p_quantity, unit: a.p_unit, qty_reserved: 0, status: 'active', prepared_at: now(), pickup_by: a.p_pickup_by, safety_notes: a.p_notes, photo_path: a.p_photo, reserved_for: n.ngo_org_id, need_id: n.id, created_at: now() };
      db.food_listings.push(l); n.status = 'pledged'; n.pledged_by = o.id;
      rpcs._msg(rpcs._conv(o.id, n.ngo_org_id), a.p_message || ('We will fulfil your need: ' + a.p_quantity + ' ' + a.p_unit + ' of ' + n.title + '.'));
      notify(n.ngo_org_id, 'Your need is being fulfilled', o.name + ' pledged ' + n.title); return { data: l.id, error: null };
    },
    open_conversation(a) {
      const o = myOrg(), x = org(a.p_other); if (!o || o.verification !== 'approved') return err('Your organisation must be verified first');
      if (!x || x.verification !== 'approved') return err('This organisation is not available'); if (o.kind === x.kind) return err('Messages are between a donor and a receiver');
      const donor = o.kind === 'donor' ? o.id : x.id, ngo = o.kind === 'ngo' ? o.id : x.id;
      return { data: rpcs._conv(donor, ngo).id, error: null };
    },
    my_conversations() {
      const o = myOrg(); if (!o) return { data: [], error: null };
      return { data: db.conversations.filter((c) => [c.donor_org_id, c.ngo_org_id].includes(o.id)).map((c) => {
        const other = org(c.donor_org_id === o.id ? c.ngo_org_id : c.donor_org_id); const ms = db.conversation_messages.filter((m) => m.conversation_id === c.id); const last = ms[ms.length - 1];
        return { id: c.id, other_org_id: other.id, other_name: other.name, other_phone: other.phone, last_body: last ? last.body : null, last_sender: last ? last.sender_id : null, last_at: c.last_message_at };
      }).sort((a, b) => (a.last_at < b.last_at ? 1 : -1)), error: null };
    },
    message_partners() { return { data: [], error: null }; },
    nearby_listings() { return { data: db.food_listings.filter((l) => l.status === 'active' && (!l.reserved_for || l.reserved_for === (myOrg() || {}).id)).map((l) => ({ ...l, donor_name: org(l.donor_org_id).name, distance_km: 2.4 })), error: null }; },
    get_leaderboard() { return { data: [], error: null }; },
    public_impact() { const d = db.food_requests.filter((r) => r.status === 'completed'); const ok = (k) => db.organizations.filter((o) => o.kind === k && o.verification === 'approved' && !o.suspended).length; return { data: [{ donations: d.length, units: d.reduce((x, r) => x + r.quantity, 0), donors: ok('donor'), ngos: ok('ngo') }], error: null }; },
    verify_certificate(a) { const c = db.certificates.find((x) => x.serial === String(a.p_serial || '').trim().toUpperCase()); return { data: c ? [{ org_name: org(c.org_id).name, title: c.title, issued_at: c.issued_at }] : [], error: null }; },
    set_my_role(a) { if (myOrg()) return err('Role can\'t be changed'); prof().role = a.p_role; return { data: null, error: null }; },
  };
  const filt = (rows, fs) => rows.filter((r) => fs.every((f) => f(r)));
  function from(t) {
    const st = { op: 'select', fs: [], ord: null, lim: null, one: null, payload: null, ret: false };
    const b = {
      select() { st.ret = true; return b; }, insert(p) { st.op = 'insert'; st.payload = p; return b; }, update(p) { st.op = 'update'; st.payload = p; return b; }, delete() { st.op = 'delete'; return b; },
      eq(k, v) { st.fs.push((r) => r[k] === v); return b; }, neq(k, v) { st.fs.push((r) => r[k] !== v); return b; }, in(k, v) { st.fs.push((r) => v.includes(r[k])); return b; },
      gt(k, v) { st.fs.push((r) => r[k] > v); return b; }, order(k, o) { st.ord = [k, !(o && o.ascending === false)]; return b; }, limit(n) { st.lim = n; return b; },
      single() { st.one = 'single'; return b; }, maybeSingle() { st.one = 'maybe'; return b; },
      then(res, rej) { return Promise.resolve().then(run).then(res, rej); },
    };
    function run() {
      let rows = typeof t === 'function' ? t() : db[t]; let out; // a function = rows from a set-returning rpc
      if (st.op === 'insert') {
        const arr = (Array.isArray(st.payload) ? st.payload : [st.payload]).map((p) => ({ id: uuid(), created_at: now(), ...p }));
        if (t === 'organizations') arr.forEach((o) => { Object.assign(o, { verification: 'pending', suspended: false }); db.profiles.filter((p) => p.role === 'admin').forEach((a) => db.notifications.push({ id: uuid(), user_id: a.id, title: 'New registration', body: o.name, read: false, created_at: now() })); });
        if (t === 'food_listings') arr.forEach((l) => Object.assign(l, { qty_reserved: 0, status: 'active' }));
        if (t === 'verification_documents') arr.forEach((d) => Object.assign(d, { status: 'pending' }));
        if (t === 'messages') arr.forEach((m) => { m.sender_id = uid(); m.thread = m.thread || 'donor_ngo'; });
        if (t === 'conversation_messages') arr.forEach((m) => { m.sender_id = uid(); const c = db.conversations.find((x) => x.id === m.conversation_id); if (c) c.last_message_at = now(); });
        if (t === 'requirements') arr.forEach((n) => (n.status = 'open'));
        if (t === 'reports') arr.forEach((r) => (r.status = 'open'));
        if (t === 'contact_messages') arr.forEach((c) => (c.status = 'new'));
        db[t].push(...arr); out = arr;
      } else if (st.op === 'update') {
        out = filt(rows, st.fs);
        out.forEach((r) => {
          if (t === 'organizations' && 'no_certificate' in st.payload) { // mirrors trg_no_certificate
            if (st.payload.no_certificate && !['NGO', 'Community group', 'Community kitchen'].includes(r.org_type)) throw new Error('Only NGOs, community groups and community kitchens can request review without a certificate');
            st.payload.no_certificate_requested_at = st.payload.no_certificate ? now() : null;
          }
          Object.assign(r, st.payload);
        });
      }
      else if (st.op === 'delete') { const del = filt(rows, st.fs); db[t] = rows.filter((r) => !del.includes(r)); out = del; }
      else { out = filt(rows, st.fs).slice(); if (st.ord) out.sort((a, b) => (a[st.ord[0]] > b[st.ord[0]] ? 1 : -1) * (st.ord[1] ? 1 : -1)); if (st.lim) out = out.slice(0, st.lim); }
      save();
      out = JSON.parse(JSON.stringify(out));
      if (st.one) { if (out.length > 1 && st.one === 'single') return err('multiple rows'); if (!out.length) return st.one === 'single' ? err('no rows') : { data: null, error: null }; return { data: out[0], error: null }; }
      return { data: out, error: null };
    }
    return b;
  }
  const listeners = [];
  const auth = {
    async getSession() { const u = me(); return { data: { session: u ? { user: { id: u.id, email: u.email }, access_token: 'mock-token-' + u.id } : null }, error: null }; },
    onAuthStateChange(cb) {
      listeners.push(cb);
      // like supabase-js v2: every new subscriber gets INITIAL_SESSION (the stored session, or null) right away
      setTimeout(() => { const u = me(); cb('INITIAL_SESSION', u ? { user: { id: u.id, email: u.email }, access_token: 'mock-token-' + u.id } : null); }, 0);
      return { data: { subscription: { unsubscribe() {} } } };
    },
    async signInWithPassword({ email, password }) { const u = db.users.find((x) => x.email === email && x.password === password); if (!u) return { data: null, error: { message: 'Invalid login credentials' } }; localStorage.setItem(SK, u.id); return { data: { user: u }, error: null }; },
    async signUp({ email, password, options }) {
      if (db.users.find((x) => x.email === email)) return { data: { user: { identities: [] }, session: null }, error: null };
      const u = { id: uuid(), email, password }; db.users.push(u); db.profiles.push({ id: u.id, role: (options.data.role || 'donor'), full_name: options.data.full_name }); save();
      if (window.__AUTOCONFIRM) { localStorage.setItem(SK, u.id); return { data: { user: u, session: { user: u } }, error: null }; }
      return { data: { user: { ...u, identities: [{}] }, session: null }, error: null };
    },
    async signOut() { localStorage.removeItem(SK); return { error: null }; },
    async updateUser({ password }) { me().password = password; save(); return { data: {}, error: null }; },
    async resetPasswordForEmail() { return { data: {}, error: null }; },
    async signInWithOAuth({ provider }) { window.__oauth = provider; if (provider === 'apple') return { data: null, error: { message: 'Unsupported provider: provider is not enabled' } }; return { data: {}, error: null }; },
  };
  const chan = () => { const c = { on() { return c; }, subscribe() { return c; } }; return c; };
  window.supabase = {
    createClient() {
      return {
        auth, from,
        rpc: (n, a) => {
          // set-returning functions return a filterable query, like supabase-js (rpc(...).eq().order().maybeSingle())
          if (n === 'organization_details') return from(() => (a && a.p_ids ? db.organizations.filter((o) => a.p_ids.includes(o.id)) : db.organizations));
          const f = rpcs[n]; if (!f) return Promise.resolve(err('unknown rpc ' + n)); const r = f(a || {}); save(); return Promise.resolve(r);
        },
        channel: chan, removeChannel() {},
        storage: { from: (bk) => ({ upload: async (p) => ({ data: { path: p }, error: null }), getPublicUrl: (p) => ({ data: { publicUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' } }), createSignedUrl: async (p) => ({ data: { signedUrl: 'data:text/plain,doc' }, error: null }) }) },
      };
    },
  };
  window.__mock = { get db() { return db; }, reset() { localStorage.removeItem(K); localStorage.removeItem(SK); }, setAdmin(email) { const u = db.users.find((x) => x.email === email); db.profiles.find((p) => p.id === u.id).role = 'admin'; save(); } };
})();
