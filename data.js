// All guide content that is rendered as lists. Edit the text here, no build step needed.
// Step and part ids are saved in people's browsers: keep an id when you reword an item.

const STAGES = [
  { id: 'plan', name: 'Design', steps: [
    ['p1', 'Pick your route and your surface', 'Decide where you will drive first: loose dirt, short grass, a car park or a prepared track. Then compare car types and starter builds on the Explore page.', 'You can say in one sentence what the car is for.'],
    ['p2', 'Lock the big dimensions', 'Write down wheelbase, width, ride height and tire diameter. Everything else has to fit inside those four numbers.', 'The numbers are saved on your setup sheet or in the notebook.'],
    ['p3', 'Choose the donor parts before drawing', 'Pick the gearbox, arms, hubs and shocks first, then draw the chassis to fit them. Designing the plate first is the usual reason a scratch build stalls.', 'You have a hole pattern or drawing for each donor part.'],
    ['p4', 'Lay out the heavy parts', 'Cut cardboard blocks the size of the battery, motor, speed controller and servo. Slide them around on a paper chassis until left and right balance and no wire has to cross a gear.', 'The paper chassis balances on a ruler laid along its centerline.'],
    ['p5', 'Draw the chassis plate', 'Draw it full size in CAD or on graph paper. Add the motor slot, battery strap slots, servo mount and screw holes. Print it at 100% and check it against the real parts.', 'Every donor part sits over its holes on the paper print.'],
    ['p6', 'Order the parts', 'Work through the empty slots on your In my car page. Order bearings, screws and connectors with the big items, because a missing small part stops the whole build.', 'Every slot is marked ordered, have or fitted.'],
  ]},
  { id: 'chassis', name: 'Chassis', steps: [
    ['c1', 'Cut the plate', 'Tape the paper template to the sheet, center-punch every hole, drill, then cut the outline. Carbon fiber and G10 dust is harmful: cut it wet, wear a respirator and gloves, and clean up with a damp cloth.', 'Edges are sanded smooth and the plate lies flat on glass.'],
    ['c2', 'Countersink the underside', 'Countersink every hole on the bottom so the screw heads sit flush and do not catch on rocks.', 'A fingernail slides across each screw head without catching.'],
    ['c3', 'Fit standoffs and the top deck', 'Join the lower plate and top deck with standoffs. Start all the screws loosely, then tighten them in a cross pattern.', 'The chassis does not rock on a flat surface.'],
    ['c4', 'Mount the bumper and battery strap', 'Fit the front bumper and the battery strap or tray. The pack must not be able to move in a crash.', 'Shake the chassis upside down with the pack strapped in. Nothing shifts.'],
  ]},
  { id: 'drive', name: 'Drivetrain', steps: [
    ['d1', 'Build the differential', 'Grease or fill the diff as its maker describes, then close it with the seals seated. Turn one output by hand: the other should turn the opposite way.', 'It turns smoothly with no gritty or tight spot.'],
    ['d2', 'Assemble the gearbox', 'Press in the bearings squarely, pushing on the outer ring only. Add a thin coat of grease on the gears and close the case.', 'The gearbox spins freely by hand, with no notches.'],
    ['d3', 'Bolt the gearbox to the chassis', 'Use medium threadlocker (blue) on every metal-to-metal screw. Keep it off plastic, which it can crack.', 'No screw turns when you try it again with light force.'],
    ['d4', 'Fit the driveshafts', 'Slide in the driveshafts and move each arm through its full travel. The shaft must never bottom out or pop out.', 'Both wheels turn freely at full bump and full droop.'],
    ['d5', 'Mount the motor and pinion', 'Check that the motor screws are short enough: a long screw can reach the windings and ruin the motor. Lock the pinion set screw onto the flat of the shaft.', 'The pinion lines up with the full width of the spur gear.'],
    ['d6', 'Set the gear mesh', 'Feed a strip of notebook paper between pinion and spur, push the gears together, tighten the motor and roll the paper out. Check at several points around the spur.', 'There is a tiny tick of play at every point, and never zero.'],
  ]},
  { id: 'susp', name: 'Suspension', steps: [
    ['s1', 'Fit the arms and hubs', 'Slide in the hinge pins and lift each arm. It should fall under its own weight. If it sticks, sand or ream the hole a little at a time.', 'All four arms drop freely.'],
    ['s2', 'Build and bleed the shocks', 'Fill with oil, move the piston slowly until the bubbles stop, wait five minutes, then close the cap. Build the shocks in pairs.', 'Left and right shocks feel the same and make no squelching sound.'],
    ['s3', 'Mount the shocks', 'Start with the shocks in the middle holes on the tower and arm, so you can adjust in either direction later.', 'Pushed down and released, the car rises back without bouncing.'],
    ['s4', 'Build the steering', 'Fit the steering arms and links. Leave the servo horn off until the servo has been centered electrically in the wiring stage.', 'The steering moves from lock to lock by hand with no tight spot.'],
    ['s5', 'Set link lengths', 'Make left and right links the same length with a caliper. Start with a little negative camber and slight rear toe-in, as shown on the Tune page.', 'Measured left and right lengths match within 0.5 mm.'],
    ['s6', 'Fit the wheels', 'Fit the hexes, wheels and lock nuts. Glue the tires if they came unglued. Tighten the nut, then check for a trace of side play.', 'Each wheel spins freely and does not wobble.'],
  ]},
  { id: 'elec', name: 'Electronics', steps: [
    ['e1', 'Practice, then solder the battery plug', 'Tin the wire and the plug separately, then join them. Slide heat-shrink on first. Do one lead at a time so bare ends never touch.', 'The joint is shiny, does not move when tugged, and is fully insulated.'],
    ['e2', 'Mount the electronics', 'Use foam tape for the receiver and speed controller. Keep the receiver away from the motor and power wires, and leave air space around the controller’s heatsink.', 'Nothing touches a gear, shaft or tire at full travel.'],
    ['e3', 'Connect the low-current wires', 'Steering servo to channel 1, speed controller lead to channel 2. Match the signal, positive and negative marks on the receiver.', 'Each plug matches the markings printed on the receiver.'],
    ['e4', 'Test for shorts before the battery', 'With the battery unplugged, set a multimeter to continuity and touch the two contacts on the car’s battery plug. A brief beep can be the capacitors charging. A steady beep is a short.', 'There is no steady beep between positive and negative.'],
    ['e5', 'Bind the radio', 'Put the car on a stand with the wheels off the ground and the pinion disengaged. Turn the transmitter on first, then the car, and follow the radio’s binding steps.', 'The servo follows the wheel. Switching the transmitter off does not make the car run away.'],
    ['e6', 'Calibrate the throttle', 'Teach the speed controller your neutral, full throttle and full brake points, using its manual. Set the battery type to LiPo and the cutoff to 3.2 V per cell or higher.', 'Neutral is dead still, and forward is forward.'],
    ['e7', 'Center the servo and set end points', 'With the radio on and trim at zero, fit the servo horn as close to square as possible. Then reduce the steering end points until the servo stops just before the mechanical limit.', 'The servo does not buzz at full lock either way.'],
    ['e8', 'Tidy the wiring', 'Tie wires down along the centerline. Leave enough slack for the battery plug, but not so much that it can reach the ground or the spur gear.', 'Turn the car over: no loop hangs down.'],
  ]},
  { id: 'run', name: 'First drive', steps: [
    ['r1', 'Re-engage the pinion and run on the stand', 'Set the mesh again. Run the car on the stand at a quarter throttle and listen. A good mesh hums; a howl is too tight and a clatter is too loose.', 'All drive wheels turn the right way, with no grinding.'],
    ['r2', 'Set failsafe', 'Set the receiver so the throttle goes to neutral or brake when it loses signal. Test it on the stand by switching the transmitter off.', 'The wheels stop when the transmitter goes off.'],
    ['r3', 'Range test', 'Have someone hold the car while you walk away to the farthest distance you will drive, working the steering.', 'Steering stays smooth at full distance.'],
    ['r4', 'Drive one gentle battery', 'Drive at half throttle for five minutes in an open space with no people or traffic. Set the steering trim so the car tracks straight.', 'The car runs straight with your hands off the wheel.'],
    ['r5', 'Check temperatures', 'Measure the motor, speed controller and battery straight after the run. Keep the motor below 170°F. If it is close, fit a pinion two or three teeth smaller.', 'The motor is below 160°F after a normal run.'],
    ['r6', 'Retighten everything', 'Go over every screw after the first pack. New builds always loosen. Write your baseline setup in the notebook.', 'Your first setup is saved, so you can always go back to it.'],
  ]},
];


