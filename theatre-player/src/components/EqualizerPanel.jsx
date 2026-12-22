import { useEffect, useRef, useState } from "react";

function applyEqualizerPreset(mode, { bass, vocal, treble, delay, feedback, leftDelay, rightDelay }) {
  if (!bass || !vocal || !treble) return;

  bass.gain.value = 0;
  vocal.gain.value = 0;
  treble.gain.value = 0;

  if (delay) delay.delayTime.value = 0;
  if (feedback) feedback.gain.value = 0;

  switch (mode) {
    case "surround":
      bass.gain.value = 4;
      vocal.gain.value = 2;
      treble.gain.value = 3;
      if (leftDelay) leftDelay.delayTime.value = 0.020;
      if (rightDelay) rightDelay.delayTime.value = 0.040;
      break;
    case "theatre":
      bass.gain.value = 2;
      vocal.gain.value = 3;
      treble.gain.value = 2;
      if (leftDelay) leftDelay.delayTime.value = 0.025;
      if (rightDelay) rightDelay.delayTime.value = 0.050;
      break;
    case "cinema":
      bass.gain.value = 2;
      vocal.gain.value = 3;
      treble.gain.value = 2;
      if (leftDelay) leftDelay.delayTime.value = 0.035;
      if (rightDelay) rightDelay.delayTime.value = 0.070;
      break;
    case "music":
      bass.gain.value = 2;
      vocal.gain.value = 2;
      treble.gain.value = 2;
      break;
    case "night":
      bass.gain.value = 1;
      vocal.gain.value = 3;
      treble.gain.value = 0;
      break;
    case "vocal":
      bass.gain.value = -1;
      vocal.gain.value = 3;
      treble.gain.value = 2;
      break;
    case "party":
      bass.gain.value = 4;
      vocal.gain.value = 1;
      treble.gain.value = 3;
      break;
    case "podcast":
      bass.gain.value = 0;
      vocal.gain.value = 3;
      treble.gain.value = 1;
      break;
    case "bass-boost":
      bass.gain.value = 5;
      vocal.gain.value = -1;
      treble.gain.value = 0;
      break;
    default:
      return;
  }

}

function configureAnalyser(analyser, smoothingTimeConstant = 0.85) {
  analyser.fftSize = 128;
  analyser.smoothingTimeConstant = smoothingTimeConstant;
}

