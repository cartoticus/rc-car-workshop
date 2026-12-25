// All guide content that is rendered as lists. Edit the text here, no build step needed.
// Step and part ids are saved in people's browsers: keep an id when you reword an item.

const STAGES = [
  { id: 'plan', name: 'Design', steps: [
    ['p1', 'Pick your route and your surface', 'Decide where you will drive first: loose dirt, short grass, a car park or a prepared track. Then choose kit, hybrid or fully printed from the Design page.', 'You can say in one sentence what the car is for.'],
    ['p2', 'Lock the big dimensions', 'Write down wheelbase, track width, ride height and tire diameter. Everything else has to fit inside those four numbers.', 'The numbers are saved on your setup sheet or in the notebook.'],
    ['p3', 'Choose the donor parts before drawing', 'Pick the gearbox, arms, hubs and shocks first, then draw the chassis to fit them. Designing the plate first is the usual reason a scratch build stalls.', 'You have a hole pattern or drawing for each donor part.'],
    ['p4', 'Lay out the heavy parts', 'Cut cardboard blocks the size of the battery, motor, speed controller and servo. Slide them around on a paper chassis until left and right balance and no wire has to cross a gear.', 'The paper chassis balances on a ruler laid along its centerline.'],
    ['p5', 'Draw the chassis plate', 'Draw it full size in CAD or on graph paper. Add the motor slot, battery strap slots, servo mount and screw holes. Print it at 100% and check it against the real parts.', 'Every donor part sits over its holes on the paper print.'],
    ['p6', 'Order the parts', 'Work down the Parts page. Order bearings, screws and connectors with the big items, because these small parts are what stops a build on a Sunday.', 'Every part on the list is marked ordered or have.'],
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

// group, id, name, rough price in US dollars, what to look for
const PARTS = [
  ['Chassis', 'plate', 'Chassis plate, 3 mm', 25, 'G10, carbon fiber or 6061 aluminum sheet'],
  ['Chassis', 'stand', 'Standoffs and top deck', 12, 'M3 thread'],
  ['Chassis', 'bumper', 'Front bumper and battery strap', 10, ''],
  ['Drivetrain', 'gearbox', 'Rear gearbox with differential', 35, 'Buy one with spare parts available'],
  ['Drivetrain', 'shafts', 'Driveshafts, pair', 18, 'Length must suit your gearbox and arms'],
  ['Drivetrain', 'gears', 'Spur gear and two or three pinions', 15, 'All the same pitch, such as 48P'],
  ['Drivetrain', 'bearings', 'Sealed bearing set', 12, 'Sizes come from the donor manual'],
  ['Suspension', 'arms', 'Arms, hubs and shock towers', 35, 'Same donor model as the gearbox'],
  ['Suspension', 'shocks', 'Oil-filled shocks, set of four', 30, 'With spare springs if possible'],
  ['Suspension', 'links', 'Turnbuckles and ball ends', 12, 'Left and right threads'],
  ['Electronics', 'motor', 'Brushless motor, 3650 size', 35, 'About 3,300 KV for 2S'],
  ['Electronics', 'esc', 'Speed controller, 60 A class', 40, 'Must have a LiPo cutoff'],
  ['Electronics', 'servo', 'Metal-gear steering servo', 22, 'Standard size'],
  ['Electronics', 'radio', 'Transmitter and receiver, 2.4 GHz', 50, 'With adjustable end points and failsafe'],
  ['Electronics', 'lipo', '2S LiPo, 5,000 mAh hard case', 35, 'Same plug as your speed controller'],
  ['Electronics', 'charger', 'Balance charger', 45, 'With a storage charge mode'],
  ['Electronics', 'bag', 'LiPo charging bag', 10, ''],
  ['Electronics', 'wire', 'Plugs, silicone wire and heat-shrink', 15, 'XT60 or matching plug, 12 AWG'],
  ['Wheels and body', 'wheels', 'Wheels and tires, set of four', 30, '12 mm hex, tread for your surface'],
  ['Wheels and body', 'shell', 'Body shell, wing and paint', 35, 'Polycarbonate paint'],
  ['Hardware', 'screws', 'M3 screw, nut and washer kit', 15, 'Steel, hex socket'],
  ['Hardware', 'fluids', 'Threadlocker, grease, shock and diff oil', 20, 'Medium strength threadlocker'],
  ['Tools', 'drivers', 'Hex drivers 1.5, 2.0, 2.5 mm and nut drivers', 25, 'Good tips save stripped screws'],
  ['Tools', 'iron', 'Soldering iron, 60 W or more', 35, 'Wide chisel tip'],
  ['Tools', 'meter', 'Multimeter', 15, ''],
  ['Tools', 'temp', 'Infrared thermometer', 20, ''],
  ['Tools', 'caliper', 'Digital caliper', 15, ''],
];

const CAR_PARTS = {
  motor: ['Motor', 'Turns battery power into rotation. KV is how many rpm it makes for each volt with no load. Higher KV is faster but runs hotter.', 'calc', 'Work out your gearing'],
  battery: ['Battery', 'The heaviest single part, so its position changes how the car handles. A 2S pack is plenty for a first car.', 'drive', 'Read the battery rules'],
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

// setup sheet: id, name, front baseline, rear baseline
const SETUP = [
  ['ride', 'Ride height, mm', '28 to 32', '30 to 35'],
  ['camber', 'Camber, degrees', '−2 to −3', '−2 to −3.5'],
  ['toe', 'Toe, degrees', '0 to 2 out', '1 to 4 in'],
  ['oil', 'Shock oil, wt', '30 to 40', '30 to 40'],
  ['spring', 'Spring', 'kit medium', 'kit medium'],
  ['tires', 'Tires', 'suit surface', 'suit surface'],
];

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