const CAR_PARTS = {
  motor: ['Motor', 'Turns battery power into rotation. KV is how many rpm it makes for each volt with no load. Higher KV is faster but runs hotter.', 'calc', 'Work out your gearing'],
  battery: ['Battery', 'The heaviest single part, so its position changes how the car handles. Its cell count sets the voltage every other part must handle.', 'drive', 'Read the battery rules'],
  esc: ['Speed controller', 'Takes the throttle signal from the receiver and feeds the motor. It also powers the receiver and servo.', 'wire', 'See the wiring'],
  servo: ['Steering servo', 'Moves the front wheels. It should stop just before the steering reaches its limit, or it will overheat.', 'wire', 'See the wiring'],
  shock: ['Shocks', 'The spring holds the car up and the oil controls how fast it moves. Change one of them at a time.', 'tune', 'Tune the suspension'],
  tire: ['Tires', 'The biggest handling change you can make. Match the tread to the surface before touching anything else.', 'tune', 'Fix a handling problem'],
  gearbox: ['Gearbox', 'Reduces motor speed to wheel speed. Swapping the pinion is the quick way to trade top speed for punch.', 'calc', 'Compare pinions'],
  chassis: ['Chassis plate', 'Everything bolts to it. It should be stiff, flat, and as low as the ground allows.', 'design', 'Plan your chassis'],
  wing: ['Wing', 'Adds rear stability at speed and in the air. Take it off to feel what it does.', 'tune', 'Fix a handling problem'],
};

