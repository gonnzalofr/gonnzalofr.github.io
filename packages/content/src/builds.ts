// The smaller builds: coursework and side projects without a case study. The home page lists them as numbered rows, each
// with its line; the work index gives each a paragraph, at #<id>.
import { z } from 'zod';
import { range } from './dates.ts';
import { inline } from './inline.ts';
import { status } from './projects.ts';

const Build = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: inline,
  /** Languages and the course code, in the order they are shown; inline marks allowed ("libpynq" is set as written). */
  tags: z.array(inline).min(1),
  /** Only when it is not complete. */
  status: status.optional(),
  /** Home: one line, plain. */
  line: z.string(),
  /** Work index: the paragraph. */
  body: inline,
});
export type Build = z.infer<typeof Build>;

export const builds = z.array(Build).parse([
  {
    id: 'news-brief',
    title: 'Daily news brief',
    tags: ['Python'],
    line: 'Reads public feeds each morning and writes one summarized page; every past edition is searchable.',
    body: 'A self-hosted Python service (<a href="https://github.com/gonnzalofr/news_brief" rel="noopener">news_brief</a>) that reads public RSS and Atom feeds each morning, summarizes the stories into a daily page, and indexes past editions in SQLite FTS5 for search and topic timelines.',
  },
  {
    id: 'counter',
    title: '32-bit counter from gate logic',
    tags: ['Verilog', '5EIC0'],
    line: 'Half-adders up to a 32-bit ripple adder and a clocked counter, on an AXI4-Lite bus.',
    body: 'Half-adders from an XOR and an AND, full-adders from two half-adders, a 32-bit ripple adder from <span class="nb">32</span> of those, and a clocked counter with enable and reset on top, interfaced to an AXI4-Lite bus so a processor can configure it. Simulated, then run on the PYNQ board.',
  },
  {
    id: 'edurv',
    title: 'EduRV RISC-V labs',
    tags: ['Verilog', 'C', '5EIC0'],
    line: 'An educational RISC-V core: simulated in Verilator, worked on in Vivado, running C written for it.',
    body: 'Labs on EduRV, an educational RISC-V core: simulating it in Verilator, working with it in Vivado, and writing C code that runs on the core itself.',
  },
  {
    id: 'plotter',
    title: 'Function plotter',
    tags: ['C', '<span class="nc">libpynq</span>'],
    line: 'Sine and cosine with axes on a 240×240 screen, from 360-entry lookup tables.',
    body: 'An oscilloscope-style plotter that draws equations, with axes, on the <span class="nb">240×240</span> TFT: sine and cosine, alone or together, from 360-entry lookup tables, scaled by an adjustable ratio.',
  },
  {
    id: 'snake',
    title: 'Snake',
    tags: ['C', '<span class="nc">libpynq</span>'],
    line: 'Moves every 200 ms and polls the buttons every 10 ms, so input feels instant.',
    body: 'A tick-based game loop: the snake moves every <span class="nb">200 ms</span>, but the loop polls the buttons every <span class="nb">10 ms</span>, keeps the last valid direction and rejects a <span class="nb">180°</span> reversal, so input feels instant.',
  },
  {
    id: 'i2c',
    title: 'I²C master',
    tags: ['Verilog'],
    status: 'design only',
    line: 'A port list for reading a display’s EDID over DDC. Paused; the implementation is not written.',
    body: 'A reusable configuration block started for the HDMI transmitter — reading the sink’s EDID over DDC — and later an audio DAC. Interface stub only (address, data, enable strobe in; SCL and bidirectional SDA out), currently paused; implementation and testbench are not written.',
  },
]);

const RoboticsNote = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: inline,
  dates: range,
  location: z.string(),
  tags: z.array(inline).min(1),
  /** Home: the one line under the smaller builds. */
  line: inline,
  summary: inline,
  contributions: inline,
  evidence: inline,
});
export type RoboticsNote = z.infer<typeof RoboticsNote>;

/**
 * Modest, honest hands-on robotics note (never a flagship case study; no placing or arm ownership claimed).
 */
export const roboticsHackathon = RoboticsNote.parse({
  id: 'benelux-robotics-hackathon',
  title: 'Benelux Robotics Hackathon',
  dates: { from: '2026-12' },
  location: 'Eindhoven',
  tags: ['Python', 'Robotics'],
  line:
    'Two days in a team of four on a rough desktop robot arm that taps targets on a tablet. I contributed the browser simulator, the calibration mode, the corrector and the benchmark.',
  summary:
    'A two-day robotics hackathon in Eindhoven (<span class="nb">Dec 2026</span>) with a team of four, building a rough desktop robot-arm prototype that taps targets on a tablet and corrects the next tap from touchscreen feedback.',
  contributions:
    'Contributed the browser simulator, four-corner calibration mode, neural corrector, and <span class="nb">30</span>-run benchmark.',
  evidence:
    'The team’s <span class="nb">40</span>-tap real-bench runs averaged <span class="nb">0.30–0.65 mm</span> error; bump recovery and four-corner calibration were tested in simulation only.',
});
