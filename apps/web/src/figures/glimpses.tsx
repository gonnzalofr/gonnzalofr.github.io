// Architectural drawings for the Stark Gallery White home page (Venus elevation + autopilot, Rock Your Baby UART).
// Every visible SVG uses viewBox width 800 and CSS token classes (zero literal colors).
import { Hatch, usePublished } from '@portfolio/ui';

export function VenusHomeDrawing() {
  const photo = 'assets/work/venus-bench-front.jpg';
  if (usePublished(photo)) {
    return <img src={photo} width="1125" height="2000" loading="lazy" decoding="async" alt="The Venus rover on the lab bench." />;
  }
  return (
    <svg viewBox="0 0 800 340" role="img" aria-labelledby="home-venus-svg-t">
      <title id="home-venus-svg-t">Venus rover sensor elevation showing three stacked VL53L0X time-of-flight beams for 3 cm cubes, 6 cm cubes, and obstacles, above the four-state autopilot SCAN, APPROACH, EVALUATE, and ROAM.</title>
      <defs>
        <Hatch stroke="s-axis" />
      </defs>
      <line className="s-axis" x1="16" y1="150" x2="784" y2="150" />
      <text className="t-ink" x="16" y="24">VL53L0X ×3 · SHARED I²C + XSHUT (0x68 / 0x69 / 0x6A)</text>
      <rect className="crisp" x="28" y="42" width="84" height="108" />
      <rect className="crisp" x="112" y="132" width="16" height="9" />
      <rect className="crisp" x="112" y="106" width="16" height="9" />
      <rect className="crisp" x="112" y="60" width="16" height="9" />
      <g className="s-axis" strokeDasharray="4 4">
        <line x1="128" y1="136.5" x2="310" y2="136.5" />
        <line x1="128" y1="110.5" x2="452" y2="110.5" />
        <line x1="128" y1="64.5" x2="626" y2="64.5" />
      </g>
      <text x="102" y="140" textAnchor="end">low</text>
      <text x="102" y="114" textAnchor="end">mid</text>
      <text x="102" y="68" textAnchor="end">top</text>
      <rect className="crisp" x="310" y="120" width="32" height="30" />
      <rect className="crisp" x="452" y="90" width="60" height="60" />
      <rect className="crisp f-hatch" x="626" y="44" width="48" height="106" />
      <text className="t-ink" x="326" y="170" textAnchor="middle">3 cm</text>
      <text className="t-ink" x="482" y="170" textAnchor="middle">6 cm</text>
      <text className="t-ink" x="650" y="170" textAnchor="middle">obstacle</text>

      <line className="s-axis" x1="16" y1="192" x2="784" y2="192" />
      <rect className="crisp" x="16" y="210" width="768" height="114" strokeDasharray="5 4" />
      <text className="t-ink" x="30" y="232">BOUNDARY EVADE INTERRUPT — CHECKED EVERY TICK (TCRT5000 ×2)</text>
      <rect className="crisp" x="36" y="254" width="150" height="44" />
      <rect className="crisp" x="228" y="254" width="150" height="44" />
      <rect className="crisp" x="420" y="254" width="150" height="44" />
      <rect className="crisp" x="612" y="254" width="150" height="44" />
      <line className="crisp" x1="186" y1="276" x2="228" y2="276" />
      <line className="crisp" x1="378" y1="276" x2="420" y2="276" />
      <line className="crisp" x1="570" y1="276" x2="612" y2="276" />
      <text className="t-ink" x="111" y="280" textAnchor="middle">SCAN (5°×72)</text>
      <text className="t-ink" x="303" y="280" textAnchor="middle">APPROACH</text>
      <text className="t-ink" x="495" y="280" textAnchor="middle">EVALUATE</text>
      <text className="t-ink" x="687" y="280" textAnchor="middle">ROAM</text>
    </svg>
  );
}

export function RybHomeDrawing() {
  return (
    <svg viewBox="0 0 800 220" role="img" aria-labelledby="home-ryb-svg-t">
      <title id="home-ryb-svg-t">Four PYNQ-Z2 boards connected over UART: heartbeat and crying feed decision-making, which commands the dual-PWM actuator.</title>
      <rect className="crisp" x="12" y="22" width="210" height="62" />
      <rect className="crisp" x="12" y="136" width="210" height="62" />
      <rect className="crisp" x="306" y="79" width="210" height="62" />
      <rect className="crisp" x="590" y="79" width="198" height="62" />
      <line className="crisp" x1="222" y1="53" x2="306" y2="98" />
      <line className="crisp" x1="222" y1="167" x2="306" y2="122" />
      <line className="crisp" x1="516" y1="110" x2="590" y2="110" />
      <text className="t-ink" x="28" y="48">HEARTBEAT</text>
      <text x="28" y="68">ADC · adaptive exp filter</text>
      <text className="t-ink" x="28" y="162">CRYING</text>
      <text x="28" y="182">RMS − floor · 3 pthreads</text>
      <text className="t-ink" x="322" y="105">DECISION</text>
      <text x="322" y="125">freq 1–5 · amp 1–5</text>
      <text className="t-ink" x="606" y="105">ACTUATOR</text>
      <text x="606" y="125">2× PWM · PYNQ-Z2</text>
      <text x="242" y="50">UART</text>
      <text x="242" y="180">UART</text>
      <text x="536" y="100">UART</text>
    </svg>
  );
}