const WIRES = {
  power: ['Battery to speed controller', 'Red to red, black to black, through one plug. Reversing it can destroy the controller at once. Use thick wire, 12 to 14 AWG, and keep it short.'],
  phase: ['Speed controller to motor', 'Three wires marked A, B and C. On a sensorless system, swap any two if the motor runs backward. On a sensored system, always join A to A, B to B and C to C, and reverse the direction in the controller settings instead.'],
  sensor: ['Sensor cable', 'Only on sensored motors. It tells the controller where the rotor is, so the car pulls away smoothly. Plug it in fully and keep it off the gears.'],
  signal: ['Speed controller to receiver', 'A three-wire lead into channel 2, the throttle. It carries the signal and also sends about 6 V back to power the receiver and servo, so you need no separate receiver battery.'],
  steer: ['Receiver to servo', 'A three-wire lead into channel 1, the steering. Brown or black is negative, red is positive, and orange, yellow or white is signal.'],
};

const SYMPTOMS = [
  ['push', 'Won’t turn in', 'The front slides wide (understeer)', [
    ['Fit front tires with more grip', 'Or clean and swap worn ones. Always first.'],
    ['Soften the front springs', 'One step. The front rolls more and grips more.'],
    ['Add front toe-out', 'Up to about 2° for quicker turn-in.'],
    ['Move the battery forward', 'A few millimeters puts more weight on the front.'],
    ['Stiffen the rear springs', 'One step takes some grip from the rear.']]],
  ['loose', 'Spins out', 'The rear slides around (oversteer)', [
    ['Fit rear tires with more grip', 'Always first.'],
    ['Add rear toe-in', 'Try 0.5° more. Stay within about 1° to 4°, and never use toe-out.'],
    ['Soften the rear springs', 'One step gives the rear more grip.'],
    ['Move the battery rearward', 'A few millimeters.'],
    ['Reduce throttle punch', 'In the speed controller or radio settings.']]],
  ['roll', 'Flips over in turns', 'Too much grip or a high center (traction roll)', [
    ['Lower the ride height', '2 mm at a time, front and rear.'],
    ['Stiffen the front springs', 'One step takes the edge off the front grip.'],
    ['Glue the outer sidewall of the front tires', 'A thin ring of tire glue makes them slide instead of grab.'],
    ['Widen the track', 'With wider hexes, if your car allows it.']]],
  ['bounce', 'Bounces on bumps', 'The car skips and pogoes', [
    ['Check the shocks for air or leaks', 'Rebuild them as pairs. Oil needs changing every 10 to 15 runs.'],
    ['Change the shock oil', 'Go 5 wt thicker if it keeps bouncing after a bump, or thinner if it skips over the top.'],
    ['Soften the springs', 'One step, all four corners.'],
    ['Add droop', '2 to 4 mm lets the wheels follow the ground.']]],
  ['bottom', 'Slaps the ground', 'The chassis hits on landings (bottoming)', [
    ['Raise the ride height', '2 to 4 mm on rough ground.'],
    ['Use thicker shock oil', '5 wt at a time.'],
    ['Fit stiffer springs', 'One step at the end that hits.']]],
  ['wander', 'Won’t run straight', 'It drifts or darts on straights', [
    ['Set the steering trim', 'Then check that the servo horn is square at zero trim.'],
    ['Match left and right links', 'Measure camber and toe links with a caliper.'],
    ['Look for slop', 'Worn ball ends, loose hinge pins or a loose servo saver.'],
    ['Reduce front toe-out', 'Go toward 0°, or up to 1° of toe-in, for a calmer car.']]],
  ['hot', 'Motor gets hot', 'Above 160°F after a run', [
    ['Check for binding', 'Take the pinion off and spin the drivetrain by hand.'],
    ['Fit a smaller pinion', 'Two or three teeth fewer.'],
    ['Check the gear mesh', 'Too tight makes heat and noise.'],
    ['Reduce motor timing', 'If your controller or motor allows it.'],
    ['Improve airflow', 'Open the body or add a small fan.']]],
  ['stutter', 'Stutters or cuts out', 'Jerky start or loss of power', [
    ['Check the battery voltage', 'Low-voltage cutoff feels like a stutter. Stop and charge.'],
    ['Check the motor wires', 'One bad joint or loose plug makes the motor shake instead of turn.'],
    ['Reseat the sensor cable', 'On sensored motors.'],
    ['Recalibrate the throttle', 'Neutral may have moved.'],
    ['Let it cool', 'The controller cuts power when it overheats. Find out why before the next run.']]],
];

