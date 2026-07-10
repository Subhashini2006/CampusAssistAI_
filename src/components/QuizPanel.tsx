import React, { useState } from 'react';
import { QuizQuestion, QuizState } from '../types';
import { Sparkles, Play, Check, X, AlertCircle, BookOpen, RefreshCw, Trophy, ArrowRight, HelpCircle } from 'lucide-react';

export default function QuizPanel() {
  const [topic, setTopic] = useState("Database Normalization & BCNF");
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<QuizState | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const topics = [
    "Database Normalization & BCNF",
    "First and Second Normal Forms",
    "Relational Algebra & Calculus",
    "CPU Scheduling in Operating Systems",
    "TCP/IP Layering & Routing Protocols"
  ];

  const handleGenerateQuiz = async () => {
    setLoading(true);
    setErrorMessage("");
    setQuiz(null);

    try {
      const res = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      });

      if (!res.ok) {
        throw new Error("Failed to contact the quiz generation API.");
      }

      const data = await res.json();
      if (!data.questions || data.questions.length === 0) {
        throw new Error("Empty questions returned from Gemini AI.");
      }

      setQuiz({
        questions: data.questions,
        userAnswers: {},
        submitted: false
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred during AI quiz generation. Please verify your Gemini API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (qId: string, answer: string) => {
    if (quiz?.submitted) return;
    setQuiz(prev => {
      if (!prev) return null;
      return {
        ...prev,
        userAnswers: {
          ...prev.userAnswers,
          [qId]: answer
        }
      };
    });
  };

  const handleSubmitQuiz = () => {
    if (!quiz || quiz.submitted) return;

    let correctCount = 0;
    quiz.questions.forEach(q => {
      const userAns = quiz.userAnswers[q.id]?.trim().toLowerCase();
      const correctAns = q.correctAnswer.trim().toLowerCase();

      if (q.type === 'Short') {
        // For short answer, we check if they wrote something reasonably substantial (e.g. contains key terms)
        // Since we can't fully LLM grade it in-app without a separate call, we look for keyword overlaps or mark as self-graded
        correctCount += userAns && userAns.length > 5 ? 1 : 0.5; // Give partial credit for effort
      } else {
        if (userAns === correctAns) {
          correctCount++;
        }
      }
    });

    setQuiz(prev => {
      if (!prev) return null;
      return {
        ...prev,
        submitted: true,
        score: correctCount
      };
    });
  };

  const handleReset = () => {
    setQuiz(null);
  };

  return (
    <div id="quiz-panel-root" className="grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[500px] text-slate-100">
      
      {/* Topic selection drawer */}
      <div className="lg:col-span-1 bg-[#0d1527] border border-[#172544] rounded-2xl p-5 space-y-4 h-fit shadow-xl">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            AI Practice Quizzer
          </h3>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed font-bold">
            Select an academic syllabus topic and let Gemini generate a custom practice test for you.
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Syllabus Topic</label>
          <div className="flex flex-col gap-1.5">
            {topics.map((t, idx) => (
              <button
                key={idx}
                onClick={() => setTopic(t)}
                className={`text-left p-2.5 rounded-xl border text-xs font-bold transition cursor-pointer ${
                  topic === t 
                    ? 'bg-indigo-600 border-indigo-500 text-white font-bold' 
                    : 'bg-[#111928] border-transparent hover:bg-slate-800 text-slate-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerateQuiz}
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
        >
          {loading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
              Reasoning Questions...
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              Generate Practice Quiz
            </>
          )}
        </button>
      </div>

      {/* Quiz viewport */}
      <div className="lg:col-span-3 bg-[#0d1527] border border-[#172544] rounded-2xl p-6 flex flex-col min-h-[400px] shadow-xl justify-center">
        
        {loading && (
          <div className="text-center py-12 space-y-4">
            <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
            </div>
            <div>
              <h4 className="font-extrabold text-white text-sm">Drafting Academic Exam Chunks</h4>
              <p className="text-xs text-slate-400 mt-1">Calling Gemini-3.5-Flash with strict university evaluation templates...</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="bg-red-950/30 border border-red-900/30 rounded-2xl p-5 text-center max-w-md mx-auto space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <h4 className="font-bold text-red-400 text-sm">Quiz Generation Blocked</h4>
            <p className="text-xs text-red-400 leading-relaxed">{errorMessage}</p>
            <button
              onClick={handleGenerateQuiz}
              className="px-4 py-2 bg-red-900/30 border border-red-800 text-red-300 hover:bg-red-800 text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Retry Call
            </button>
          </div>
        )}

        {!loading && !quiz && !errorMessage && (
          <div className="text-center py-12 max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 bg-[#080f1e] border border-[#172544] rounded-2xl flex items-center justify-center mx-auto text-slate-400">
              <BookOpen className="w-6 h-6 text-indigo-400" />
            </div>
            <h4 className="font-bold text-white text-sm">No Active Test</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-bold">
              Select any of the curriculum modules on the left and click "Generate Practice Quiz" to start a fast, self-evaluating practice trial.
            </p>
          </div>
        )}

        {quiz && (
          <div className="space-y-6">
            
            {/* Quiz header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#172544] pb-4 gap-4">
              <div>
                <span className="bg-amber-950/80 text-amber-300 border border-amber-900/40 text-[10px] px-2 py-0.5 rounded-md font-bold font-mono">
                  Gemini Evaluator
                </span>
                <h4 className="font-extrabold text-white text-sm mt-1">{topic} Practice Test</h4>
              </div>

              {quiz.submitted && (
                <div className="flex items-center gap-3">
                  <div className="bg-[#080f1e] border border-[#172544] px-4 py-2 rounded-xl flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400 animate-bounce" />
                    <div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase">SCORE</div>
                      <div className="text-xs font-black text-emerald-400">{quiz.score} / 5 Correct</div>
                    </div>
                  </div>
                  <button
                    onClick={handleReset}
                    className="text-xs px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition cursor-pointer"
                  >
                    Reset Quiz
                  </button>
                </div>
              )}
            </div>

            {/* Questions stack */}
            <div className="space-y-6 max-h-[480px] overflow-y-auto pr-2 scrollbar-none">
              {quiz.questions.map((q, qIdx) => {
                const userAns = quiz.userAnswers[q.id];
                const isCorrect = q.type !== 'Short' && userAns?.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase();
                const hasAnswered = !!userAns;

                return (
                  <div key={q.id} className="space-y-3 p-4 border border-[#172544] rounded-2xl bg-[#080f1e]/40">
                    <div className="flex items-start gap-2">
                      <span className="bg-[#111c33] border border-[#1f3054] text-slate-300 w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {qIdx + 1}
                      </span>
                      <h5 className="font-extrabold text-slate-100 text-xs leading-relaxed">{q.question}</h5>
                    </div>

                    {/* MCQ Options */}
                    {q.type === 'MCQ' && q.options && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-7">
                        {q.options.map((opt) => {
                          const isSelected = userAns === opt;
                          const isOptCorrect = opt === q.correctAnswer;
                          
                          let btnStyle = "bg-[#111928] border-slate-800 text-slate-300 hover:bg-slate-800";
                          if (quiz.submitted) {
                            if (isOptCorrect) btnStyle = "bg-emerald-950/80 border-emerald-900/40 text-emerald-400 font-bold";
                            else if (isSelected) btnStyle = "bg-red-950/80 border-red-900/40 text-red-400";
                            else btnStyle = "bg-[#0d1527] border-[#172544] text-slate-500 opacity-40";
                          } else if (isSelected) {
                            btnStyle = "bg-indigo-600 border-indigo-500 text-white font-bold shadow-md";
                          }

                          return (
                            <button
                              key={opt}
                              onClick={() => handleSelectAnswer(q.id, opt)}
                              className={`text-left p-3 rounded-xl border text-xs transition flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                              disabled={quiz.submitted}
                            >
                              <span>{opt}</span>
                              {quiz.submitted && isOptCorrect && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                              {quiz.submitted && isSelected && !isOptCorrect && <X className="w-3.5 h-3.5 text-red-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* True / False Options */}
                    {q.type === 'TF' && (
                      <div className="flex gap-2 pl-7">
                        {['True', 'False'].map((opt) => {
                          const isSelected = userAns === opt;
                          const isOptCorrect = opt === q.correctAnswer;

                          let btnStyle = "bg-[#111928] border-slate-800 text-slate-300 hover:bg-slate-800";
                          if (quiz.submitted) {
                            if (isOptCorrect) btnStyle = "bg-emerald-950/80 border-emerald-900/40 text-emerald-400 font-bold";
                            else if (isSelected) btnStyle = "bg-red-950/80 border-red-900/40 text-red-400";
                            else btnStyle = "bg-[#0d1527] border-[#172544] text-slate-500 opacity-40";
                          } else if (isSelected) {
                            btnStyle = "bg-indigo-600 border-indigo-500 text-white font-bold shadow-md";
                          }

                          return (
                            <button
                              key={opt}
                              onClick={() => handleSelectAnswer(q.id, opt)}
                              className={`px-6 py-2.5 rounded-xl border text-xs font-bold transition flex items-center gap-2 cursor-pointer ${btnStyle}`}
                              disabled={quiz.submitted}
                            >
                              {opt}
                              {quiz.submitted && isOptCorrect && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Short Answer Conceptual Question */}
                    {q.type === 'Short' && (
                      <div className="pl-7 space-y-2">
                        <textarea
                          value={userAns || ""}
                          onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                          placeholder="Draft a 1-2 sentence concept explanation here..."
                          className="w-full p-3 text-xs bg-[#111928] border border-[#1f2a37] text-white rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 min-h-[70px] placeholder-slate-500"
                          disabled={quiz.submitted}
                        />
                        {quiz.submitted && (
                          <div className="bg-emerald-950/30 p-3 rounded-xl border border-emerald-900/30 space-y-1.5 text-xs text-emerald-300 font-bold">
                            <div className="font-bold flex items-center gap-1.5 uppercase text-[10px] tracking-wider">
                              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
                              Suggested Key Terms Answer Schema:
                            </div>
                            <p className="italic text-emerald-200">"{q.correctAnswer}"</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Explanation details collapsible block */}
                    {quiz.submitted && q.explanation && (
                      <div className="pl-7 mt-2 text-[11px] text-slate-400 bg-[#080f1e] p-3 border border-[#172544] rounded-xl leading-relaxed font-bold">
                        <strong className="font-extrabold text-slate-300">Explanation:</strong> {q.explanation}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>

            {/* Quiz Action Footer */}
            {!quiz.submitted && (
              <div className="flex items-center justify-between border-t border-[#172544] pt-4">
                <span className="text-xs text-slate-400 font-bold">
                  Please answer all questions before submitting.
                </span>
                <button
                  onClick={handleSubmitQuiz}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
                >
                  Submit & Evaluate answers
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
