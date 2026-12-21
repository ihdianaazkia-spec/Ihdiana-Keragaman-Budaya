import { useCallback, useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { CollectionBookModal } from './components/CollectionBookModal';
import { CultureCardModal } from './components/CultureCardModal';
import { PauseMenuModal } from './components/PauseMenuModal';
import { RewardCelebration, RewardPopup } from './components/RewardPopup';
import { getItemsByRegion, REGION_MAP } from './data/cultureData';
import { CharSelectScreen } from './screens/CharSelectScreen';
import { EndingScreen } from './screens/EndingScreen';
import { FestivalHubScreen } from './screens/FestivalHubScreen';
import { HomeBaseScreen } from './screens/HomeBaseScreen';
import { MapScreen } from './screens/MapScreen';
import { MissionHuntScreen } from './screens/MissionHuntScreen';
import { MissionMapScreen } from './screens/MissionMapScreen';
import { MissionMatchScreen } from './screens/MissionMatchScreen';
import { QuizScreen } from './screens/QuizScreen';
import { RegionGalleryScreen } from './screens/RegionGalleryScreen';
import { TitleScreen } from './screens/TitleScreen';
import {
  AvatarId,
  CultureItem,
  MissionId,
  MusicTrackId,
  RegionId,
  SaveState,
  ScreenId,
} from './types/game';
import { sound } from './utils/audio';
import { clearSave, createInitialSave, loadSave, persistSave } from './utils/storage';

function resolveMusicTrack(screen: ScreenId, regionId: RegionId): MusicTrackId {
  if (screen === 'title' || screen === 'char_select') return 'gate';
  if (screen === 'home') return 'home';
  if (screen === 'map') return 'map';
  if (screen === 'region') {
    if (regionId === 'sumbar') return 'region_sumbar';
    if (regionId === 'jateng') return 'region_jateng';
    if (regionId === 'bali') return 'region_bali';
    if (regionId === 'papua') return 'region_papua';
    if (regionId === 'sulsel') return 'region_sulsel';
    return 'region_kaltim';
  }
  if (
    screen === 'festival' ||
    screen === 'mission_hunt' ||
    screen === 'mission_match' ||
    screen === 'mission_map'
  ) {
    return 'festival';
  }
  if (screen === 'quiz') return 'region_jateng';
  if (screen === 'ending') return 'festival';
  return 'home';
}

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<SaveState | null>(() => loadSave());
  const [save, setSave] = useState<SaveState>(() => loadSave() || createInitialSave());
  const [screen, setScreen] = useState<ScreenId>('title');
  const [activeRegionId, setActiveRegionId] = useState<RegionId>(
    () => loadSave()?.activeRegionId || 'sumbar'
  );

  const [soundEnabled, setSoundEnabled] = useState(() => sound.isEnabled());
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [bookOpen, setBookOpen] = useState(false);
  const [bookItem, setBookItem] = useState<CultureItem | null>(null);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [reward, setReward] = useState<RewardCelebration | null>(null);

  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissPortrait, setDismissPortrait] = useState(false);

  // Subscribe to persistent audio settings to keep mute icon synchronized
  useEffect(() => {
    return sound.subscribeSettings((s) => {
      setSoundEnabled(s.musicEnabled || s.sfxEnabled || s.narrationEnabled);
    });
  }, []);

  // Automatically change traditional-inspired background music per location/region
  useEffect(() => {
    sound.setMusicTrack(resolveMusicTrack(screen, activeRegionId));
  }, [screen, activeRegionId]);

  // Browser autoplay compliance: unlock audio context on first user gesture
  useEffect(() => {
    const unlockOnce = () => {
      sound.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Detect portrait mobile orientation
  useEffect(() => {
    const checkOrientation = () => {
      const portrait = window.innerHeight > window.innerWidth && window.innerWidth < 760;
      setIsPortraitMobile(portrait);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Track fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Persist save automatically whenever player has started (has name)
  useEffect(() => {
    if (save.playerName.trim().length > 0) {
      persistSave(save);
      setSavedSnapshot(save);
    }
  }, [save]);

  const navigate = useCallback((next: ScreenId) => {
    sound.stopSpeech();
    setScreen(next);
    setPauseOpen(false);
    setBookOpen(false);
    setAudioOpen(false);
    setSave((prev) => ({
      ...prev,
      lastScreen: next === 'title' || next === 'char_select' ? prev.lastScreen : next,
    }));
  }, []);

  const handleToggleSound = useCallback(() => {
    sound.unlock();
    const next = !sound.isEnabled();
    sound.setEnabled(next);
    if (next) sound.playClick();
  }, []);

  const handleOpenAudioSettings = useCallback(() => {
    sound.unlock();
    sound.playClick();
    setPauseOpen(false);
    setAudioOpen(true);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    sound.playClick();
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // ignore unsupported fullscreen
    }
  }, []);

  const handleStartNew = () => {
    sound.unlock();
    sound.playClick();
    navigate('char_select');
  };

  const handleContinue = () => {
    sound.unlock();
    sound.playUnlock();
    const loaded = loadSave();
    if (!loaded) {
      navigate('char_select');
      return;
    }
    setSave(loaded);
    if (loaded.activeRegionId) {
      setActiveRegionId(loaded.activeRegionId);
    }
    const dest: ScreenId =
      loaded.lastScreen && loaded.lastScreen !== 'title' && loaded.lastScreen !== 'char_select'
        ? loaded.lastScreen
        : 'home';
    setScreen(dest);
  };

  const handleConfirmChar = (avatar: AvatarId, name: string) => {
    sound.unlock();
    const fresh = createInitialSave();
    fresh.avatar = avatar;
    fresh.playerName = name;
    fresh.lastScreen = 'home';
    setSave(fresh);
    persistSave(fresh);
    setSavedSnapshot(fresh);
    setScreen('home');
  };

  const handleSelectRegion = (regionId: RegionId) => {
    sound.playDoor();
    setActiveRegionId(regionId);
    setSave((prev) => ({
      ...prev,
      activeRegionId: regionId,
      visitedRegions: prev.visitedRegions.includes(regionId)
        ? prev.visitedRegions
        : [...prev.visitedRegions, regionId],
      lastScreen: 'region',
    }));
    setScreen('region');
  };

  const handleDiscoverItem = useCallback((item: CultureItem) => {
    setSave((prev) => {
      if (prev.discoveredItems.includes(item.id)) return prev;
      const discoveredItems = [...prev.discoveredItems, item.id];
      const regionItems = getItemsByRegion(item.regionId);
      const regionJustCompleted =
        !prev.completedRegions.includes(item.regionId) &&
        regionItems.every((ri) => discoveredItems.includes(ri.id));

      const completedRegions = regionJustCompleted
        ? [...prev.completedRegions, item.regionId]
        : prev.completedRegions;

      const justEarnedBadge = !prev.hasBadge && completedRegions.length >= 6;

      if (justEarnedBadge) {
        setTimeout(() => {
          sound.playBadge();
          setReward({
            title: 'Lencana Penjelajah Budaya!',
            subtitle:
              'Luar biasa! Keenam wilayah Nusantara sudah selesai kamu jelajahi! Sekarang Area Festival Nusantara telah terbuka untukmu!',
            image: 'badge',
            buttonLabel: 'Keren! Ayo ke Festival',
          });
        }, 350);
      } else if (regionJustCompleted) {
        setTimeout(() => {
          sound.playUnlock();
          setReward({
            title: `Wilayah ${REGION_MAP[item.regionId].name} Selesai!`,
            subtitle:
              'Keempat kategori budaya di wilayah ini sudah kamu pelajari! Kamu mendapat bonus +50 Koin dan +1 Bintang.',
            image: 'star',
            buttonLabel: 'Lanjutkan Petualangan',
          });
        }, 350);
      }

      return {
        ...prev,
        discoveredItems,
        completedRegions,
        hasBadge: prev.hasBadge || justEarnedBadge,
        coins: prev.coins + 20 + (regionJustCompleted ? 50 : 0) + (justEarnedBadge ? 100 : 0),
        stars: prev.stars + (regionJustCompleted ? 1 : 0) + (justEarnedBadge ? 2 : 0),
      };
    });
  }, []);

  const handleDiscoverItemById = useCallback((itemId: string) => {
    setSave((prev) => {
      if (prev.discoveredItems.includes(itemId)) return prev;
      return {
        ...prev,
        discoveredItems: [...prev.discoveredItems, itemId],
      };
    });
  }, []);

  const handleRegionQuizCorrect = useCallback((regionId: RegionId) => {
    setSave((prev) => {
      if (prev.regionQuizAnswered.includes(regionId)) return prev;
      return {
        ...prev,
        regionQuizAnswered: [...prev.regionQuizAnswered, regionId],
        coins: prev.coins + 25,
        stars: prev.stars + 1,
      };
    });
  }, []);

  const handleEarnPoints = useCallback((coins: number, stars: number) => {
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coins,
      stars: prev.stars + stars,
    }));
  }, []);

  const handleMissionComplete = useCallback((missionId: MissionId) => {
    sound.playMissionSuccess();
    setSave((prev) => {
      const resetPatch =
        missionId === 'hunt'
          ? { huntProgress: 0 }
          : missionId === 'match'
            ? { matchRoundCompleted: 0 }
            : { mapChallengeProgress: 0 };
      if (prev.completedMissions.includes(missionId)) {
        return { ...prev, ...resetPatch };
      }
      return {
        ...prev,
        ...resetPatch,
        completedMissions: [...prev.completedMissions, missionId],
        coins: prev.coins + 60,
        stars: prev.stars + 1,
      };
    });
  }, []);

  const handleQuizAnswer = useCallback(
    (questionId: string, answer: string, isCorrect: boolean) => {
      setSave((prev) => {
        if (prev.quizAnswers[questionId]) return prev;
        return {
          ...prev,
          quizAnswers: { ...prev.quizAnswers, [questionId]: answer },
          coins: prev.coins + (isCorrect ? 20 : 0),
          stars: prev.stars + (isCorrect ? 1 : 0),
        };
      });
    },
    []
  );

  const handleQuizFinish = useCallback((correctCount: number, score: number) => {
    sound.playVictory();
    setSave((prev) => ({
      ...prev,
      quizCompleted: true,
      quizCorrectCount: correctCount,
      quizScore: score,
      hasChest: true,
      coins: prev.coins + 150,
      stars: prev.stars + 3,
      lastScreen: 'ending',
    }));
    setScreen('ending');
    setTimeout(() => {
      setReward({
        title: 'Peti Harta Karun Terbuka!',
        subtitle: `Selamat! Kamu menyelesaikan Kuis Evaluasi Akhir dengan nilai ${score} (${correctCount}/10 benar) dan menerima bonus +150 Koin & +3 Bintang!`,
        image: 'chest',
        buttonLabel: 'Lihat Pencapaianku',
      });
    }, 300);
  }, []);

  const handleRestartGame = () => {
    sound.stopSpeech();
    sound.playClick();
    clearSave();
    const fresh = createInitialSave();
    setSave(fresh);
    setSavedSnapshot(null);
    setPauseOpen(false);
    setBookOpen(false);
    setAudioOpen(false);
    setReward(null);
    setScreen('char_select');
  };

  const handleMainMenu = () => {
    sound.stopSpeech();
    sound.playClick();
    setPauseOpen(false);
    setBookOpen(false);
    setAudioOpen(false);
    setScreen('title');
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center overflow-hidden bg-[#23160D]">
      {/* 16:9 Responsive Game Stage */}
      <main
        className="relative overflow-hidden bg-[#3B2414] shadow-[0_0_60px_rgba(0,0,0,0.65)]"
        style={{
          width: 'min(100vw, calc(100vh * 16 / 9))',
          height: 'min(100vh, calc(100vw * 9 / 16))',
        }}
      >
        {screen === 'title' && (
          <TitleScreen
            hasSave={Boolean(savedSnapshot && savedSnapshot.playerName)}
            savedName={savedSnapshot?.playerName}
            soundEnabled={soundEnabled}
            isFullscreen={isFullscreen}
            onStartNew={handleStartNew}
            onContinue={handleContinue}
            onToggleSound={handleToggleSound}
            onOpenAudioSettings={handleOpenAudioSettings}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        {screen === 'char_select' && (
          <CharSelectScreen
            initialAvatar={save.avatar}
            initialName={save.playerName}
            onConfirm={handleConfirmChar}
            onBack={() => navigate('title')}
          />
        )}

        {screen === 'home' && (
          <HomeBaseScreen
            save={save}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenAudioSettings={handleOpenAudioSettings}
            onOpenBook={() => {
              sound.stopSpeech();
              sound.playOpenBook();
              setBookOpen(true);
            }}
            onOpenMap={() => navigate('map')}
            onOpenPause={() => {
              sound.playClick();
              setPauseOpen(true);
            }}
            onIntroSeen={() =>
              setSave((prev) => ({ ...prev, homeIntroSeen: true }))
            }
          />
        )}

        {screen === 'map' && (
          <MapScreen
            save={save}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenAudioSettings={handleOpenAudioSettings}
            onOpenBook={() => {
              sound.stopSpeech();
              sound.playOpenBook();
              setBookOpen(true);
            }}
            onOpenPause={() => {
              sound.playClick();
              setPauseOpen(true);
            }}
            onGoHome={() => navigate('home')}
            onSelectRegion={handleSelectRegion}
            onEnterFestival={() => navigate('festival')}
          />
        )}

        {screen === 'region' && (
          <RegionGalleryScreen
            regionId={activeRegionId}
            save={save}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenAudioSettings={handleOpenAudioSettings}
            onOpenBook={() => {
              sound.stopSpeech();
              sound.playOpenBook();
              setBookOpen(true);
            }}
            onOpenMap={() => navigate('map')}
            onOpenPause={() => {
              sound.playClick();
              setPauseOpen(true);
            }}
            onDiscoverItem={handleDiscoverItem}
            onRegionQuizCorrect={handleRegionQuizCorrect}
          />
        )}

        {screen === 'festival' && (
          <FestivalHubScreen
            save={save}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            onOpenAudioSettings={handleOpenAudioSettings}
            onOpenBook={() => {
              sound.stopSpeech();
              sound.playOpenBook();
              setBookOpen(true);
            }}
            onOpenMap={() => navigate('map')}
            onOpenPause={() => {
              sound.playClick();
              setPauseOpen(true);
            }}
            onStartMission={(m) => {
              if (m === 'hunt') navigate('mission_hunt');
              else if (m === 'match') navigate('mission_match');
              else navigate('mission_map');
            }}
            onStartQuiz={() => navigate('quiz')}
          />
        )}

        {screen === 'mission_hunt' && (
          <MissionHuntScreen
            initialProgress={save.huntProgress}
            onProgress={(nextIdx) =>
              setSave((prev) => ({ ...prev, huntProgress: nextIdx }))
            }
            onComplete={() => handleMissionComplete('hunt')}
            onDiscoverItem={handleDiscoverItemById}
            onEarnPoints={handleEarnPoints}
            onBack={() => navigate('festival')}
          />
        )}

        {screen === 'mission_match' && (
          <MissionMatchScreen
            initialRound={save.matchRoundCompleted}
            onRoundComplete={(roundCompleted) =>
              setSave((prev) => ({ ...prev, matchRoundCompleted: roundCompleted }))
            }
            onComplete={() => handleMissionComplete('match')}
            onEarnPoints={handleEarnPoints}
            onBack={() => navigate('festival')}
          />
        )}

        {screen === 'mission_map' && (
          <MissionMapScreen
            initialProgress={save.mapChallengeProgress}
            onProgress={(nextIdx) =>
              setSave((prev) => ({ ...prev, mapChallengeProgress: nextIdx }))
            }
            onComplete={() => handleMissionComplete('map')}
            onEarnPoints={handleEarnPoints}
            onBack={() => navigate('festival')}
          />
        )}

        {screen === 'quiz' && (
          <QuizScreen
            existingAnswers={save.quizAnswers}
            onAnswerQuestion={handleQuizAnswer}
            onFinishQuiz={handleQuizFinish}
            onBack={() => navigate('festival')}
          />
        )}

        {screen === 'ending' && (
          <EndingScreen
            save={save}
            onOpenBook={() => setBookOpen(true)}
            onPlayAgain={handleRestartGame}
            onMainMenu={handleMainMenu}
          />
        )}

        {/* Global Buku Koleksi Modal (z-50) */}
        {bookOpen && (
          <CollectionBookModal
            discoveredIds={save.discoveredItems}
            onClose={() => setBookOpen(false)}
            onSelectItem={(item) => setBookItem(item)}
          />
        )}

        {bookItem && (
          <CultureCardModal
            item={bookItem}
            isNew={false}
            onClose={() => setBookItem(null)}
          />
        )}

        {/* Global Pause Menu Modal (z-50) */}
        {pauseOpen && (
          <PauseMenuModal
            soundEnabled={soundEnabled}
            isFullscreen={isFullscreen}
            onResume={() => {
              sound.playClick();
              setPauseOpen(false);
            }}
            onOpenBook={() => {
              sound.stopSpeech();
              sound.playOpenBook();
              setPauseOpen(false);
              setBookOpen(true);
            }}
            onOpenMap={() => {
              sound.playDoor();
              navigate('map');
            }}
            onOpenAudioSettings={handleOpenAudioSettings}
            onToggleSound={handleToggleSound}
            onToggleFullscreen={handleToggleFullscreen}
            onRestart={handleRestartGame}
            onMainMenu={handleMainMenu}
          />
        )}

        {/* Global Audio Settings Modal (z-55) */}
        {audioOpen && (
          <AudioSettingsModal onClose={() => setAudioOpen(false)} />
        )}

        {/* Celebratory Reward Popup (z-60) */}
        {reward && (
          <RewardPopup reward={reward} onClose={() => setReward(null)} />
        )}
      </main>

      {/* Mobile Portrait Prompt (z-100) */}
      {isPortraitMobile && !dismissPortrait && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#23160D]/95 p-6 text-center text-[#FEF3C7]">
          <div className="animate-float-gentle mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-[#F59E0B] bg-[#3B2414]">
            <Smartphone className="h-10 w-10 rotate-90 text-[#FCD34D]" />
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Putar HP ke posisi mendatar
          </h2>
          <p className="mt-2 max-w-[300px] text-sm font-semibold text-[#FDE68A]">
            Supaya petualangan Ekspedisi Budaya Nusantara lebih lega dan seru dimainkan!
          </p>
          <button
            type="button"
            onClick={() => setDismissPortrait(true)}
            className="btn-game mt-6 rounded-2xl border-[3px] border-[#14532D] bg-[#22C55E] px-7 py-3 font-display text-base font-bold text-white shadow-[0_4px_0_#14532D] cursor-pointer"
          >
            Tetap Main
          </button>
        </div>
      )}
    </div>
  );
}
