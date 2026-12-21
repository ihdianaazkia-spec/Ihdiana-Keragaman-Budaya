import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronRight, XCircle } from 'lucide-react';
import { ASSETS, QUIZ_QUESTIONS } from '../data/cultureData';
import { sound } from '../utils/audio';

interface QuizScreenProps {
  existingAnswers: Record<string, string>;
  onAnswerQuestion: (questionId: string, answer: string, isCorrect: boolean) => void;
  onFinishQuiz: (correctCount: number, score: number) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  existingAnswers,
  onAnswerQuestion,
  onFinishQuiz,
  onBack,
}) => {
  const firstUnanswered = QUIZ_QUESTIONS.findIndex((q) => !existingAnswers[q.id]);
  const [idx, setIdx] = useState(firstUnanswered >= 0 ? firstUnanswered : 0);
  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>(existingAnswers);

  const randomizedOptions = useMemo(() => {
    const map: Record<string, string[]> = {};
    QUIZ_QUESTIONS.forEach((q) => {
      map[q.id] = shuffle(q.options);
    });
    return map;
  }, []);

  const q = QUIZ_QUESTIONS[idx];
  const picked = localAnswers[q.id];
  const isAnswered = Boolean(picked);
  const isCorrect = picked === q.correctAnswer;
  const pct = Math.round(((idx + (isAnswered ? 1 : 0)) / QUIZ_QUESTIONS.length) * 100);

  const handleSelect = (option: string) => {
    if (isAnswered) return;
    const correct = option === q.correctAnswer;
    const nextAnswers = { ...localAnswers, [q.id]: option };
    setLocalAnswers(nextAnswers);
    onAnswerQuestion(q.id, option, correct);
    if (correct) {
      sound.playCorrect();
    } else {
      sound.playWrong();
    }
  };

  const handleNext = () => {
    sound.playClick();
    if (idx + 1 >= QUIZ_QUESTIONS.length) {
      const correctCount = QUIZ_QUESTIONS.filter(
        (qq) => localAnswers[qq.id] === qq.correctAnswer
      ).length;
      const score = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
      sound.playVictory();
      onFinishQuiz(correctCount, score);
    } else {
      setIdx((i) => i + 1);
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#2E1E12]">
      <img
        src={ASSETS.bgGallery}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 blur-[2px]"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-[3%] pt-[2%]">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="btn-game flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7] px-3.5 py-2 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Festival
        </button>

        <div className="flex flex-1 max-w-[460px] flex-col gap-1 rounded-2xl border-[2.5px] border-[#C99153] bg-[#FFFDF7]/95 px-4 py-1.5">
          <div className="flex items-center justify-between font-display text-xs font-bold text-[#78350F] tabular-nums">
            <span>Kuis Evaluasi Akhir</span>
            <span>Soal {idx + 1}/{QUIZ_QUESTIONS.length}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F4E7D3]">
            <div
              style={{ width: `${pct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-300"
            />
          </div>
        </div>

        <div className="hidden items-center gap-1.5 rounded-2xl border-[2.5px] border-[#D97706] bg-[#FEF3C7] px-3.5 py-2 font-display text-sm font-bold text-[#92400E] sm:flex">
          <img src={ASSETS.rewardStar} alt="" className="h-5 w-5 object-contain" />
          Tanpa Pengurangan Poin
        </div>
      </div>

      {/* Main Question Card */}
      <div className="relative z-10 mx-auto flex flex-1 w-full max-w-[820px] items-center justify-center px-[3%] py-3 overflow-y-auto">
        <div className="animate-pop-in flex w-full flex-col rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7]/97 p-5 shadow-[0_10px_0_rgba(89,52,22,0.5),0_20px_36px_rgba(0,0,0,0.35)]">
          <p className="font-display text-xs font-bold text-[#B45309]">
            {q.typeLabel} · Soal {idx + 1} dari {QUIZ_QUESTIONS.length}
          </p>

          <div className={`mt-2 flex flex-col gap-4 ${q.image ? 'sm:flex-row sm:items-center' : ''}`}>
            {q.image && (
              <div className="flex h-32 sm:h-40 sm:w-44 shrink-0 items-center justify-center rounded-2xl border-2 border-[#EED9BD] bg-gradient-to-b from-[#FFF8E7] to-[#F7E6C4] p-2.5">
                <img
                  src={q.image}
                  alt="Ilustrasi soal"
                  className="max-h-full max-w-full object-contain drop-shadow"
                />
              </div>
            )}
            <h2 className="font-display text-[clamp(17px,2.1vw,23px)] font-bold leading-snug text-[#3B2414]">
              {q.question}
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(randomizedOptions[q.id] || q.options).map((option) => {
              const selected = picked === option;
              const correctOpt = option === q.correctAnswer;
              let cls =
                'border-[#DEC49E] bg-white text-[#4A2E1A] hover:border-[#F59E0B] hover:bg-[#FEF9C3]';
              if (isAnswered) {
                if (correctOpt) cls = 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]';
                else if (selected) cls = 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]';
                else cls = 'border-[#E5D5BF] bg-[#F8F3EC] text-[#7D6652] opacity-75';
              }
              return (
                <button
                  key={option}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(option)}
                  className={`btn-game flex items-center justify-between gap-2 rounded-2xl border-[2.5px] px-4 py-3 text-left text-[clamp(13.5px,1.4vw,15.5px)] font-bold transition-colors cursor-pointer ${cls}`}
                >
                  <span>{option}</span>
                  {isAnswered && correctOpt && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
                  )}
                  {isAnswered && selected && !correctOpt && (
                    <XCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="animate-pop-in mt-4 flex flex-col justify-between gap-3 rounded-2xl border-2 border-[#FCD34D] bg-[#FEF9C3] px-4 py-3 sm:flex-row sm:items-center">
              <div className="text-sm font-semibold text-[#5C3415]">
                <p className="font-display font-bold text-[#92400E]">
                  {isCorrect
                    ? 'Benar! Hebat sekali! (+20 Koin & +1 Bintang)'
                    : `Jawaban yang benar: ${q.correctAnswer}`}
                </p>
                <p className="mt-0.5">{q.explanation}</p>
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="btn-game inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-5 py-2.5 font-display text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer whitespace-nowrap"
              >
                {idx + 1 >= QUIZ_QUESTIONS.length ? 'Lihat Nilai Akhir' : 'Soal Berikutnya'}
                <ChevronRight className="h-4 w-4 stroke-[3]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
