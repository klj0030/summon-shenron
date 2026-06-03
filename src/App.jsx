import { useEffect, useMemo, useRef, useState } from 'react';

const STORAGE_KEY = 'shenron_wishes_v7';

const audio = {
  goku: [
    { text: 'This sounds awesome!', src: '/assets/audio/goku/goku-awesome.mp3' },
    { text: "That's a great choice!", src: '/assets/audio/goku/goku-good-choice.mp3' },
    { text: "I'm getting hungry already!", src: '/assets/audio/goku/goku-hungry.mp3' },
    { text: 'This wish is gonna be legendary!', src: '/assets/audio/goku/goku-legendary.mp3' },
    { text: "Wow! This is going to be amazing!", src: '/assets/audio/goku/goku-lets-do-it.mp3' },
  ],
  vegeta: [
    { text: "Hmph. That's your choice?", src: '/assets/audio/vegeta/vegeta-choice.mp3' },
    { text: 'Kakarot would have finished already.', src: '/assets/audio/vegeta/vegeta-kakarot.mp3' },
    { text: 'Pathetic.', src: '/assets/audio/vegeta/vegeta-pathetic.mp3' },
    { text: 'At least make a respectable wish.', src: '/assets/audio/vegeta/vegeta-respectable.mp3' },
    { text: "Finally. A warrior's wish.", src: '/assets/audio/vegeta/vegeta-warrior.mp3' },
    { text: 'Choose something worthy of a Saiyan.', src: '/assets/audio/vegeta/vegeta-worthy.mp3' },
  ],
  beerus: '/assets/audio/beerus/beerus-dessert.mp3',
  shenronIntro: '/assets/audio/shenron/shenron-intro-state-wish.mp3',
  shenronGranted: '/assets/audio/shenron/shenron-wish-granted.mp3',
  shenronGoodbye: '/assets/audio/shenron/shenron-goodbye.mp3',
  shenronLegendary: '/assets/audio/shenron/shenron-legendary.mp3',
  shenronSecret: '/assets/audio/shenron/shenron-secret.mp3',
  effects: {
    final: '/assets/audio/effects/dragonball-final.mp3',
    powerup: '/assets/audio/effects/powerup.mp3',
    summon: '/assets/audio/effects/summon-shenron.mp3',
    ultra: '/assets/audio/effects/ultra-instinct.mp3',
  },
  narrator: {
    intro: '/assets/audio/narrator/narrator-intro.mp3',
    acquired: '/assets/audio/narrator/narrator-dragonball-aquired.mp3',
    finalBall: '/assets/audio/narrator/narrator-final-dragonball.mp3',
    awaken: '/assets/audio/narrator/narrator-shenron-awaken.mp3',
    wishScroll: '/assets/audio/narrator/narrator-wish-scroll.mp3',
  },
};

const images = {
  Goku: '/assets/characters/goku.png',
  Vegeta: '/assets/characters/vegeta.png',
  Beerus: '/assets/characters/beerus.png',
  Shenron: '/assets/characters/shenron-transparent.png',
};

const dragonBallStars = {
  1: ['★'],
  2: ['★', '★'],
  3: ['★', '★', '★'],
  4: ['★', '★', '★', '★'],
  5: ['★', '★', '★', '★', '★'],
  6: ['★', '★', '★', '★', '★', '★'],
  7: ['★', '★', '★', '★', '★', '★', '★'],
};

