// The four case studies, in case-study order (the numbering, the home chapters, the work index and the prev/next cycle
// all follow this order). Each project is described once: its facts as data, and the copy each place on the site
// shows, side by side, so a change to a project is made in one file.
//
// Fact rules (from the dossier; check before changing): the HDMI serializer is a port-list stub, so never say it drives
// a monitor; the frame testbench dumps a PPM and checks seven timing counts, it does not diff pixels; the HiFi player is
// a matte-black design study, never manufactured or bench-tested (firmware skeleton only), matching the EasyEDA Pro
// Rev 3 CAD export (underside microSD slot, four electrolytic capacitors); Venus Rover ran robotv3 (6-read ToF burst
// vote, >=2 of 6 within 5 cm) with TU/e 5EID0 Group 10 teammates writing the VL53L0X and TCS3200 sensor libraries; Rock
// Your Baby's heartbeat uses an adaptive exponential filter.
import { z } from 'zod';
import { groundNames, type Ground } from '@portfolio/tokens';
import { range } from './dates.ts';
import { inline } from './inline.ts';

export const status = z.enum(['in progress', 'complete', 'design only']);
export type Status = z.infer<typeof status>;

const Project = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** A short id for anchors to the project on other pages (#hdmi on the work index). */
  anchor: z.string().regex(/^[a-z0-9-]+$/),
  no: z.string().regex(/^\d\d$/),
  /** The ground its evidence is laid on in its home chapter: a frame from a simulator on obsidian, a drawing on the mat. */
  ground: z.enum(groundNames as [Ground, ...Ground[]]),
  /** The label of its link in the header. A project without one is reached from Work. */
  nav: z.string().optional(),
  /** The full name: case-study title, work index, 404. */
  name: z.string(),
  /** The name on the home page and in the prev/next links. */
  shortName: z.string(),
  /** <meta name="description"> of the case study. */
  description: z.string(),
  dates: range,
  status,
  /** The TU/e course code, for course projects. */
  course: z.string().optional(),
  /** Home: one chapter per project. The line is its paragraph; the facts are the rows under it (the last project shares a
      row with the team, and lets its drawing say them). */
  band: z.object({ line: inline, stack: inline, facts: z.array(z.object({ label: z.string(), value: inline })) }),
  /** Work index: one row per project. */
  row: z.object({ deck: inline, notice: inline, stack: inline }),
  /** The case study's header: kicker (followed by the dates), deck, and the four metadata cells. */
  case: z.object({
    context: inline,
    deck: inline,
    role: inline,
    stack: z.string(),
    board: inline,
    /** Follows the status in the Status cell, after a dash. */
    statusNote: inline,
  }),
  /** 404: the list of places to go. */
  notFound: z.object({ stack: z.string() }),
  /** CV: one entry under Projects. */
  cv: z.object({ role: inline, text: inline }),
});
export type Project = z.infer<typeof Project>;