const SETUP = [['ride', 'Ride height, mm'], ['camber', 'Camber, degrees'], ['toe', 'Toe, degrees'], ['oil', 'Shock oil, wt'], ['spring', 'Spring'], ['tires', 'Tires']];

const PRERUN = [
  'Battery is undamaged, not puffy, and strapped down',
  'Transmitter battery is good',
  'Wheel nuts are tight',
  'Steering moves fully with no buzzing',
  'Gears turn freely, with no stones in them',
  'Wires are clear of gears and tires',
  'Transmitter on first, then the car',
  'Failsafe works: transmitter off, wheels stop',
  'People, pets and traffic are clear',
];
const POSTRUN = [
  'Car off first, then the transmitter',
  'Motor temperature measured and noted',
  'Battery unplugged and taken out of the car',
  'Battery left to cool, then set to storage charge',
  'Dirt brushed off, arms and bearings checked',
  'Run written in the notebook',
];

const GLOSSARY = [
  ['Ackermann', 'Steering geometry that turns the inside front wheel more than the outside one, so neither scrubs.'],
  ['BEC', 'The part of the speed controller that supplies about 6 V to the receiver and servo.'],
  ['Brushless', 'A motor with no brushes to wear out. It needs a brushless speed controller.'],
  ['C rating', 'How fast a battery can be discharged. Capacity in Ah times C gives amps.'],
  ['Camber', 'How far the wheel leans in or out seen from the front. Negative means the top leans in.'],
  ['Caster', 'How far the steering pivot leans back. More caster is steadier in a straight line.'],
  ['Cogging', 'Jerky starting on a sensorless motor at very low speed.'],
  ['Differential', 'Gears that let left and right wheels turn at different speeds in a corner.'],
  ['Droop', 'How far the wheels drop below ride height when the car is lifted.'],
  ['End point', 'A radio setting that limits how far a servo or throttle moves.'],
  ['ESC', 'Electronic speed controller.'],
  ['Failsafe', 'What the car does when it loses the radio signal. Set it to stop.'],
  ['Final drive ratio', 'Motor turns for one wheel turn. Lower is faster, higher is punchier and cooler.'],
  ['KV', 'Motor rpm for each volt, with no load.'],
  ['LiPo', 'Lithium polymer battery. Light and powerful, and dangerous if abused.'],
  ['Pinion', 'The small gear on the motor.'],
  ['Pitch', 'Gear tooth size, such as 48P or 32P. Pinion and spur must match.'],
  ['Rollout', 'How far the car travels for one turn of the motor.'],
  ['S', 'Battery cells in series. 2S is 7.4 V nominal.'],
  ['Sensored', 'A brushless motor with a sensor cable for smooth low-speed control.'],
  ['Spur', 'The large gear driven by the pinion.'],
  ['Toe', 'Whether the wheels point in or out seen from above.'],
  ['Turnbuckle', 'A link with left and right threads, adjusted without taking it off.'],
  ['Wheelbase', 'Distance between the front and rear axles.'],
];