const steps = [
  {
    key: 'food',
    ball: 1,
    title: 'Food Wish',
    prompt: 'What food do you wish for?',
    options: ['Hibachi', 'Sushi', 'Wings', 'Steakhouse', 'Mexican', 'Surprise Me'],
  },
  {
    key: 'adventure',
    ball: 2,
    title: 'Adventure Wish',
    prompt: 'What adventure do you wish for?',
    options: ['Bowling', 'Arcade', 'Topgolf', 'Movies', 'Mini Golf', 'Railroad Park', 'Botanical Gardens', 'Surprise Mission'],
  },
  {
    key: 'reward',
    ball: 3,
    title: 'Reward Wish',
    prompt: 'What sweet reward do you wish for?',
    options: ['Ice Cream', 'Cheesecake', 'Cookies', 'Boba', 'Skip Dessert'],
  },
  {
    key: 'time',
    ball: 4,
    title: 'Time Chamber',
    prompt: 'When shall your wish be granted?',
    options: ['Friday Afternoon', 'Friday Night', 'Saturday Morning', 'Saturday Afternoon', 'Saturday Night', 'Sunday Morning', 'Sunday Afternoon', 'Next Weekend'],
  },
  {
    key: 'energy',
    ball: 5,
    title: 'Energy Wish',
    prompt: 'What is the energy of this wish?',
    options: ['Chill', 'Competitive', 'Spontaneous', 'Legendary'],
  },
  {
    key: 'power',
    ball: 6,
    title: 'Saiyan Power',
    prompt: 'Choose your power level.',
    options: ['Human', 'Saiyan', 'Super Saiyan', 'Super Saiyan Blue', 'Ultra Instinct'],
  },
  {
    key: 'confirm',
    ball: 7,
    title: 'Final Dragon Ball',
    prompt: 'Are you prepared to summon Shenron?',
    options: ['Summon Shenron'],
  },
];

const bonusObjectives = [
  'Take one picture together.',
  'Try something neither of you has had before.',
  'Winner chooses the next adventure.',
  'No phones for 30 minutes.',
  'Ask one question you have never asked before.',
  'Let the other person choose dessert.',
  'Order one surprise item.',
  'Give the night a rating out of 9000.',
];

