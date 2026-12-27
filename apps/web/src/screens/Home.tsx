// Option B Home: Stark Gallery White Act I (Hero + Living TMDS SignalRibbon) -> Dual-Polarity Horizon
// Obsidian Hardware Spotlight (01 HDMI XSIM proof + 03 HiFi 579-part 3D PcbSculpture & studio renders) ->
// Inverse Horizon -> Act III Pure Gallery White (02 Venus + 04 Rock Your Baby & 05 Daedalus + 06 Tao Tajima Archive).
import type { ReactNode } from 'react';
import {
  ArchiveIndex, Envelope, EnvelopeLabel, GalleryChapter, GalleryHero, GalleryPair, Inline,
  MuseumPlate, ObsidianSpotlight, ScaleBar, SpecLedger, SpecStrip, SpotlightBoardStage, Status,
} from '@portfolio/ui';
import { builds, project, roboticsHackathon, team, views, when } from '@portfolio/content';
import { RybHomeDrawing, VenusHomeDrawing } from '../figures/glimpses';
import { screen } from './screen';

const archiveOrder = ['news-brief', 'counter', 'edurv', 'plotter', 'snake', 'i2c'] as const;

function Home({ ribbon, sculpture }: { ribbon?: ReactNode; sculpture?: ReactNode }) {
  const hdmi = project('hdmi-dvi-transmitter');
  const venus = project('venus-rover');
  const hifi = project('hifi-player');
  const ryb = project('rock-your-baby');

  const orderedBuilds = archiveOrder
    .map((id) => builds.find((b) => b.id === id))
    .filter((b): b is (typeof builds)[number] => Boolean(b));

  return (
    <main id="main">
      {/* Act I — Pristine #FFFFFF Stark Gallery White Hero + Living 21-strand TMDS SignalRibbon */}
      <GalleryHero
        kicker={<Inline html={views.homeKicker} />}
        line1="Systems engineered"
        line2="end to end."
        lead="Electrical engineering student at TU/e building across FPGA gateware, 4-layer PCBs, embedded C, robotics, AI, and verification software."
        primary={{ href: '#work', label: 'Explore work' }}
        secondary={{ href: 'work/hdmi-dvi-transmitter.html', label: 'HDMI case study' }}
        ribbon={ribbon}
      />

      {/* Act II — Dual-Polarity Horizon -> #0A0B0B Obsidian Hardware Spotlight -> Inverse Horizon */}
      <ObsidianSpotlight
        id="work"
        practiceKicker="00 / Practice"
        practiceLead="I build across hardware, FPGA RTL, embedded C, robotics, AI, and software — working down the full stack of a system rather than stopping at one abstraction layer."
        practiceMuted="Every build below separates what is verified from what is still on the bench."
      >
        <GalleryChapter
          id="hdmi"
          kicker={<>01 · FPGA / Verilog · <Status value={hdmi.status} /></>}
          title={hdmi.name}
          desc={<><Inline html={hdmi.band.line} /> Verified in XSIM across 10,816 symbols against an independent decoder; nothing has driven a physical monitor yet.</>}
          specs={[
            { label: 'Target', value: 'PYNQ-Z2 (Zynq-7020) · Vivado / XSIM' },
            { label: 'Verified', value: 'Timing · Pattern · TMDS encoder (7 timing counts + independent decoder)' },
            { label: 'Remaining', value: '10:1 serializer logic (port-list stub) & physical board bring-up' },
          ]}
          cta={{ href: `work/${hdmi.slug}.html`, label: 'Read HDMI case study' }}
          visual={
            <MuseumPlate
              signalDot
              head="XSIM frame dump · 640×480 inside 800×525"
              right="red = x mod 256"
              footLeft="25.175 MHz pixel clock · 4-stage pipeline"
              footRight="simulation proof"
            >
              <Envelope>
                <img src="assets/hdmi-frame-640x480.png" width="640" height="480" loading="eager" decoding="async" alt="Simulated 640 by 480 HDMI red-ramp frame dumped from XSIM, repeating from black to red every 256 pixels." />
                <EnvelopeLabel side="right">blanking 160</EnvelopeLabel>
                <EnvelopeLabel side="bottom">blanking 45 lines<span className="envelope__x"> (10 / 2 / 33)</span></EnvelopeLabel>
              </Envelope>
              <ScaleBar length={800} marks={[{ at: 0 }, { at: 256, repeat: true }, { at: 512, repeat: true }, { at: 640 }, { at: 800 }]} />
            </MuseumPlate>
          }
        />

        <GalleryChapter
          id="hifi"
          wide
          kicker="03 · 4-Layer PCB · design study · never manufactured"
          title={hifi.name}
          desc={<Inline html={hifi.band.line} />}
          cta={{ href: `work/${hifi.slug}.html`, label: 'Read HiFi case study' }}
          visual={
            <SpotlightBoardStage
              sculpture={sculpture}
              prints={[
                {
                  src: 'assets/pcb/board-34.webp',
                  width: 1500,
                  height: 900,
                  alt: 'Three-quarter studio CAD render of the matte-black four-layer HiFi player PCB with its Bluetooth module in the same black.',
                  label: 'Rev 3 · 3/4 CAD render',
                  spec: '70.9 × 50.4 mm · 579 parts',
                },
                {
                  src: 'assets/pcb/board-top.webp',
                  width: 1380,
                  height: 1020,
                  alt: 'Top orthographic studio CAD render of the Revision 3 matte-black four-layer HiFi player PCB, its Bluetooth module in the same black at the top left.',
                  label: 'Top orthographic',
                  spec: 'matte black · design only',
                },
              ]}
            />
          }
        >
          <SpecStrip items={[
            { label: 'Architecture', value: 'Bluetooth (SJR-BTM525) / underside microSD (ESP32-S3R8) → 74LVC157 MUX → I²S DAC → 3.5 mm out' },
            { label: 'Scope completed', value: 'Schematic, battery power path & 3 layout revisions (May – Oct 2026)' },
            { label: 'Candid status', value: 'Design study · never manufactured or bench-tested; firmware skeleton only' },
          ]} />
        </GalleryChapter>
      </ObsidianSpotlight>

      {/* Act III — Pure Gallery White Chapters & Tao Tajima Archive */}
      <div className="gwhite">
        <div className="wrap">
          <GalleryChapter
            id="venus"
            reverse
            kicker="02 · Embedded C / Python · complete · TU/e 5EID0 Group 10"
            title={venus.name}
            desc={<><Inline html={venus.band.line} /> Part of an eight-contributor TU/e 5EID0 Group 10 project: I wrote the consolidated <span className="mono">main.c</span> autopilot and Python MQTT mission-control relay, logger, and live map; teammates wrote the VL53L0X distance and TCS3200 color sensor libraries.</>}
            specs={[
              { label: 'Confirm rule', value: 'robotv3 6-read burst vote: ≥2 of 6 ToF reads within 5 cm' },
              { label: 'Color read', value: 'TCS3200 frequency averaged across 20 reads' },
              { label: 'Coordination', value: '2 rovers · 12 cm dedup · stop at 6 cubes · Group 10 (8 contributors)' },
            ]}
            cta={{ href: `work/${venus.slug}.html`, label: 'Read Venus case study' }}
            visual={
              <MuseumPlate
                matGround="plate"
                head="Elevation & 4-state autopilot"
                right="VL53L0X ×3 · MQTT dual-rover"
                footLeft="UART0 → ESP32-C3 → MQTT → Python live map"
                footRight="TU/e 5EID0 · Group 10"
              >
                <VenusHomeDrawing />
              </MuseumPlate>
            }
          />
        </div>

        <GalleryPair
          left={{
            kicker: '04 · Embedded C / libpynq · complete · TU/e 5EWC0',
            title: ryb.name,
            desc: <><Inline html={ryb.band.line} /> Heartbeat runs an adaptive exponential filter; crying computes RMS with noise-floor subtraction across three pthreads; the actuator drives two PWM channels.</>,
            body: (
              <MuseumPlate matGround="plate" head="4-board UART system" right="PYNQ-Z2 ×4" footLeft="byte protocol between subsystems" footRight="first-year project">
                <RybHomeDrawing />
              </MuseumPlate>
            ),
            cta: { href: `work/${ryb.slug}.html`, label: 'Read Rock Your Baby case study' },
          }}
          right={{
            kicker: `05 · Solar autonomous aircraft · ${when(team.dates)}`,
            title: team.name,
            desc: <><Inline html={team.line} /> Built within TU/e’s 39-student Electrical / Embedded Systems department during the Lapyx 4 build and spring rebuild.</>,
            body: <SpecLedger items={team.aircraft.map((f) => ({ label: f.label, value: <Inline html={f.value} /> }))} />,
            cta: { href: team.path, label: 'Read Daedalus notes' },
          }}
        />

        <ArchiveIndex
          id="archive"
          kicker="06 / Archive"
          title="Smaller builds & coursework"
          range={`01 — ${String(orderedBuilds.length).padStart(2, '0')}`}
          items={orderedBuilds.map((b, i) => ({
            no: String(i + 1).padStart(2, '0'),
            href: `work/index.html#${b.id}`,
            name: <Inline html={b.title} />,
            stack: views.buildTag(b),
            desc: <Inline html={b.body} />,
          }))}
          note={{
            label: 'Robotics note',
            text: (
              <>
                <Inline html={roboticsHackathon.summary} />{' '}
                <Inline html={roboticsHackathon.contributions} />{' '}
                <Inline html={roboticsHackathon.evidence} />
              </>
            ),
          }}
        />
      </div>
    </main>
  );
}

export default screen(Home);