// Steps a route does not need, and the parts each step uses.
const SKIP = {
  kit: ['p3', 'p5', 'c1', 'c2'], own: [], print: ['c1', 'c2'],
  rtr: ['p2', 'p3', 'p4', 'p5', 'c1', 'c2', 'c3', 'c4', 'd1', 'd2', 'd3', 'd4', 'd5', 's1', 's2', 's3', 's4', 's5', 'e1', 'e2', 'e3', 'e4', 'e6', 'e8'],
};
const USES = {
  p3: ['gearbox', 'arms', 'shocks'], p4: ['battery', 'motor', 'esc', 'servo'], c1: ['plate'], c3: ['platform'], c4: ['battery'], d1: ['gearbox', 'platform'], d2: ['gearbox', 'bearings'], d4: ['shafts'], d5: ['motor', 'pinion'], d6: ['pinion'],
  s1: ['arms'], s2: ['shocks'], s3: ['shocks'], s4: ['servo'], s6: ['tires'], e1: ['esc', 'battery'], e2: ['esc', 'radio'], e3: ['esc', 'servo', 'radio'], e4: ['esc'], e5: ['radio', 'gyro'], e6: ['esc', 'radio'], e7: ['servo', 'radio'],
  r1: ['motor', 'pinion'], r2: ['radio'], r4: ['battery', 'charger', 'body'], r5: ['motor'],
};

