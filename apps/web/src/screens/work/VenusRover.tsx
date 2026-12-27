// Case Study 02 — Venus autonomous rover: Stark Gallery White opening -> horizon-framed obsidian interactive
// VenusArena (robotv3 6-read burst voter + illustrative dual-robot MQTT arena) -> crisp white 62ch narrative
// with explicit TU/e 5EID0 Group 10 teammate attribution and fixed technical drawings.
import type { ReactNode } from 'react';
import {
  DepthBanner, Figure, H2, MarginNote, Mono, Nb, Page, Prose, ProseBlock, PullQuote, StageBand, usePublished,
} from '@portfolio/ui';
import { project } from '@portfolio/content';
import { Architecture, Autopilot, BenchFront, BenchSide, Blocks, photos, SensorStack } from '../../figures/venus-rover';
import { screen } from '../screen';
import { ProjectHeader, ProjectTurn } from './case';

const p = project('venus-rover');
export const slug = p.slug;

function VenusRover({ arena }: { arena?: ReactNode }) {
  const shown = usePublished(...photos);
  return (
    <main id="main">
      <ProjectHeader project={p} />

      <StageBand id="arena" label="Interactive robotv3 burst vote and illustrative dual-robot arena">
        <Figure
          placement="bleed"
          id="fig-venus"
          caption="Left: robotv3’s 6-read ToF burst vote (≥2 of 6 reads within 5 cm) on simulated reads. Right: an illustrative two-robot MQTT mission sharing one 200×130 cm world frame with 12 cm deduplication."
        >
          {arena}
        </Figure>
      </StageBand>

      <Page>
        <DepthBanner summary="Short mode — showing the interactive robotv3 voter & arena, sensor stack, autopilot architecture, and Group 10 split." />
        <ProseBlock>
          <H2 id="task">The task</H2>
          <Prose>For the 5EID0 “Venus Project” (TU/e Group 10, eight contributors, 2026), a PYNQ-Z2 rover hunts colored cubes, maps terrain, and coordinates with a partner robot over one MQTT link — UART0 to an ESP32-C3 to the broker. I wrote the consolidated run-on-boot C autopilot (<Mono>main.c</Mono>, six revisions; <Mono>robotv3</Mono> ran on the final arena demo) and the Python mission-control relay, logger, and live map; Group&nbsp;10 teammates wrote the <Mono>VL53L0X</Mono> distance and <Mono>TCS3200</Mono> color sensor libraries.</Prose>
          <Prose depth="full">Two rovers start back to back at the origin of an arena bounded by black tape, with cubes of two sizes, <Nb>3 cm</Nb> and <Nb>6 cm</Nb>, and obstacles we called mountains. The job is to find all six cubes, report each with its position, size, color and local temperature, and stop. No operator and no keyboard: the firmware starts with no arguments and talks only over MQTT, so the robot has to be sure of what it has seen before it acts on it.</Prose>
          <Prose depth="full">The report’s non-functional requirements set the tempo: the distance array had to refresh the obstacle logic at ≥ <Nb>10 Hz</Nb>, a cliff or boundary had to stop forward motion within <Nb>200 ms</Nb>, and the map had to update within <Nb>1 s</Nb> of a packet. The wireless link is an ESP32-C3-WROOM-02 connectivity board on UART, speaking MQTT to the broker; only wireless communication was allowed during the mission (Fig.&nbsp;2).</Prose>

          <Architecture />

          <H2 id="sensors">Sensors and odometry</H2>
          <MarginNote>1600 steps/rev · Ø75 mm · 120 mm track</MarginNote>
          <Prose>A vertical stack of three VL53L0X time-of-flight sensors sits on a shared I²C bus: the bottom beam for <Nb>3 cm</Nb> cubes, the middle for <Nb>6 cm</Nb> cubes, the top for obstacles — “mountains” (Fig.&nbsp;3). Two TCRT5000 IR sensors watch for the black-tape boundary, a TCS3200 reads color, and an NTC thermistor reads temperature. Two stepper-driven wheels give differential drive, with dead-reckoned odometry from the commanded steps — no encoders: <Nb>1600 steps/rev</Nb>, <Nb>Ø75 mm</Nb> wheels, <Nb>120 mm</Nb> track.</Prose>
          <Prose depth="full">Every VL53L0X ships at the same I²C address, <Mono>0x29</Mono>, so the bus is sorted out at boot: the firmware holds the middle and bottom sensors in shutdown through their XSHUT pins, finds the always-on top sensor and moves it to <Mono>0x68</Mono>, then wakes the other two one at a time and re-addresses them to <Mono>0x69</Mono> and <Mono>0x6A</Mono>.</Prose>

          <SensorStack />

          <Prose depth="full">The XSHUT bring-up was verified with an I²C bus scanner after each boot phase: one device at <Mono>0x29</Mono>, then <Mono>0x68</Mono> and <Mono>0x29</Mono>, then <Mono>0x69</Mono> joins, ending at a stable <Mono>0x68 / 0x69 / 0x6A</Mono>. Settling delays below <Nb>50 ms</Nb> caused boot-timing collisions, which is why the firmware waits <Nb>100 ms</Nb>. Disconnecting AR4 or AR5 to simulate a dead sensor made the driver log a non-fatal timeout and carry on without locking the bus.</Prose>
          <Prose depth="full">The NTC divider — <Nb>10 kΩ</Nb>, <Nb>3.3 V</Nb>, <Nb>β = 4050 K</Nb> — first read wrong because the ADC’s input impedance loaded the divider; a unity-gain op-amp buffer between divider and ADC fixed it. The TCS3200 is read as a frequency: S0/S1 at <Nb>20 %</Nb> scaling, calibrated against white and black, <Nb>20</Nb> static readings per cube, classified by Euclidean distance to five color profiles. Fig.&nbsp;4 shows how the sensors, the control loop and the link fit together, with the interfaces as wired.</Prose>

          <Blocks />

          <PullQuote kicker="verification">A cube is a cube when at least two of six ToF reads agree within <Nb>5 cm</Nb>.</PullQuote>

          <H2 id="autopilot">The autopilot</H2>
          <Prose>Four reactive states: SCAN, turning in <Nb>5°</Nb> steps, <Nb>72</Nb> per revolution, looking for the nearest unknown cube on the beams; APPROACH, driving toward a remembered cube and steering around a mountain if one is closer; EVALUATE, reading the color, registering and reporting the cube, then backing off <Nb>5 cm</Nb>; and ROAM, turning a random direction and driving <Nb>40 cm</Nb> when a full sweep finds nothing. A boundary-evade interrupt is checked at the top of every tick and pre-empts all four (Fig.&nbsp;5).</Prose>
          <Prose depth="full">The approach switches to an open-loop final drive inside <Nb>10 cm</Nb>, because the time-of-flight sensors cannot read below about <Nb>6 cm</Nb>, and gives up after <Nb>30</Nb> ticks rather than pushing forever. When the IR sensors see tape, the evade reverses, turns about <Nb>180°</Nb> with <Nb>±30°</Nb> of jitter, drops any approach in progress, and re-scans.</Prose>

          <Autopilot />

          {shown && <BenchFront />}

          <H2 id="dropout">What survives a dropout</H2>
          <Prose>Time-of-flight reads drop out, so <Mono>robotv3</Mono> confirms a cube with a 6-read burst vote: at least two reads within <Nb>5 cm</Nb> (interactive voter in Fig.&nbsp;1). Color is averaged over <Nb>20</Nb> reads, and a cube is registered on detection strength, so a weak color read never discards a real find. Finds are deduplicated within <Nb>12 cm</Nb>.</Prose>
          <Prose depth="full">Both robots share one world frame — same origin, back-to-back headings — so a cube position from either robot is comparable with no transform at run time. Every new find goes out as a JSON frame over UART0 to the ESP32, which relays it to the broker; the partner drains its UART each tick and folds any find with a known color into its own registry. When the sixth cube is known, by either robot, both stop.</Prose>

          <H2 id="mission-control">Mission control &amp; revisions</H2>
          <Prose>The Python mission-control tool is an MQTT relay between the two robots, a JSON message logger, and a live matplotlib map of both robots’ paths, headings and every cube, drawn to scale — <Nb>3 cm</Nb> against <Nb>6 cm</Nb>.</Prose>
          <Prose>The firmware went through six revisions in the eight-person Group&nbsp;10 repository. Revision&nbsp;3 consolidated the autopilot, teammates’ <Mono>VL53L0X</Mono> and <Mono>TCS3200</Mono> sensor libraries, and the MQTT framing into a single <Mono>main.c</Mono> of about <Nb>2,600</Nb> lines linking against only libpynq and libm, so deployment is one <Mono>gcc</Mono> command and a copy.</Prose>

          {shown && <BenchSide />}
        </ProseBlock>

        <ProjectTurn project={p} />
      </Page>
    </main>
  );
}

export default screen(VenusRover);
