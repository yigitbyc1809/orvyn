/* ============================================
   ORVYN — Audio Engine (Odak Sesleri & Alarmlar)
   ============================================ */

const OrvynAudio = (() => {
    'use strict';

    let _ctx = null;
    let _noiseNode = null;
    let _noiseGainNode = null;
    let _currentNoiseType = null; // 'rain', 'forest', 'white', null
    let _lfoNode = null;

    function _initContext() {
        if (!_ctx) {
            _ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (_ctx.state === 'suspended') {
            _ctx.resume();
        }
    }

    function _createNoiseBuffer() {
        const bufferSize = _ctx.sampleRate * 2;
        const buffer = _ctx.createBuffer(1, bufferSize, _ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    function startNoise(type) {
        try {
            _initContext();
            stopNoise();

            _currentNoiseType = type;
            const buffer = _createNoiseBuffer();
            
            _noiseNode = _ctx.createBufferSource();
            _noiseNode.buffer = buffer;
            _noiseNode.loop = true;

            _noiseGainNode = _ctx.createGain();
            _noiseGainNode.gain.setValueAtTime(0.0, _ctx.currentTime);
            
            if (type === 'white') {
                _noiseNode.connect(_noiseGainNode);
                _noiseGainNode.gain.linearRampToValueAtTime(0.08, _ctx.currentTime + 1.5);
            } else if (type === 'rain') {
                // Rain simulator using lowpass filtered white noise and minor modulation
                const filter = _ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(700, _ctx.currentTime);

                _noiseNode.connect(filter);
                filter.connect(_noiseGainNode);
                _noiseGainNode.gain.linearRampToValueAtTime(0.12, _ctx.currentTime + 1.5);
            } else if (type === 'forest') {
                // Forest wind simulator using bandpass filter swept by low-frequency LFO
                const filter = _ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.setValueAtTime(350, _ctx.currentTime);
                filter.Q.setValueAtTime(1.8, _ctx.currentTime);

                _lfoNode = _ctx.createOscillator();
                _lfoNode.frequency.setValueAtTime(0.15, _ctx.currentTime); // very slow sweep

                const lfoGain = _ctx.createGain();
                lfoGain.gain.setValueAtTime(180, _ctx.currentTime);

                _lfoNode.connect(lfoGain);
                lfoGain.connect(filter.frequency);
                
                _noiseNode.connect(filter);
                filter.connect(_noiseGainNode);
                
                _lfoNode.start();
                _noiseGainNode.gain.linearRampToValueAtTime(0.10, _ctx.currentTime + 1.5);
            }

            _noiseGainNode.connect(_ctx.destination);
            _noiseNode.start(0);
        } catch(e) {
            console.error('Failed to play background noise:', e);
        }
    }

    function stopNoise() {
        if (_noiseGainNode && _ctx) {
            try {
                _noiseGainNode.gain.linearRampToValueAtTime(0.0, _ctx.currentTime + 0.6);
                const prevNoise = _noiseNode;
                const prevLfo = _lfoNode;
                setTimeout(() => {
                    try { if (prevNoise) prevNoise.stop(); } catch(e){}
                    try { if (prevLfo) prevLfo.stop(); } catch(e){}
                }, 700);
            } catch(e) {
                // fallback
            }
        }
        _noiseNode = null;
        _lfoNode = null;
        _currentNoiseType = null;
    }

    function playAlarm(type) {
        try {
            _initContext();

            const osc = _ctx.createOscillator();
            const gain = _ctx.createGain();
            osc.connect(gain);
            gain.connect(_ctx.destination);

            const now = _ctx.currentTime;

            if (type === 'beep') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(880, now);
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
                osc.start(now);
                osc.stop(now + 0.6);
            } else if (type === 'bell') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1100, now);
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.35, now + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
                osc.start(now);
                osc.stop(now + 1.2);
            } else if (type === 'melody') {
                const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 arpeggio
                osc.type = 'sine';
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(0.25, now + 0.05);

                notes.forEach((freq, idx) => {
                    osc.frequency.setValueAtTime(freq, now + idx * 0.15);
                });
                gain.gain.setValueAtTime(0.25, now + 0.45);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
                osc.start(now);
                osc.stop(now + 1.1);
            }
        } catch(e) {
            console.error('Failed to play alarm sound:', e);
        }
    }

    function getCurrentNoiseType() {
        return _currentNoiseType;
    }

    return { startNoise, stopNoise, playAlarm, getCurrentNoiseType };
})();