function EqualizerPanel({ bass, vocal, treble, analyser, delay, feedback, leftDelay, rightDelay, currentFile, playPrevious, playPause, playNext, playing, progress, seek, volume, setVolume, audioBoostDb, setAudioBoostDb, fullscreen }) {
  const canvasRef = useRef(null);
  const [activeMode, setActiveMode] = useState("surround");
  const [visualizerStyle, setVisualizerStyle] = useState("classic");

  const preset = (mode) => {
    setActiveMode(mode);
    applyEqualizerPreset(mode, { bass, vocal, treble, delay, feedback, leftDelay, rightDelay });
  };

  useEffect(() => {
    if (bass && vocal && treble) {
      applyEqualizerPreset("surround", { bass, vocal, treble, delay, feedback, leftDelay, rightDelay });
    }
  }, [bass, vocal, treble, delay, feedback, leftDelay, rightDelay]);

  // Animation/visualizer loop
  useEffect(() => {
    if (!analyser) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    configureAnalyser(
      analyser,
      visualizerStyle === "neon" || visualizerStyle === "fireworks"
        ? 0.35
        : visualizerStyle === "spectrum" ? 0.55 : 0.08
    );
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const neonLevels = new Float32Array(48);
    const spectrumLevels = new Float32Array(100);
    const classicLevels = new Float32Array(bufferLength);
    const classicBarWeights = new Float32Array(bufferLength);
    const classicBarHeights = new Float32Array(bufferLength);
    const fireParticles = [];
    const barFireParticles = [];
    const rockets = [];
    const fireworksSparks = [];
    let previousEnergy = 0;
    let lastLaunchTime = 0;
    let animationId;

    const draw = () => {
      animationId = requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (visualizerStyle === "neon") {
        const columns = neonLevels.length;
        const gap = 1.5;
        const barWidth = canvas.width / columns - gap;
        const bottom = canvas.height - 8;
        const peakLevel = Math.max(0.001, ...neonLevels);
        const time = performance.now() / 1000;
        const danceCycle = Math.floor(time);
        const danceStyle = danceCycle % 3;
        const previousStyle = (danceStyle + 2) % 3;
        const transitionProgress = Math.min(1, (time - danceCycle) / 0.18);
        const transition = transitionProgress * transitionProgress * (3 - 2 * transitionProgress);
        const motionForStyle = (style, column) => {
          if (style === 0) {
            return (Math.sin(time * 4.5 + column * 2.4) + 1) / 2;
          }
          if (style === 1) {
            return (Math.sin((column / columns) * Math.PI * 4 - time * 3.2) + 1) / 2;
          }
          return (
            Math.sin(time * 4.1 + (column % 2) * Math.PI + Math.floor(column / 2) * 0.45) + 1
          ) / 2;
        };

        for (let column = 0; column < columns; column++) {
          const bin = Math.floor((column / columns) * bufferLength);
          const target = dataArray[bin] / 255;
          neonLevels[column] += (target - neonLevels[column]) *
            (target > neonLevels[column] ? 0.72 : 0.38);
          const audioLevel = Math.min(1, neonLevels[column] / peakLevel);
          const previousMotion = motionForStyle(previousStyle, column);
          const currentMotion = motionForStyle(danceStyle, column);
          const motion = previousMotion + (currentMotion - previousMotion) * transition;
          const normalizedLevel = Math.min(1, 0.12 + audioLevel * 0.28 + motion * 0.6);
          const barHeight = Math.min(
            bottom - 2,
            canvas.height * (0.06 + Math.sqrt(normalizedLevel) * 0.82)
          );
          const x = column * (barWidth + gap);
          const y = bottom - barHeight;
          const hue = (column / columns) * 360;
          const gradient = ctx.createLinearGradient(0, y, 0, bottom);
          gradient.addColorStop(0, `hsl(${hue}, 100%, 78%)`);
          gradient.addColorStop(0.48, `hsl(${(hue + 18) % 360}, 95%, 58%)`);
          gradient.addColorStop(1, `hsl(${(hue + 35) % 360}, 92%, 34%)`);

          ctx.beginPath();
          ctx.roundRect(x, y, barWidth, barHeight, Math.min(5, barWidth / 2));
          ctx.fillStyle = gradient;
          ctx.shadowColor = `hsl(${hue}, 100%, 65%)`;
          ctx.shadowBlur = 7 + neonLevels[column] * 16;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "rgba(3, 5, 15, 0.92)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.shadowBlur = 0;
        return;
      }

      if (visualizerStyle === "fireworks") {
        const now = performance.now();
        let totalEnergy = 0;
        for (const value of dataArray) totalEnergy += value;
        const energy = totalEnergy / (bufferLength * 255);
        const beatDetected = energy > 0.08 && energy > previousEnergy * 1.12;
        const timedLaunch = now - lastLaunchTime > 950;

        if ((beatDetected && now - lastLaunchTime > 260) || timedLaunch) {
          const launchCount = Math.min(timedLaunch ? 7 : 2, 7 - rockets.length);
          for (let launch = 0; launch < launchCount; launch++) {
            rockets.push({
              x: canvas.width * ((launch + 1) / (launchCount + 1)) + (Math.random() - 0.5) * 36,
              y: canvas.height - 2,
              targetY: canvas.height * (0.3 + Math.random() * 0.28),
              velocity: -(2.4 + energy * 3),
              hue: Math.random() * 360,
            });
          }
          lastLaunchTime = now;
        }
        previousEnergy = energy;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        for (let index = rockets.length - 1; index >= 0; index--) {
          const rocket = rockets[index];
          rocket.y += rocket.velocity;

          ctx.strokeStyle = `hsl(${rocket.hue}, 100%, 75%)`;
          ctx.shadowColor = `hsl(${rocket.hue}, 100%, 65%)`;
          ctx.shadowBlur = 8;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(rocket.x, rocket.y - 14);
          ctx.lineTo(rocket.x, rocket.y + 5);
          ctx.stroke();
          ctx.fillStyle = `hsl(${rocket.hue}, 100%, 82%)`;
          ctx.beginPath();
          ctx.arc(rocket.x, rocket.y, 3.5, 0, Math.PI * 2);
          ctx.fill();

          if (rocket.y <= rocket.targetY) {
            const sparkCount = 72 + Math.round(energy * 48);
            for (let spark = 0; spark < sparkCount; spark++) {
              const angle = (Math.PI * 2 * spark) / sparkCount + Math.random() * 0.12;
              const speed = 4 + Math.random() * (9 + energy * 4);
              fireworksSparks.push({
                x: rocket.x,
                y: rocket.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 0.7 + Math.random() * 0.3,
                decay: 0.01 + Math.random() * 0.01,
                size: 5 + Math.random() * 5,
                hue: (rocket.hue + Math.random() * 50 - 25 + 360) % 360,
              });
            }
            rockets.splice(index, 1);
          }
        }

        for (let index = fireworksSparks.length - 1; index >= 0; index--) {
          const spark = fireworksSparks[index];
          spark.x += spark.vx;
          spark.y += spark.vy;
          spark.vx *= 0.985;
          spark.vy = spark.vy * 0.985 + 0.025;
          spark.life -= spark.decay;

          if (spark.life <= 0) {
            fireworksSparks.splice(index, 1);
            continue;
          }

          ctx.globalAlpha = spark.life;
          ctx.fillStyle = `hsl(${spark.hue}, 100%, 62%)`;
          ctx.shadowColor = `hsl(${spark.hue}, 100%, 60%)`;
          ctx.shadowBlur = 16;
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, spark.size * spark.life, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        return;
      }

      if (visualizerStyle === "spectrum") {
        const columns = spectrumLevels.length;
        const slotWidth = canvas.width / columns;
        const barWidth = slotWidth - 1;
        const bottom = canvas.height - 2;

        for (let column = 0; column < columns; column++) {
          const bin = Math.floor((column / columns) * bufferLength);
          const target = dataArray[bin] / 255;
          spectrumLevels[column] += (target - spectrumLevels[column]) *
            (target > spectrumLevels[column] ? 0.7 : 0.3);
        }

        const peakLevel = Math.max(0.001, ...spectrumLevels);
        const time = performance.now() / 1000;
        for (let column = 0; column < columns; column++) {
          const audioLevel = spectrumLevels[column] / peakLevel;
          const pulse = (Math.sin(time * (4 + (column % 7) * 0.45) + column * 2.4) + 1) / 2;
          const normalizedLevel = Math.min(1, audioLevel * 0.35 + pulse * 0.65);
          const barHeight = canvas.height * (0.5 + normalizedLevel * 0.36);

          ctx.fillStyle = `hsl(${column * 3.6}, 90%, 55%)`;
          ctx.fillRect(column * slotWidth, bottom - barHeight, barWidth, barHeight);
        }

        return;
      }

      const barWidth = (canvas.width / bufferLength) * 2.0;
      const visibleBarCount = Math.ceil(canvas.width / (barWidth + 1));
      const colorShift = Math.floor(performance.now() / 1000) * 45;
      const minBarHeight = canvas.height * 0.4;
      const maxBarHeight = canvas.height * 0.9;

      for (let i = 0; i < bufferLength; i++) {
        const target = dataArray[i] / 255;
        classicLevels[i] += (target - classicLevels[i]) *
          (target > classicLevels[i] ? 0.98 : 0.92);
        const heightScale = i < 4 ? 1 : 1.15;
        const endBarScale = i >= visibleBarCount - 10 ? 1.1 : 1;
        classicBarWeights[i] =
          classicLevels[i] *
          heightScale *
          endBarScale *
          (i < 6 ? 0.9 : 1) *
          (i < 5 ? 1 : 1.15);
      }

      const peakBarWeight = Math.max(
        0.001,
        ...classicBarWeights.subarray(0, visibleBarCount)
      );
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const normalizedHeight = Math.min(1, classicBarWeights[i] / peakBarWeight);
        const barHeight =
          minBarHeight + normalizedHeight * (maxBarHeight - minBarHeight);
        const barTop = canvas.height - barHeight;
        const barColor = `hsl(${(i * (360 / bufferLength) + colorShift) % 360}, 90%, 32%)`;
        classicBarHeights[i] = barHeight;

        ctx.fillStyle = barColor;
        ctx.fillRect(x, barTop, barWidth, barHeight);

        if (x < canvas.width && Math.random() < 0.06) {
          barFireParticles.push({
            barIndex: i,
            x: x + 2 + Math.random() * (barWidth - 4),
            y: canvas.height - 2,
            speed: Math.max(0.7, barHeight / (24 + Math.random() * 12)),
            life: 1,
            size: 0.8 + Math.random() * 0.8,
            hue: 18 + Math.random() * 42,
            sparkling: false,
          });
        }

        x += barWidth + 1;
      }

      for (const fromRight of [false, true]) {
        if (Math.random() < 0.45) {
          fireParticles.push({
            x: fromRight ? canvas.width - Math.random() * 18 : Math.random() * 18,
            y: canvas.height - 3,
            vx: (fromRight ? -1 : 1) * Math.random() * 0.7,
            vy: -(0.8 + Math.random() * 1.5),
            life: 0.65 + Math.random() * 0.35,
            size: 0.5 + Math.random() * 0.6,
            hue: 18 + Math.random() * 42,
          });
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let index = fireParticles.length - 1; index >= 0; index--) {
        const particle = fireParticles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.98;
        particle.vy -= 0.015;
        particle.life -= 0.018;

        if (particle.life <= 0) {
          fireParticles.splice(index, 1);
          continue;
        }

        ctx.globalAlpha = particle.life;
        ctx.fillStyle = `hsl(${particle.hue}, 100%, 58%)`;
        ctx.shadowColor = `hsl(${particle.hue}, 100%, 50%)`;
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let index = barFireParticles.length - 1; index >= 0; index--) {
        const particle = barFireParticles[index];
        const barTop = canvas.height - classicBarHeights[particle.barIndex];
        if (!particle.sparkling) {
          particle.y -= particle.speed;
          if (particle.y <= barTop) {
            particle.y = barTop;
            particle.sparkling = true;
          }
        }
        particle.life -= particle.sparkling ? 0.07 : 0.014;

        if (particle.life <= 0) {
          barFireParticles.splice(index, 1);
          continue;
        }

        ctx.globalAlpha = particle.life;
        ctx.fillStyle = `hsl(${particle.hue}, 100%, 62%)`;
        ctx.shadowColor = `hsl(${particle.hue}, 100%, 60%)`;
        ctx.shadowBlur = particle.sparkling ? 7 : 4;
        if (particle.sparkling) {
          const flare = particle.size * (1.2 - particle.life * 0.4);
          ctx.strokeStyle = `hsla(${particle.hue}, 100%, 86%, ${particle.life})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particle.x - flare, particle.y);
          ctx.lineTo(particle.x + flare, particle.y);
          ctx.moveTo(particle.x, particle.y - flare);
          ctx.lineTo(particle.x, particle.y + flare);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [analyser, visualizerStyle]);
    
  return (
    <div className="equalizer-wrapper">

      <div className="visualizer-mode-controls" role="group" aria-label="Visualizer style">
        <button
          type="button"
          className={visualizerStyle === "classic" ? "active-visualizer-mode" : ""}
          aria-pressed={visualizerStyle === "classic"}
          onClick={() => setVisualizerStyle("classic")}
        >
          Classic Bars
        </button>
        <button
          type="button"
          className={visualizerStyle === "neon" ? "active-visualizer-mode" : ""}
          aria-pressed={visualizerStyle === "neon"}
          onClick={() => setVisualizerStyle("neon")}
        >
          Neon Bars
        </button>
        <button
          type="button"
          className={visualizerStyle === "spectrum" ? "active-visualizer-mode" : ""}
          aria-pressed={visualizerStyle === "spectrum"}
          onClick={() => setVisualizerStyle("spectrum")}
        >
          100 Color Bars
        </button>
        <button
          type="button"
          className={visualizerStyle === "fireworks" ? "active-visualizer-mode" : ""}
          aria-pressed={visualizerStyle === "fireworks"}
          onClick={() => setVisualizerStyle("fireworks")}
        >
          Fireworks
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width="900"
        height="300"
        className={`visualizer-canvas${visualizerStyle === "neon" ? " visualizer-canvas--neon" : visualizerStyle === "fireworks" ? " visualizer-canvas--fireworks" : ""}`}
        role="img"
        aria-label={
          visualizerStyle === "neon"
            ? "Neon audio frequency bar visualizer"
            : visualizerStyle === "spectrum"
              ? "100-color solid audio frequency bar visualizer"
              : visualizerStyle === "fireworks"
                ? "Audio-reactive fireworks visualizer"
                : "Classic audio frequency bar visualizer"
        }
      />
      
      <div className="now-playing">
        🎬 Now Playing: {currentFile || "No media selected"}
      </div> 
      
      <div className="transport-controls">

        <button onClick={playPrevious}>
          ⏮ Previous
        </button>

        <button onClick={playPause}>
          {playing ? "⏸ Pause" : "▶ Play"}
        </button>

        <button onClick={playNext}>
          Next ⏭
        </button>

      </div>

      <div className="controls">

        <button onClick={playPause}>
          {playing ? "⏸" : "▶"}
        </button>

        <input
          type="range"
          min="0"
          max="100"
          value={progress}
          onChange={seek}
        />

        <div className="volume">
          🔊

          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) =>
              setVolume(parseFloat(e.target.value))
            }
          />
        </div>

        <div className="audio-boost">
          <label htmlFor="audio-boost">⚡ +{audioBoostDb} dB</label>
          <input
            id="audio-boost"
            type="range"
            min="0"
            max="12"
            step="1"
            value={audioBoostDb}
            aria-label="Audio boost"
            title={`Audio boost: +${audioBoostDb} dB`}
            onChange={(event) => setAudioBoostDb(Number(event.target.value))}
          />
        </div>

        <button onClick={fullscreen}>
          ⛶
        </button>

      </div>

      <div className="eq-panel">
        <button
          className={activeMode === "surround" ? "active-preset" : ""}
          onClick={() => preset("surround")}
        >
          Surround
        </button>
         <button
          className={activeMode === "theatre" ? "active-preset" : ""}
          onClick={() => preset("theatre")}
        >
          Theatre
        </button>
        <button
          className={activeMode === "cinema" ? "active-preset" : ""}
          onClick={() => preset("cinema")}
        >
          Cinema
        </button>
        <button
          className={activeMode === "music" ? "active-preset" : ""}
          onClick={() => preset("music")}
        >
          Music
        </button>
        <button
          className={activeMode === "night" ? "active-preset" : ""}
          onClick={() => preset("night")}
        >
          Night
        </button>
        <button
          className={activeMode === "vocal" ? "active-preset" : ""}
          onClick={() => preset("vocal")}
        >
          Vocal
        </button>
        <button
          className={activeMode === "party" ? "active-preset" : ""}
          onClick={() => preset("party")}
        >
          Party
        </button>
        <button
          className={activeMode === "podcast" ? "active-preset" : ""}
          onClick={() => preset("podcast")}
        >
          Podcast
        </button>
        <button
          className={activeMode === "bass-boost" ? "active-preset" : ""}
          onClick={() => preset("bass-boost")}
        >
          Bass Boost
        </button>
      </div>
    </div>
  );

}

export default EqualizerPanel;