// Compatibility checks. Each rule returns [level, reason]: 'ok', 'check' (may need an adapter or a look at the manual) or 'no'.
// Missing facts always give 'check', never 'ok'.

const volts = b => b.chem === 'NiMH' ? 7.2 : +(b.cells * (b.chem === 'LiHV' ? 3.8 : 3.7)).toFixed(1);
const plugFamily = p => ({ IC2: 'EC2', IC3: 'EC3', IC5: 'EC5' }[p] || p);

const PAIRS = {
  'motor|esc': (m, e, b) => {
    const r = [];
    if ((m.includes || []).includes('esc')) return [['no', 'This motor already has a speed controller built in, so leave the other one out.']];
    if (!m.kind || !e.kind) r.push(['check', 'Check that both are brushed or both are brushless.']);
    else if (m.kind !== e.kind) r.push(['no', `A ${m.kind} motor will not run on a ${e.kind} controller.`]);
    else r.push(['ok', `Both are ${m.kind}.`]);
    if (m.kind === 'brushless' && e.kind === 'brushless' && m.sensored) r.push(e.sensor ? ['ok', 'The controller can use the motor’s sensor.'] : ['check', 'The controller has no sensor port, so you lose the smooth start. Check that it supports sensored motors.']);
    const cells = b && b.battery && b.battery.cells;
    if (cells && e.kvMax && m.kv) { const k = Object.keys(e.kvMax).map(Number).filter(n => n >= cells).sort((x, y) => x - y)[0]; if (k) r.push(m.kv > e.kvMax[k] ? ['no', `${m.kv.toLocaleString()} KV is over the controller’s limit of about ${e.kvMax[k].toLocaleString()} KV on ${k}S.`] : ['ok', `${m.kv.toLocaleString()} KV is within the limit on ${cells}S.`]); }
    if (cells && e.turnsMin && m.turns) { const t = e.turnsMin[cells]; if (t) r.push(m.turns < t ? ['no', `The controller needs a motor of ${t} turns or more on ${cells}S.`] : ['ok', `${m.turns} turns is safe on ${cells}S.`]); }
    return r;
  },
  'motor|battery': (m, b) => {
    if (!m.cellsMax || !b.cells) return [['check', 'Check the motor’s cell limit.']];
    if (b.cells > m.cellsMax) return [['no', `The motor is meant for up to ${m.cellsMax}S and this pack is ${b.cells}S.`]];
    const rpm = m.kv ? m.kv * volts(b) : 0;
    return rpm > 50000 ? [['check', `That is about ${Math.round(rpm / 1000)},000 rpm. Check the motor’s speed limit.`]] : [['ok', `${b.cells === 2 && b.chem === 'NiMH' ? '7.2 V' : b.cells + 'S'} is within the motor’s range.`]];
  },
  'esc|battery': (e, b) => {
    const r = [];
    if (!e.cellsMax || !b.cells) r.push(['check', 'Check the controller’s cell limit.']);
    else if (b.cells > e.cellsMax) r.push(['no', `${b.cells}S is too much voltage. This controller stops at ${e.cellsMax}S.`]);
    else if (b.cells < (e.cellsMin || 1)) r.push(['no', `This controller needs at least ${e.cellsMin}S.`]);
    else r.push(['ok', `The controller accepts ${b.chem === 'NiMH' ? '7.2 V NiMH' : b.cells + 'S'}.`]);
    if (!e.plug || !b.plug) r.push(['check', `Battery plug: ${b.plug || 'unknown'}. Check that it matches the controller, or solder a matching one.`]);
    else r.push(plugFamily(e.plug) === plugFamily(b.plug) ? ['ok', `Both use ${b.plug}.`] : ['check', `${b.plug} on the battery and ${e.plug} on the controller. Solder a matching plug.`]);
    if (b.mah && b.c && e.amps) { const a = Math.round(b.mah / 1000 * b.c); r.push(a < e.amps ? ['check', `The pack claims ${a} A, less than the controller’s ${e.amps} A. Fine for gentle driving, but watch the heat.`] : ['ok', `The pack’s claimed ${a} A covers the controller’s ${e.amps} A.`]); }
    return r;
  },
  'motor|pinion': (m, p) => !m.shaft || !p.bore ? [['check', 'Measure the motor shaft and the pinion bore.']] : m.shaft === p.bore ? [['ok', `Both are ${m.shaft} mm.`]] : [['no', `The motor shaft is ${m.shaft} mm and the pinion bore is ${p.bore} mm.`]],
  'platform|pinion': (k, p) => !k.pitch || !p.pitch ? [['check', 'Match the pinion’s pitch to your spur gear.']] : k.pitch === p.pitch ? [['ok', `Both are ${p.pitch}. Confirm it in the manual.`]] : [['no', `The spur gear is ${k.pitch} and this pinion is ${p.pitch}. Mixed teeth strip.`]],
  'platform|motor': (k, m) => k.route === 'rtr' ? [['check', 'This car already has a motor. Check the mount before swapping.']] : !k.cans || !m.can ? [['check', 'Check that the motor fits your mount.']] : k.cans.includes(m.can) ? [['ok', 'The motor size suits the mount.']] : [['no', 'The motor is the wrong size for this mount.']],
  'platform|esc': k => k.route === 'rtr' ? [['check', 'This car already has a controller. Swap it only with a matching motor.']] : [['check', 'Measure the space in the tray.']],
  'platform|battery': (k, b) => {
    const r = [];
    if (k.cellsMax && b.cells) r.push(b.cells > k.cellsMax ? ['no', `The car is rated to ${k.cellsMax}S.`] : ['ok', `The car is rated to ${k.cellsMax}S.`]);
    else if (k.route === 'rtr') r.push(['check', 'Check the car’s cell limit in its manual.']);
    if (k.plug && b.plug) r.push(k.plug === b.plug ? ['ok', `Both use ${b.plug}.`] : ['check', `Different plugs: ${k.plug} on the car, ${b.plug} on the pack. You need an adapter or a new plug.`]);
    if (k.shape && b.shape) r.push(k.shape.includes(b.shape) ? ['ok', 'The pack shape suits the tray.'] : ['check', 'This pack’s shape is not the usual one for the tray. Measure it.']);
    else r.push(['check', 'Measure the battery tray against the pack.']);
    return r;
  },
  'platform|tires': (k, t) => !k.hex || !t.hex ? [['check', 'Match the wheel hex to your hubs.']] : k.hex === t.hex ? [['ok', `Both use a ${t.hex} mm hex.`]] : [['no', `The car uses a ${k.hex} mm hex and these wheels are ${t.hex} mm.`]],
  'platform|body': () => [['check', 'Match the body to the wheelbase and width.']],
  'platform|servo': () => [['check', 'Check the horn’s spline and the space around the servo.']],
  'platform|shocks': k => [['check', k.route === 'own' || k.route === 'print' ? 'Match the shock length to your towers and arms.' : 'Compare the length with the original shocks.']],
  'esc|servo': (e, s) => {
    if (!e.bec || !s.v) return [['check', 'Check that the controller’s servo voltage suits the servo.']];
    const good = e.bec.filter(v => v >= s.v[0] && v <= s.v[1]);
    if (!good.length) return [['no', `The controller supplies ${e.bec.join(' or ')} V and the servo needs ${s.v[0]} to ${s.v[1]} V.`]];
    const r = [['ok', `Set the controller’s servo supply to ${good.at(-1)} V${e.bec.at(-1) > good.at(-1) ? ', no higher' : ''}.`]];
    if (s.hungry && !(e.becA >= 5)) r.push(['check', 'This servo draws a lot of current. A separate BEC may be needed.']);
    return r;
  },
  'motor|servo': (m, s) => (m.includes || []).includes('esc') ? [['check', `Check that the unit’s built-in servo supply is between ${s.v ? s.v.join(' and ') : 'the servo’s limits in'} V.`]] : [],
  'charger|battery': (c, b) => {
    const r = [];
    if (!c.cellsMax || !b.cells) return [['check', 'Check the charger’s cell range.']];
    if (b.cells > c.cellsMax || b.cells < c.cellsMin) r.push(['no', `The charger covers ${c.cellsMin}S to ${c.cellsMax}S and this pack is ${b.cells}S.`]);
    else if (c.chems && b.chem && !c.chems.includes(b.chem)) r.push(b.chem === 'LiHV' ? ['check', 'It has no LiHV mode. LiPo mode is safe but does not fill the pack.'] : ['no', `The charger does not charge ${b.chem} packs.`]);
    else r.push(['ok', `The charger covers ${b.chem === 'NiMH' ? 'NiMH' : b.cells + 'S ' + (b.chem || '')}.`]);
    if (b.mah && c.maxA) { const a = Math.min(c.maxA, c.watts ? c.watts / (b.cells * 4.2) : 99, b.mah / 1000), h = b.mah / 1000 / a; r.push(['ok', `A full charge takes about ${h < 1.15 ? '1 hour' : h.toFixed(1) + ' hours'}, at up to ${a.toFixed(1)} A.`]); }
    r.push(['check', `You need a charge lead that fits the battery${b.plug ? ' (' + b.plug + ')' : ''}.`]);
    return r;
  },
  'radio|gyro': r => [r.channels >= 3 ? ['ok', 'A spare channel can adjust the gyro.'] : ['check', 'A 2-channel radio works only if the gyro’s gain is set on the gyro itself.']],
  'radio|servo': () => [['ok', 'Standard servo plugs fit. Line up signal, positive and negative.']],
  'radio|esc': () => [['ok', 'The controller plugs into channel 2 and powers the receiver.']],
  'servo|gyro': () => [['check', 'Check that the servo accepts the gyro’s signal rate.']],
};

// Does an item suit a car type and size?
function suits(it, type, size) {
  const r = [];
  if (size && it.sizes && !it.sizes.includes(size)) r.push(['no', `Made for ${it.sizes.map(s => SIZES[s][1]).join(' and ')}, not ${SIZES[size][1]}.`]);
  if (type && it.type && it.type !== type) r.push(['no', `This is a ${CARS[it.type].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}.`]);
  if (type && it.types && !it.types.includes(type)) r.push([['tires', 'gyro'].includes(it.cat) ? 'no' : 'check', `Not the usual choice for a ${CARS[type].name.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())}.`]);
  return r;
}
function pair(a, b, ctx) {
  if (PAIRS[a.cat + '|' + b.cat]) return PAIRS[a.cat + '|' + b.cat](a, b, ctx);
  if (PAIRS[b.cat + '|' + a.cat]) return PAIRS[b.cat + '|' + a.cat](b, a, ctx);
  return null;
}
const worst = rs => rs.some(r => r[0] === 'no') ? 'no' : rs.some(r => r[0] === 'check') ? 'check' : 'ok';
