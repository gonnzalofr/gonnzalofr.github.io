// The design system's React components. Each sits beside the CSS file that styles it; styles.css imports all of
// those in cascade order. Components take props and never read @portfolio/content: pages pass the data in.
export { SiteProvider, useSite, usePublished, type Site } from './site.tsx';

export { Col, type Span } from './layout/Col.tsx';
export { Page } from './layout/Page.tsx';
export { PageHeader } from './layout/PageHeader.tsx';
export { Section } from './layout/Section.tsx';
export { Opening } from './layout/Opening.tsx';
export { HorizonBand, type HorizonSize } from './layout/HorizonBand.tsx';

export { Inline, parseInline } from './text/Inline.tsx';
export { Nb, Mono, Vh, Name, Status, type StatusValue } from './text/Marks.tsx';
export { Kicker, Deck, Prose, PullQuote } from './text/Voice.tsx';
export { Actions, Button, PrintButton, Arrow } from './text/Button.tsx';
export { EntryBody } from './text/EntryBody.tsx';
export { MetaCells, Facts, Checklist, EntryList, LinkList, type Labeled, type CheckState } from './text/Lists.tsx';

export { Figure, FigScroll, Diagram, ArrowMarker, Hatch, Photo, PhotoFigure, type Placement, type PhotoProps } from './figure/Figure.tsx';
export { Plate, Plates, Print, Drawing } from './figure/Plate.tsx';
export { Listing } from './figure/Listing.tsx';
export { Envelope, EnvelopeLabel, ScaleBar } from './figure/Envelope.tsx';

export { SiteHeader, type Current, type CaseLink } from './chrome/SiteHeader.tsx';
export { Footer } from './chrome/Footer.tsx';
export { Turn, type TurnTarget } from './chrome/Turn.tsx';

export { Hero, Statement } from './home/Hero.tsx';
export { Chapter, Pair, Half } from './home/Chapter.tsx';
export { Archive } from './home/Archive.tsx';

export { CaseHero } from './work/CaseHero.tsx';
export { ReadingDepth, Full, DepthNote } from './work/ReadingDepth.tsx';
export { Revisions, type Revision } from './work/Revisions.tsx';
export { ProjectRow } from './work/ProjectRow.tsx';
export { Curriculum, type CurriculumYear } from './work/Curriculum.tsx';

export { CvHead, CvSheet, CvBlock, CvEntries, CvRows } from './cv/CvSheet.tsx';