// The design walkthrough. Each question: title, help, then [answer, label, note].
const ASK = {
  surface: ['Where will you drive most?', 'The ground decides more than anything else. Choose the place you can get to most often, not the most exciting one.', [['pavement', 'Smooth pavement', 'Car parks, tennis courts, quiet paved areas'], ['dirt', 'Dirt or gravel', 'Tracks, paths, building-site ground'], ['grass', 'Grass', 'Gardens and fields'], ['rocks', 'Rocks and trails', 'Boulders, roots, steps and slopes'], ['indoor', 'Indoors', 'Garage, hall or living room']]],
  goal: ['What should it do best?', 'No car does everything. Pick the thing that would make you smile.', [['race', 'Corner fast', 'Precise driving and lap times'], ['bash', 'Jump and take abuse', 'Rough driving with few repairs'], ['climb', 'Climb slowly', 'Pick a line over obstacles'], ['slide', 'Drift', 'Long, controlled slides'], ['cruise', 'Just drive around', 'Relaxed fun on most days']]],
  room: ['How much space do you have?', 'A fast car needs far more room than people expect. At 30 mph a car covers about 44 feet every second.', [['small', 'Small', 'A room, garage or small yard'], ['medium', 'Medium', 'A large yard or half a car park'], ['large', 'Large', 'A field, track or empty lot']]],
  make: ['How much do you want to make yourself?', 'This sets the design work ahead of you. You can start with a kit and design your own chassis for the next car.', [['kit', 'Build a kit', 'Every part fits, and you choose the electronics'], ['own', 'Design my own chassis', 'You draw the plate and use donor running gear'], ['print', 'Print it', 'You own or can use a 3D printer'], ['rtr', 'Start from a finished car', 'Drive now, then change it piece by piece']]],
  money: ['What can you spend in total?', 'Include the battery and charger. Tools are extra if you have none, often $60 to $150.', [['350', 'Up to $350', 'Finished small cars or a simple kit'], ['600', 'Up to $600', 'Most 1/10 builds'], ['1000', 'Up to $1,000', 'Good 1/10 kits and crawlers'], ['0', 'More, or not sure', 'Opens up 1/8 racing kits']]],
};
const GOALS = { race: ['buggy2', 'buggy4', 'touring', 'truggy'], bash: ['monster', 'sct', 'buggy4', 'truggy'], climb: ['crawler'], slide: ['drift'], cruise: ['sct', 'touring', 'buggy2', 'monster', 'crawler'] };
const VOLTS = { 2: ['2S, 7.4 V', 'Calm, cool-running and cheap. The right start for most 1/10 cars.'], 3: ['3S, 11.1 V', 'Half as much voltage again, so more speed and more heat. Every part must be rated for it.'], 4: ['4S, 14.8 V', 'The usual choice for 1/8 cars.'], 6: ['6S, 22.2 V', 'Extreme speed in 1/8 cars. Costly, and not for a first car.'] };
// How to decide each part: [question, what to look at]
const DECIDE = {
  platform: ['Choose the base of the car', 'This fixes the size, the gear pitch, the wheel hex and the space for everything else. Look for spare arms and gears on sale before you commit.'],
  motor: ['Choose the motor', 'Brushed is cheap and simple. Brushless is faster and lasts longer. Sensored brushless starts smoothly, which matters most for drifting and precise driving. A lower KV pulls harder and runs cooler, and a higher KV is faster.'],
  esc: ['Choose the speed controller', 'It must match the motor’s kind and your voltage. Extra amps are good: a controller working well below its limit stays cool. Sets that include the motor often cost less.'],
  battery: ['Choose the battery', 'More mAh gives longer runs and more weight. The C rating shows how hard it can be pushed. Check the tray size and the plug before buying.'],
  charger: ['Choose the charger', 'Buy for the biggest pack you expect to own. A storage mode is worth having, because LiPo packs should not be left full.'],
  radio: ['Choose the radio', 'Two channels drive a car. A third helps with a gyro or lights, and crawlers can use more. Adjustable end points protect the servo.'],
  servo: ['Choose the steering servo', 'Big tires and rocks need strength. Fast pavement cars need speed. Metal gears survive crashes.'],
  gyro: ['Choose the gyro', 'A rear-wheel-drive drift car is very hard to hold in a slide without one.'],
  pinion: ['Choose the pinion', 'The bore fits the motor shaft and the pitch fits the spur gear. Start with a small pinion, then go up a tooth at a time while the motor stays cool.'],
  tires: ['Choose wheels and tires', 'Tires change the car more than any other part. Match the tread to your ground and the hex to your hubs.'],
  shocks: ['Choose the shocks', 'Length matters most. Measure from the tower hole to the arm hole at ride height, and allow for full travel both ways.'],
  body: ['Choose the body', 'Match the wheelbase and width. Leave holes for cooling air.'],
  plate: ['Choose the chassis plate', 'G10 is the easier first material. Carbon is stiffer but conducts electricity, and dust from both is harmful.'],
  gearbox: ['Choose the gearbox', 'Everything at the driven end is drawn around it: motor position, spur pitch and shaft length. Pick a model with spares on sale.'],
  arms: ['Choose arms and hubs', 'Take them from the same model as the gearbox, so the shaft lengths and hinge pins agree.'],
  shafts: ['Choose the driveshafts', 'Use the donor model’s length. If you change the width, check for binding at full travel.'],
  bearings: ['Choose the bearings', 'List every shaft and hub size from the donor manual, then buy one set.'],
};
// Typical size in mm: wheelbase, width. General figures to start from, not rules.
const DIMS = { buggy2: { ten: [280, 250] }, buggy4: { ten: [280, 250], eight: [325, 308] }, truggy: { eight: [360, 420] }, sct: { ten: [325, 295] }, monster: { mini: [180, 200], ten: [270, 330], eight: [350, 430] }, touring: { ten: [257, 190] }, drift: { ten: [257, 200] }, crawler: { mini: [150, 110], ten: [313, 235] } };
