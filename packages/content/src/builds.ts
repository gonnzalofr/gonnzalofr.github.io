// The smaller builds: coursework and side projects without a case study. The home page lists them as a line of links;
// the work index gives each a paragraph, at #<id>.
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
  body: inline,
});
export type Build = z.infer<typeof Build>;

export const builds = z.array(Build).parse([
  {
    id: 'counter',
    title: '32-bit counter from gate logic',
    tags: ['Verilog', '5EIC0'],
    body: 'Half-adders from an XOR and an AND, full-adders from two half-adders, a 32-bit ripple adder from <span class="nb">32</span> of those, and a clocked counter with enable and reset on top, interfaced to an AXI4-Lite bus so a processor can configure it. Simulated, then run on the PYNQ board.',
  },
  {
    id: 'edurv',
    title: 'EduRV RISC-V labs',
    tags: ['Verilog', 'C', '5EIC0'],
    body: 'Labs on EduRV, an educational RISC-V core: simulating it in Verilator, working with it in Vivado, and writing C code that runs on the core itself.',
  },
  {
    id: 'i2c',
    title: 'I²C master',
    tags: ['Verilog'],
    status: 'design only',
    body: 'A reusable configuration block started for the HDMI transmitter — reading the sink’s EDID over DDC — and later an audio DAC. Interface stub only (address, data, enable strobe in; SCL and bidirectional SDA out), currently paused; implementation and testbench are not written.',
  },
  {
    id: 'plotter',
    title: 'Function plotter',
    tags: ['C', '<span class="nc">libpynq</span>'],
    body: 'An oscilloscope-style plotter that draws equations, with axes, on the <span class="nb">240×240</span> TFT: sine and cosine, alone or together, from 360-entry lookup tables, scaled by an adjustable ratio.',
  },
  {
    id: 'snake',
    title: 'Snake',
    tags: ['C', '<span class="nc">libpynq</span>'],
    body: 'A tick-based game loop: the snake moves every <span class="nb">200 ms</span>, but the loop polls the buttons every <span class="nb">10 ms</span>, keeps the last valid direction and rejects a <span class="nb">180°</span> reversal, so input feels instant.',
  },
  {
    id: 'news-brief',
    title: 'Daily news brief',
    tags: ['Python'],
    body: 'A self-hosted Python service (<a href="https://github.com/gonnzalofr/news_brief" rel="noopener">news_brief</a>) that reads public RSS and Atom feeds each morning, summarizes the stories into a daily page, and indexes past editions in SQLite FTS5 for search and topic timelines.',
  },
]);

const RoboticsNote = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: inline,
  dates: range,
  location: z.string(),
  tags: z.array(inline).min(1),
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
  summary:
    'A two-day robotics hackathon in Eindhoven (<span class="nb">Dec 2026</span>) with a team of four, building a rough desktop robot-arm prototype that taps targets on a tablet and corrects the next tap from touchscreen feedback.',
  contributions:
    'Contributed the browser simulator, four-corner calibration mode, neural corrector, and <span class="nb">30</span>-run benchmark.',
  evidence:
    'The team’s <span class="nb">40</span>-tap real-bench runs averaged <span class="nb">0.30–0.65 mm</span> error; bump recovery and four-corner calibration were tested in simulation only.',
});
