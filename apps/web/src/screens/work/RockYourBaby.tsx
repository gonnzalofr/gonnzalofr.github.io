// Case Study 04 — Rock Your Baby: Stark Gallery White presentation with recessed #F5F5F5 gallery print mat
// framing the 4-board UART architecture diagram and zero-JS Short/Full reading depth.
import { DepthBanner, GalleryPlate, H2, Nb, Page, Prose, ProseBlock, PullQuote } from '@portfolio/ui';
import { project } from '@portfolio/content';
import { Subsystems } from '../../figures/rock-your-baby';
import { screen } from '../screen';
import { ProjectHeader, ProjectTurn } from './case';

const p = project('rock-your-baby');
export const slug = p.slug;

function RockYourBaby() {
  return (
    <main id="main">
      <ProjectHeader project={p}>
        <GalleryPlate head="Four-board UART architecture" meta="PYNQ-Z2 ×4 · TU/e 5EWC0">
          <Subsystems />
        </GalleryPlate>
      </ProjectHeader>

      <Page>
        <DepthBanner summary="Short mode — showing the 4-board UART architecture, core signal processing, and project status." />
        <ProseBlock>
          <H2 id="boards">Four boards, three links</H2>
          <Prose>A first-year TU/e project: a baby-monitoring cradle built as four subsystems, each on its own PYNQ-Z2, each in C on libpynq, talking over UART (Fig.&nbsp;1). The decision-making board polls the heartbeat and crying boards for their latest values, then sends a single command byte to the actuator.</Prose>
          <Prose depth="full">Splitting it that way meant each board could be developed and tested on its own, with a byte protocol between them. The lesson that stuck was about interfaces: agree the bytes first, then build.</Prose>

          <H2 id="heartbeat-crying">Heartbeat and crying</H2>
          <Prose>The heartbeat board samples an analog heart-rate signal through the ADC, filters it with an adaptive exponential filter — heavy smoothing on slow changes, almost none on fast edges — and detects beats on the rising edge. Each beat interval is converted to BPM, averaged over the last five beats, and displayed alongside a live waveform on the <Nb>240×240</Nb> TFT.</Prose>
          <Prose depth="full">Anything above <Nb>240</Nb> BPM is rejected as impossible, and the display sweeps <Nb>240</Nb> samples in about <Nb>1.5 s</Nb>. The crying board listens to a microphone through the ADC and reports loudness as RMS over a 4,000-sample window with the noise floor subtracted in the energy domain; the floor adapts only while the room is quiet so crying never trains the floor upward. Capture and calculation, sending, and display run as three separate pthreads so the sample period stays steady while the screen draws.</Prose>

          <PullQuote kicker="constraint">RMS with the noise floor subtracted, on its own capture thread.</PullQuote>

          <H2 id="decision-actuator">Decision and actuator</H2>
          <Prose>The decision-making board fuses both inputs into a single stress number and walks a <Nb>5×5</Nb> grid of rocking frequency and amplitude settings (<Nb>1 to 5</Nb>), alternating axes and keeping moves that reduce stress. The actuator decodes one command byte and drives two PWM channels over a <Nb>100,000</Nb>-tick period at <Nb>10, 20, 40, 60 or 80 %</Nb> duty cycle.</Prose>
          <Prose depth="full">Both the decision-making board and the actuator paint their current state onto their own TFT displays so the team could confirm what the cradle thought it was doing without tapping the UART.</Prose>

          <H2 id="status">Status</H2>
          <Prose>Complete: a first-year project, <Nb>2025 – 26</Nb>. Nothing on this page is a measured result; the filter, the RMS window and the duty cycles above describe what the firmware implements.</Prose>
        </ProseBlock>

        <ProjectTurn project={p} />
      </Page>
    </main>
  );
}

export default screen(RockYourBaby);
