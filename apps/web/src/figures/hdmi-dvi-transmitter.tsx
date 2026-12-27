// The HDMI / DVI transmitter's figures. Waveforms are drawn to scale from the timing numbers and the encoder's output;
// nothing here is generated. Its first plate, the simulated frame, is in plates.tsx.
import type { ReactNode } from 'react';
import { ArrowMarker, Diagram, Figure, Listing } from '@portfolio/ui';
import { balance, register } from './tmds-encoder-rtl';

export function Pipeline() {
  return (
    <Figure placement="right" caption="Pipeline. Three stages verified in simulation; the 10:1 serializer is a port-list stub in progress.">
      <Diagram viewBox="0 18 800 110" title="Pipeline of four stages: timing generator, pattern generator, three TMDS encoders and a 10:1 serializer, drawn dashed because only its port list is written, before the TMDS differential outputs. Brackets mark the testbench coverage: the full-frame PPM dump with seven timing counts over the first two stages, and four checks per symbol over the encoder.">
        <defs>
          <ArrowMarker />
        </defs>
        <rect className="crisp" x="1" y="20" width="139" height="44" />
        <rect className="crisp" x="190" y="20" width="140" height="44" />
        <rect className="crisp" x="380" y="20" width="140" height="44" />
        <rect className="crisp s-ramp" x="570" y="20" width="140" height="44" strokeDasharray="4 3" />
        <text className="t-ink" x="70" y="46" textAnchor="middle">timing gen</text>
        <text className="t-ink" x="260" y="46" textAnchor="middle">pattern gen</text>
        <text className="t-ink" x="450" y="46" textAnchor="middle">TMDS enc ×3</text>
        <text className="t-ink" x="640" y="46" textAnchor="middle">10:1 serializer</text>
        <path className="crisp" d="M140 42 H190" markerEnd="url(#arr)" />
        <path className="crisp" d="M330 42 H380" markerEnd="url(#arr)" />
        <path className="crisp" d="M520 42 H570" markerEnd="url(#arr)" />
        <path className="crisp" d="M710 42 H735" markerEnd="url(#arr)" />
        <text className="t-ink" x="742" y="46">TMDS ±</text>
        <text x="0" y="84">25.175 MHz</text>
        <text x="570" y="84">port list only</text>
        <path className="crisp" d="M1 104 H330" strokeDasharray="4 3" />
        <path className="crisp" d="M1 104 V98 M330 104 V98" />
        <text x="0" y="122">TB: full frame → PPM · 7 timing counts</text>
        <path className="crisp" d="M380 104 H520" strokeDasharray="4 3" />
        <path className="crisp" d="M380 104 V98 M520 104 V98" />
        <text x="380" y="122">TB: 4 checks / symbol</text>
      </Diagram>
    </Figure>
  );
}

export function LineTiming() {
  return (
    <Figure placement="right" caption="One line of 640×480 @ 25.175 MHz: 640 active, 16 front porch, 96 sync, 48 back porch; 800 clocks in all. Drawn to scale; hsync low from clock 656 to 751.">
      <Diagram viewBox="0 8 800 114" title="One horizontal line of 640 by 480 video timing, drawn to scale: de is high for 640 clocks and low for 160; hsync is low from clock 656 to 751 inside the 800-clock line.">
        <g className="s-axis" strokeDasharray="2 3"><path d="M640 16 V104" /><path d="M656 16 V104" /><path d="M752 16 V104" /></g>
        <path className="crisp" d="M0 28 H640 V48 H800" />
        <path className="crisp s-ramp" d="M0 76 H656 V96 H752 V76 H800" />
        <text className="t-ink" x="4" y="22">de</text>
        <text className="t-ink" x="4" y="70">hsync</text>
        <text x="320" y="116" textAnchor="middle">active 640</text>
        <text x="648" y="116" textAnchor="middle">16</text>
        <text x="704" y="116" textAnchor="middle">sync 96</text>
        <text x="776" y="116" textAnchor="middle">48</text>
      </Diagram>
    </Figure>
  );
}

