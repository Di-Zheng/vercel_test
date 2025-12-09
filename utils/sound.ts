import * as Tone from 'tone';

let sounds: {
  place: Tone.Synth;
  error: Tone.Synth;
  click: Tone.MembraneSynth;
  win: Tone.PolySynth;
} | null = null;

export const initAudio = async () => {
  if (sounds) return;
  
  await Tone.start();
  
  sounds = {
    place: new Tone.Synth({ 
      oscillator: { type: 'sine' }, 
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 1 } 
    }).toDestination(),
    error: new Tone.Synth({ 
      oscillator: { type: 'square' }, 
      envelope: { attack: 0.01, decay: 0.2, sustain: 0, release: 0.2 } 
    }).toDestination(),
    click: new Tone.MembraneSynth({ 
      pitchDecay: 0.008, 
      octaves: 2, 
      envelope: { attack: 0.0006, decay: 0.2, sustain: 0 } 
    }).toDestination(),
    win: new Tone.PolySynth(Tone.Synth, { 
      envelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 1 } 
    }).toDestination()
  };
};

export const playSound = (type: 'place' | 'error' | 'click' | 'win') => {
  if (!sounds) return;
  try {
    switch (type) {
      case 'place': sounds.place.triggerAttackRelease('C5', '8n'); break;
      case 'error': sounds.error.triggerAttackRelease('F#2', '8n'); break;
      case 'click': sounds.click.triggerAttackRelease('C2', '8n', Tone.now()); break;
      case 'win': sounds.win.triggerAttackRelease(['C4', 'E4', 'G4', 'C5'], '8n'); break;
    }
  } catch (e) {
    console.error("Audio error", e);
  }
};