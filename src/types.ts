export interface IMetadata {
  title?: string;
  tempo: number;
  key: string;
  scale?: string;
  time?: string;
  instrument?: string;
}

export interface ISection {
  title?: string;
  chords: IChordEntry[];
}

export interface IChordEntry {
  symbol: string;
  bars: number;
  isRest: boolean;
  lineNumber?: number;
}

export interface ISong {
  metadata: IMetadata;
  sections: ISection[];
}

export interface IParsedChord {
  note: string;
  chordType: string;
  altBass?: string;
}

export interface IScaleMarker {
  type: 'scaleMarker';
  scale: {
    noteEx: string;
    type: string;
  };
}

export interface ISectionMarker {
  type: 'sectionMarker';
  title?: string;
}

export interface IChordEvent {
  type: 'chordEvent';
  chord: {
    note: string;
    chordType: string;
    altBass?: string;
  };
  duration: string;
}

export type SongItem = IScaleMarker | ISectionMarker | IChordEvent;

export interface ISuggesterDocument {
  version: number;
  song: {
    items: SongItem[];
  };
  instrument: string;
  defaultArpeggiation: object;
  defaultHumanization: {
    timing: number;
    velocity: number;
  };
  looping: boolean;
  instrumentSound: boolean;
  metronomeSound: boolean;
  synthEffects: {
    reverbAmount: number;
    delayAmount: number;
    delayFeedback: number;
    delayDuration: string;
  };
}