export function ControlCodewords() {
  return (
    <Figure placement="right" caption="The four control codewords the encoder emits during blanking, drawn q[0] first as transmitted; written q[9:0] as in the DVI 1.0 spec. Checked against the spec by the testbench.">
      <Diagram viewBox="0 2 800 168" title="The four DVI control codewords as stepped waveforms, drawn in transmission order with q[0] first: c1c0 = 00, 01, 10 and 11, each written beside its waveform as q[9:0].">
        <text x="150" y="14">transmitted q[0] → q[9]</text>
        <text x="650" y="14">q[9:0] as written</text>

        <text className="t-ink" x="0" y="44">c1c0 = 00</text>
        <path className="s-rule" d="M150 49 V53 M195 49 V53 M240 49 V53 M285 49 V53 M330 49 V53 M375 49 V53 M420 49 V53 M465 49 V53 M510 49 V53 M555 49 V53 M600 49 V53" />
        <path className="crisp" d="M150 49 H240 V29 H285 V49 H330 V29 H375 V49 H420 V29 H465 V49 H510 V29 H600" />
        <text className="t-ink" x="650" y="44">1101010100</text>

        <text className="t-ink" x="0" y="82">c1c0 = 01</text>
        <path className="s-rule" d="M150 87 V91 M195 87 V91 M240 87 V91 M285 87 V91 M330 87 V91 M375 87 V91 M420 87 V91 M465 87 V91 M510 87 V91 M555 87 V91 M600 87 V91" />
        <path className="crisp" d="M150 67 H240 V87 H285 V67 H330 V87 H375 V67 H420 V87 H465 V67 H510 V87 H600" />
        <text className="t-ink" x="650" y="82">0010101011</text>

        <text className="t-ink" x="0" y="120">c1c0 = 10</text>
        <path className="s-rule" d="M150 125 V129 M195 125 V129 M240 125 V129 M285 125 V129 M330 125 V129 M375 125 V129 M420 125 V129 M465 125 V129 M510 125 V129 M555 125 V129 M600 125 V129" />
        <path className="crisp" d="M150 125 H240 V105 H285 V125 H330 V105 H375 V125 H420 V105 H465 V125 H510 V105 H555 V125 H600" />
        <text className="t-ink" x="650" y="120">0101010100</text>

        <text className="t-ink" x="0" y="158">c1c0 = 11</text>
        <path className="s-rule" d="M150 163 V167 M195 163 V167 M240 163 V167 M285 163 V167 M330 163 V167 M375 163 V167 M420 163 V167 M465 163 V167 M510 163 V167 M555 163 V167 M600 163 V167" />
        <path className="crisp" d="M150 143 H240 V163 H285 V143 H330 V163 H375 V143 H420 V163 H465 V143 H510 V163 H555 V143 H600" />
        <text className="t-ink" x="650" y="158">1010101011</text>
      </Diagram>
    </Figure>
  );
}

/** One codeword as a ribbon. Its body is the SignalRibbon island (@portfolio/ui/islands/signal-ribbon), which the route
 *  renders and the page passes in, since only an Astro route can hydrate a component. */
export function CodewordRibbon({ children }: { children: ReactNode }) {
  return (
    <Figure placement="bleed" mat={false} caption="One codeword on the wire, q[0] first. The dashed trace is the encoder’s output for the byte below it, from cnt_r = 0; the 21 strands are a drawing of it, not a measurement.">
      {children}
    </Figure>
  );
}

/** The two stages as they are written in the repository. */
export function EncoderListing() {
  return (
    <Listing
      file="tmds_encoder.v"
      note={<a href="https://github.com/gonnzalofr/fpga-hdmi" rel="noopener">gonnzalofr/fpga-hdmi <span aria-hidden="true">↗</span></a>}
      panes={[
        { id: 'rtl-1', label: 'output register, then stage 1', code: register },
        { id: 'rtl-2', label: 'stage 2, in the same block', code: balance },
      ]}
      caption="The register and both stages as they are in the repository, re-indented for this page and otherwise unchanged."
    />
  );
}