export const projects = z.array(Project).parse([
  {
    slug: 'hdmi-dvi-transmitter',
    anchor: 'hdmi',
    no: '01',
    ground: 'obsidian',
    nav: 'HDMI',
    name: 'HDMI / DVI transmitter',
    shortName: 'HDMI / DVI transmitter',
    description: 'A DVI video pipeline written from scratch in Verilog for the PYNQ-Z2: 640×480 timing, TMDS encoder, and self-checking XSIM testbenches.',
    dates: { from: '2026-07', to: 'present' },
    status: 'in progress',
    band: {
      line: 'A DVI video pipeline in Verilog: timing, pattern and TMDS encoder verified in simulation; the 10:1 serializer is a port-list stub in progress.',
      stack: 'Verilog · XSIM · PYNQ-Z2',
      facts: [
        { label: 'Board', value: 'PYNQ-Z2 (Zynq-7020)' },
        { label: 'Verified', value: '<span class="nb">10,816</span> symbols through an independent decoder; seven timing counts on a full simulated frame' },
        { label: 'Still open', value: '10:1 serializer and board bring-up' },
      ],
    },
    row: {
      deck: 'A DVI video pipeline in Verilog: timing, pattern, TMDS encoder; 10:1 serializer is a port-list stub in progress.',
      notice: '<span class="mono">decode(encode(d)) == d</span> on every symbol, against an independent decoder.',
      stack: 'Verilog · XSIM · PYNQ-Z2',
    },
    case: {
      context: 'Personal project',
      deck: 'A DVI transmitter written from scratch in Verilog, verified in simulation before it ever touches a board.',
      role: 'Everything — personal project',
      stack: 'Verilog · XSIM · Vivado',
      board: 'PYNQ-Z2 (Zynq-7020)',
      statusNote: 'timing, pattern and encoder verified in simulation; 10:1 serializer (port-list stub) and board bring-up in progress',
    },
    notFound: { stack: 'Verilog · XSIM' },
    cv: {
      role: 'HDMI / DVI transmitter — Verilog on PYNQ-Z2 (Zynq-7020)',
      text: 'Personal project. A DVI pipeline from scratch: <span class="nb">640×480</span> timing, pattern generator and TMDS 8b/10b encoder, verified by self-checking XSIM testbenches — an independent decoder on every symbol, a full frame dumped to a PPM file and seven timing counts checked against constants. The 10:1 serializer is a port-list stub in progress; board bring-up pending.',
    },
  },
  {
    slug: 'venus-rover',
    anchor: 'venus',
    no: '02',
    ground: 'plate',
    nav: 'Venus',
    name: 'Venus rover',
    shortName: 'Venus rover',
    description: 'Run-on-boot C autopilot firmware (robotv3) for a PYNQ-Z2 rover that hunts colored cubes with a 6-read ToF burst vote and shares finds with a partner robot over MQTT. Eight-contributor TU/e 5EID0 Group 10 project.',
    dates: { from: '2026' },
    status: 'complete',
    course: '5EID0',
    band: {
      line: 'Run-on-boot C autopilot (<span class="mono">robotv3</span>) for a PYNQ-Z2 rover that hunts colored cubes and shares every find over MQTT; the final arena demo counted a cube only when at least two of six ToF reads agreed within <span class="nb">5 cm</span>.',
      stack: 'C · Python · PYNQ-Z2 · MQTT',
      facts: [
        { label: 'My part', value: 'The <span class="mono">main.c</span> autopilot, and the Python relay, logger and live map' },
        { label: 'Team', value: '<span class="nc">TU/e</span> 5EID0, Group 10: eight contributors. Teammates wrote the VL53L0X distance and TCS3200 color sensor libraries' },
        { label: 'Rover pair', value: 'One map between two robots; both stop at six cubes' },
      ],
    },
    row: {
      deck: 'Consolidated run-on-boot C autopilot (<span class="mono">robotv3</span>) and Python MQTT mission-control tooling for an eight-contributor TU/e Group 10 rover.',
      notice: 'Final arena demo ran <span class="mono">robotv3</span>: 6-read ToF burst vote, <span class="nb">≥2 of 6 within 5 cm</span>.',
      stack: 'C · Python · PYNQ-Z2 · ESP32',
    },
    case: {
      context: '<span class="nc">TU/e</span> 5EID0 · Group 10',
      deck: 'Run-on-boot autopilot (<span class="mono">robotv3</span>) and Python MQTT mission-control tooling for a dual-rover arena demo — part of an eight-contributor TU/e Group 10 project.',
      role: 'Consolidated <span class="mono">main.c</span> autopilot &amp; Python MQTT relay/logger/live map · 5EID0 Group 10 (8 contributors; teammates wrote VL53L0X &amp; TCS3200 sensor libraries)',
      stack: 'C · Python · MQTT · ESP32-C3',
      board: 'PYNQ-Z2 + ESP32',
      statusNote: 'course project · 2026 · final arena demo ran <span class="mono">robotv3</span>',
    },
    notFound: { stack: 'C · Python · MQTT' },
    cv: {
      role: 'Venus rover — autonomous dual-robot firmware, TU/e 5EID0',
      text: 'Eight-contributor <span class="nc">TU/e</span> 5EID0 Group 10 project. Wrote the consolidated run-on-boot C autopilot (<span class="mono">main.c</span>; <span class="mono">robotv3</span> ran on the final arena demo: four-state autopilot, boundary-evade interrupt, <span class="nb">6</span>-read ToF burst vote <span class="nb">≥2 of 6 within 5 cm</span>, dead-reckoning, dual-robot MQTT sync) and the Python MQTT relay, logger, and live map; Group 10 teammates wrote the VL53L0X distance and TCS3200 color sensor libraries.',
    },
  },
  {
    slug: 'hifi-player',
    anchor: 'hifi',
    no: '03',
    ground: 'plate',
    nav: 'HiFi',
    name: 'Battery-powered HiFi player',
    shortName: 'HiFi player',
    description: 'A battery-powered HiFi player on a matte-black 4-layer PCB: ESP32-S3R8, Bluetooth or underside microSD source, four electrolytic capacitors, I2S DAC. A design study: schematic and three layout revisions; never manufactured or bench-tested, firmware skeleton only.',
    dates: { from: '2026-05', to: '2026-10' },
    status: 'design only',
    band: {
      line: 'A matte-black battery-powered music player design study: schematic, 4-layer PCB across three revisions (underside microSD slot, four electrolytic capacitors), and battery power path around an ESP32-S3R8. Never manufactured or bench-tested; firmware skeleton only.',
      stack: '4-layer PCB · Schematic · ESP32-S3R8',
      facts: [
        { label: 'Audio path', value: 'Bluetooth or microSD, through a MUX, into an I2S DAC' },
        { label: 'Board', value: '<span class="nb">70.9 × 50.4 mm</span>, four layers, three revisions' },
        { label: 'Stopped', value: 'At the design stage: nothing was assembled or powered' },
      ],
    },
    row: {
      deck: 'Schematic, matte-black 4-layer PCB (three revisions, underside microSD slot, four electrolytic capacitors), and battery power path around an ESP32-S3R8; Bluetooth or microSD into an I2S DAC.',
      notice: 'Design study only — never manufactured or bench-tested; firmware skeleton only.',
      stack: '4-layer PCB · Schematic · ESP32-S3R8',
    },
    case: {
      context: 'Personal design study',
      deck: 'A matte-black battery-powered music player taken through schematic capture, three revisions of a four-layer PCB (EasyEDA Pro Rev 3: underside microSD slot, four electrolytic capacitors), and the battery power path — never manufactured or bench-tested, with firmware left as a skeleton only.',
      role: 'Everything — personal design study',
      stack: '4-layer PCB · Schematic · ESP32-S3R8',
      board: 'ESP32-S3R8 · matte-black 4-layer PCB',
      statusNote: 'never manufactured or bench-tested; firmware skeleton only',
    },
    notFound: { stack: '4-layer PCB · Schematic · ESP32-S3R8' },
    cv: {
      role: 'Battery-powered HiFi music player — matte-black 4-layer PCB design study',
      text: 'Personal design study, never manufactured or bench-tested (firmware skeleton only). Schematic capture, matte-black 4-layer PCB layout in three revisions (EasyEDA Pro Rev 3 export: underside microSD slot, four electrolytic capacitors), and battery power path around an ESP32-S3R8; audio from Bluetooth or microSD through a MUX into an I2S DAC.',
    },
  },
  {
    slug: 'rock-your-baby',
    anchor: 'ryb',
    no: '04',
    ground: 'plate',
    name: 'Rock Your Baby',
    shortName: 'Rock Your Baby',
    description: 'A four-board baby-monitoring cradle on PYNQ-Z2s: heartbeat, crying, decision-making and actuator subsystems talking over UART, in C.',
    dates: { from: '2025', to: '2026' },
    status: 'complete',
    course: '5EWC0',
    band: {
      line: 'A baby-monitoring cradle across four PYNQ-Z2 boards, one subsystem each, talking over UART.',
      stack: 'C · <span class="nc">libpynq</span>',
      facts: [],
    },
    row: {
      deck: 'A distributed baby-monitoring cradle: four PYNQ-Z2 subsystems over UART.',
      notice: 'RMS with noise-floor subtraction on a pthread capture loop.',
      stack: 'C · libpynq · PYNQ-Z2',
    },
    case: {
      context: '<span class="nc">TU/e</span> 5EWC0 · first year',
      deck: 'A baby-monitoring cradle split across four boards that talk over UART.',
      role: 'Team project · 5EWC0 · first year',
      stack: 'C · libpynq',
      board: 'PYNQ-Z2 ×4',
      statusNote: 'first-year project · <span class="nb">2025 – 26</span>',
    },
    notFound: { stack: 'C · libpynq' },
    cv: {
      role: 'Rock Your Baby — distributed baby-monitoring cradle, TU/e 5EWC0',
      text: 'Four PYNQ-Z2 subsystems in C talking over UART — heartbeat, crying, decision-making, actuator: ADC sampling, an adaptive exponential filter and RMS with noise-floor subtraction, pthreads, two PWM channels for the rocking motion.',
    },
  },
]);

export function project(slug: string): Project {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`no project "${slug}"`);
  return p;
}