function getSavedWishes() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function App() {
  const [screen, setScreen] = useState('intro');
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [wish, setWish] = useState(null);
  const [quote, setQuote] = useState(null);
  const [voiceOn, setVoiceOn] = useState(true);
  const [shenronTaps, setShenronTaps] = useState(0);
  const [isBusy, setIsBusy] = useState(false);
  const [ultraMode, setUltraMode] = useState(false);
  const [shenronLoaded, setShenronLoaded] = useState(false);

  const currentAudioRef = useRef(null);
  const audioQueueRef = useRef(Promise.resolve());
  const usedQuoteSrcsRef = useRef(new Set());

  const currentStep = steps[stepIndex];
  const wishes = useMemo(() => getSavedWishes(), [screen]);
  const collected = screen === 'intro' ? 0 : Math.min(stepIndex + 1, 7);

  useEffect(() => {
    const img = new Image();

    img.onload = () => {
      setShenronLoaded(true);
    };

    img.src = images.Shenron;
  }, []);

  const preloadShenron = () => {
    if (shenronLoaded) return;

    const img = new Image();

    img.onload = () => {
      setShenronLoaded(true);
    };

    img.src = images.Shenron;
  };

  const playAudio = (src) => {
    return new Promise((resolve) => {
      if (!src || !voiceOn) {
        resolve();
        return;
      }

      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current.currentTime = 0;
      }

      const sound = new Audio(src);
      currentAudioRef.current = sound;
      sound.volume = 0.9;

      sound.onended = () => resolve();
      sound.onerror = () => resolve();

      sound.play().catch(() => resolve());
    });
  };

  const queueAudio = async (clips = []) => {
    audioQueueRef.current = audioQueueRef.current.then(async () => {
      for (const clip of clips) {
        await playAudio(clip);
      }
    });

    return audioQueueRef.current;
  };

  const getRandomCharacterQuote = () => {
    const allQuotes = [
      ...audio.goku.map((item) => ({
        ...item,
        name: 'Goku',
        image: images.Goku,
      })),
      ...audio.vegeta.map((item) => ({
        ...item,
        name: 'Vegeta',
        image: images.Vegeta,
      })),
    ];

    let availableQuotes = allQuotes.filter(
      (item) => !usedQuoteSrcsRef.current.has(item.src)
    );

    if (availableQuotes.length === 0) {
      availableQuotes = allQuotes;
    }

    const picked =
      availableQuotes[Math.floor(Math.random() * availableQuotes.length)];

    usedQuoteSrcsRef.current.add(picked.src);

    return {
      name: picked.name,
      text: picked.text,
      image: picked.image,
      src: picked.src,
    };
  };

  const handleOption = async (option) => {
    if (isBusy) return;

    setIsBusy(true);

    const updatedAnswers = {
      ...answers,
      [currentStep.key]: option,
    };

    setAnswers(updatedAnswers);

    let selectedQuote;

    if (currentStep.key === 'power' && option === 'Ultra Instinct') {
      setUltraMode(true);
      preloadShenron();

      selectedQuote = {
        name: 'Goku',
        text: 'Wow! This is going to be amazing! Feel the power of Autonomous Ultra-Instinct!',
        image: images.Goku,
        src: '/assets/audio/goku/goku-ultra-instinct.mp3',
      };
    } else if (option === 'Skip Dessert') {
      selectedQuote = {
        name: 'Beerus',
        text: 'No dessert? Hmph, mortal, you disappoint me.',
        image: images.Beerus,
        src: audio.beerus,
      };
    } else {
      selectedQuote = getRandomCharacterQuote();
    }

    setQuote(selectedQuote);

    if (stepIndex >= 4) {
      preloadShenron();
    }

    if (currentStep.key === 'confirm') {
      const isUltra =
        updatedAnswers.energy === 'Legendary' &&
        updatedAnswers.power === 'Ultra Instinct';

      const isBeerus = updatedAnswers.reward === 'Skip Dessert';

      const finalWish = {
        id: Math.floor(1000 + Math.random() * 9000),
        ...updatedAnswers,
        bonus: bonusObjectives[Math.floor(Math.random() * bonusObjectives.length)],
        createdAt: new Date().toLocaleString(),
        powerLevel: isUltra ? 'UNMEASURABLE' : 'OVER 9000',
        ultra: isUltra,
        beerus: isBeerus,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([finalWish, ...getSavedWishes()])
      );

      setWish(finalWish);

      await queueAudio([selectedQuote.src]);
      setQuote(null);

await queueAudio([
  audio.narrator.finalBall,
  audio.effects.final,
  audio.effects.summon,
  audio.narrator.awaken,
]);

setScreen('shenronReveal');

await queueAudio([
  audio.shenronIntro,
]);

      setScreen('summon');

      await queueAudio([
        audio.narrator.wishScroll,
        isUltra ? audio.shenronLegendary : audio.shenronGranted,
      ]);

      setIsBusy(false);
      return;
    }

    await queueAudio([selectedQuote.src]);

    if (currentStep.key === 'power' && option === 'Ultra Instinct') {
      await queueAudio([audio.effects.ultra]);
    }

    setQuote(null);

    await queueAudio([
      audio.narrator.acquired,
      audio.effects.powerup,
    ]);

    setStepIndex((prevIndex) => prevIndex + 1);
    setIsBusy(false);
  };

  const beginHunt = async () => {
    if (isBusy) return;

    setIsBusy(true);
    await queueAudio([audio.narrator.intro, audio.effects.final]);
    setScreen('builder');
    setIsBusy(false);
  };

  const restart = () => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.currentTime = 0;
    }

    usedQuoteSrcsRef.current.clear();

    setScreen('intro');
    setStepIndex(0);
    setAnswers({});
    setWish(null);
    setQuote(null);
    setShenronTaps(0);
    setIsBusy(false);
    setUltraMode(false);
  };

  const handleShenronTap = async () => {
    const nextTap = shenronTaps + 1;
    setShenronTaps(nextTap);

    if (nextTap === 7 && wish) {
      const secretWish = {
        ...wish,
        bonus: 'SECRET WISH UNLOCKED: Take a random side quest together.',
        powerLevel: 'GOD OF DESTRUCTION',
      };

      setWish(secretWish);
      await queueAudio([audio.shenronSecret]);
    }
  };

  if (screen === 'shenronReveal' && wish) {
    return (
      <main className={`app summon shenron-reveal-screen ${wish.ultra ? 'ultra-mode ultra-instinct-active' : ''}`}>
        <section className="card reveal-card shenron-only-card">
          <div className="lightning"></div>

          <div className="summon-aura">
            {shenronLoaded && (
              <img
                src={images.Shenron}
                alt="Shenron"
                className="shenron-img"
              />
            )}
          </div>

          <h1>THE ETERNAL DRAGON AWAKENS</h1>
          <p className="summoning-subtitle">You have gathered all seven Dragon Balls...</p>
          <p className="summoning-subtitle">State your wish.</p>
        </section>
      </main>
    );
  }

  if (screen === 'archive') {
    return (
      <main className={`app ${ultraMode ? 'ultra-instinct-active' : ''}`}>
        <section className="card">
          <h1>🐉 Shenron&apos;s Archive</h1>
          <p>The Eternal Dragon remembers all wishes.</p>

          {wishes.length === 0 && <p>No wishes saved yet.</p>}

          <div className="archive">
            {wishes.map((savedWish) => (
              <div className="scroll-card small" key={savedWish.id}>
                <h3>Wish #{savedWish.id}</h3>
                <p><b>Food:</b> {savedWish.food}</p>
                <p><b>Adventure:</b> {savedWish.adventure}</p>
                <p><b>Reward:</b> {savedWish.reward}</p>
                <p><b>Time:</b> {savedWish.time}</p>
                <p><b>Energy:</b> {savedWish.energy}</p>
                <p><b>Power:</b> {savedWish.power}</p>
                <p><b>Bonus:</b> {savedWish.bonus}</p>
                <p className="tiny">{savedWish.createdAt}</p>
              </div>
            ))}
          </div>

          <button type="button" className="secondary-btn" onClick={() => setScreen('intro')}>
            Return Home
          </button>
        </section>
      </main>
    );
  }

  if (screen === 'summon' && wish) {
    return (
      <main className={`app summon ${wish.ultra ? 'ultra-mode ultra-instinct-active' : ''}`}>
        <section className="card reveal-card">
          <div className="lightning"></div>

          <button type="button" className="shenron-btn" onClick={handleShenronTap}>
            {shenronLoaded && (
              <img
                src={images.Shenron}
                alt="Shenron"
                className="shenron-img"
              />
            )}
          </button>

          <h1>SHENRON HAS SPOKEN</h1>

          {wish.ultra && (
            <p className="easter">This is no ordinary wish... Power Level: UNMEASURABLE.</p>
          )}

          {wish.beerus && (
            <div className="quote beerus">
              <img src={images.Beerus} alt="Beerus" className="character-img" />
              <div><b>Beerus:</b> “No dessert? Mortal, you disappoint me.”</div>
            </div>
          )}

          <div className="scroll-card">
  <div className="scroll-content">
    <div className="scroll-top-copy">
      <h2>ETERNAL DRAGON DECREE</h2>

      <p className="decree-text">
        By the power of the Seven Dragon Balls,
        this wish has been granted by the Eternal Dragon.
      </p>
    </div>

    <div className="scroll-details">
      <h3>Wish #{wish.id}</h3>
      <p>🍜 <b>Food:</b> {wish.food}</p>
      <p>🎳 <b>Adventure:</b> {wish.adventure}</p>
      <p>🍰 <b>Reward:</b> {wish.reward}</p>
      <p>⏳ <b>Time:</b> {wish.time}</p>
      <p>⚡ <b>Energy:</b> {wish.energy}</p>
      <p>🔥 <b>Power:</b> {wish.power}</p>
      <p>⭐ <b>Bonus Quest:</b> {wish.bonus}</p>
    </div>

    <div className="scroll-bottom-copy">
      <h3>⚡ POWER LEVEL: {wish.powerLevel}</h3>
      <h3>🔒 DECREE STATUS: LOCKED IN</h3>
    </div>
  </div>
</div>

          <button
  type="button"
  className="primary-btn"
  onClick={async () => {
    if (isBusy) return;
    setIsBusy(true);
    await queueAudio([audio.shenronGoodbye]);
    setScreen('final');
    setIsBusy(false);
  }}
>
  {isBusy ? 'Granting Wish...' : '✨ Make It Happen'}
</button>

<button
  type="button"
  className="secondary-btn"
  onClick={() => {
    window.location.href =
      `sms:+12562395679?&body=${encodeURIComponent(
`🐉 My Shenron Wish

Food: ${wish.food}
Adventure: ${wish.adventure}
Reward: ${wish.reward}
Time: ${wish.time}
Energy: ${wish.energy}
Power: ${wish.power}
Bonus Quest: ${wish.bonus}

Power Level: ${wish.powerLevel}`
      )}`;
  }}
>
  📱 Send My Wish
</button>

<button
  type="button"
  className="secondary-btn"
  onClick={restart}
>
  Summon Shenron Again
</button>
        </section>
      </main>
    );
  }

  if (screen === 'final') {
    return (
      <main className={`app final ${ultraMode ? 'ultra-instinct-active' : ''}`}>
        <section className="card reveal-card">
          <h1>🌟 WISH GRANTED</h1>
          <p>The Dragon Balls have scattered across Earth once more...</p>
          <p>The rest of this adventure is up to you.</p>
          <h2>Go create a legendary memory.</h2>

          <button type="button" className="primary-btn" onClick={() => setScreen('archive')}>
            Open Archive
          </button>

          <button type="button" className="secondary-btn" onClick={restart}>
            Start Over
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className={`app ${ultraMode ? 'ultra-instinct-active' : ''}`}>
      {stepIndex >= 5 && shenronLoaded && (
  <img
    src={images.Shenron}
    alt=""
    className="shenron-preload-render"
    aria-hidden="true"
  />
)}
      <button type="button" className="voice-toggle" onClick={() => setVoiceOn(!voiceOn)}>
        {voiceOn ? '🔊 Voice On' : '🔇 Voice Off'}
      </button>

      <button type="button" className="archive-btn" onClick={() => setScreen('archive')}>
        Archive
      </button>

      <section className="card">
        <div className="dragon-tracker">
          {[1, 2, 3, 4, 5, 6, 7].map((ball) => (
            <span key={ball} className={`dragon-ball ${ball <= collected ? 'active' : ''}`}>
              <span className="dragon-stars">
                {dragonBallStars[ball].map((star, index) => (
                  <span key={index}>{star}</span>
                ))}
              </span>
            </span>
          ))}
        </div>

        {screen === 'intro' ? (
          <>
            <h1>🐉 Summon Shenron</h1>
            <p>Gather all seven Dragon Balls. Build your wish. Let Shenron grant the next adventure.</p>

            <button type="button" className="primary-btn" onClick={beginHunt}>
              {isBusy ? 'Starting...' : 'Begin The Hunt'}
            </button>
          </>
        ) : (
          <>
            <p className="step-label">Dragon Ball #{currentStep.ball}</p>
            <h1>{currentStep.title}</h1>
            <p>{currentStep.prompt}</p>

            {quote && (
              <div className={`quote ${quote.name.toLowerCase()}`}>
                <img src={quote.image} alt={quote.name} className="character-img" />
                <div>
                  <b>{quote.name}:</b> “{quote.text}”
                </div>
              </div>
            )}

            <div className="options">
              {currentStep.options.map((option) => (
                <button
                  type="button"
                  className="option-btn"
                  key={option}
                  disabled={isBusy}
                  onClick={() => handleOption(option)}
                >
                  {isBusy ? 'Processing...' : option}
                </button>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default App;