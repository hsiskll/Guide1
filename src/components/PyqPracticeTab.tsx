import React, { useState, useEffect, useMemo } from 'react';
import { 
  Trophy, BookOpen, Calendar, HelpCircle, Check, X, Timer, ArrowRight, 
  RefreshCw, Award, Compass, Star, ChevronRight, AlertCircle, Bookmark, Plus,
  Upload
} from 'lucide-react';
import { PYQ_CHAPTERS, PYQ_QUESTIONS, PYQQuestion, PYQChapter } from '../data/pyqQuestions';
import { UPSCState, Flashcard, MockSession } from '../types';

interface PyqPracticeTabProps {
  state: UPSCState;
  onUpdateState: (updated: UPSCState) => void;
  onAddFlashcard: (fc: Omit<Flashcard, 'id' | 'createdAt' | 'streak'>) => void;
}

type PracticeMode = 'idle' | 'setup-subject' | 'setup-year' | 'setup-drill' | 'active' | 'results';

export default function PyqPracticeTab({ state, onUpdateState, onAddFlashcard }: PyqPracticeTabProps) {
  const [mode, setMode] = useState<PracticeMode>('idle');
  
  // Selection States
  const [selectedSubject, setSelectedSubject] = useState<PYQChapter | null>(null);
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('');
  const [drillSize, setDrillSize] = useState<number>(10);
  const [practiceError, setPracticeError] = useState<{ title: string; message: string; fallbackQuestions?: PYQQuestion[] } | null>(null);
  
  // Active Session States
  const [activeQuestions, setActiveQuestions] = useState<PYQQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({}); // questionId -> selectedOption
  const [sessionStartTime, setSessionStartTime] = useState<number>(0);
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState<boolean>(false);
  const [savedToLeitnerIds, setSavedToLeitnerIds] = useState<Set<string>>(new Set());
  const [showConfirmEnd, setShowConfirmEnd] = useState<boolean>(false);
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [importPastedJson, setImportPastedJson] = useState<string>('');
  const [importErrorMsg, setImportErrorMsg] = useState<string>('');
  const [importSuccessMsg, setImportSuccessMsg] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Statistics from saved mock sessions
  const [sessionHistory, setSessionHistory] = useState<MockSession[]>([]);

  // Timer effect
  useEffect(() => {
    let interval: any;
    if (mode === 'active') {
      interval = setInterval(() => {
        setSecondsElapsed(Math.floor((Date.now() - sessionStartTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [mode, sessionStartTime]);

  // Load stats from state on load
  useEffect(() => {
    if (state.mockSessions) {
      // Filter mock sessions that are PYQ related
      const pyqMocks = state.mockSessions.filter(s => s.id.startsWith('pyq-'));
      setSessionHistory(pyqMocks);
    }
  }, [state.mockSessions]);

  // Derived statistics
  const totalQuestionsSolved = sessionHistory.reduce((sum, s) => sum + s.totalQuestions, 0);
  const totalCorrect = sessionHistory.reduce((sum, s) => sum + s.score, 0);
  const avgAccuracy = totalQuestionsSolved > 0 ? Math.round((totalCorrect / totalQuestionsSolved) * 100) : 0;

  // Merge static PYQs with custom uploaded PYQs, prioritizing custom ones on matching IDs
  const [mergedPyqs, setMergedPyqs] = useState<PYQQuestion[]>([]);

  useEffect(() => {
    const base = [...PYQ_QUESTIONS];
    const customs = state.customPyqs || [];
    const mergedMap = new Map<string, PYQQuestion>();
    
    base.forEach(q => mergedMap.set(q.id, q as PYQQuestion));
    customs.forEach(q => {
      mergedMap.set(q.id, {
        id: q.id,
        source_question_number: q.source_question_number,
        year: String(q.year),
        chapter_id: Number(q.chapter_id),
        chapter: q.chapter,
        section_id: Number(q.section_id),
        section: q.section,
        question: q.question,
        options: q.options,
        correct_option: q.correct_option as any,
        explanation: q.explanation || q.answer_explanation || ''
      });
    });
    
    setMergedPyqs(Array.from(mergedMap.values()));
  }, [state.customPyqs]);

  // Extract unique years from the dataset
  const availableYears = Array.from(new Set(mergedPyqs.map(q => q.year.toString())))
    .map(val => String(val))
    .sort((a, b) => b.localeCompare(a)); // Descending order

  const dynamicPyqChapters = useMemo(() => {
    const chaptersMap = new Map<string, PYQChapter>();
    
    // Initialize with static ones but 0 counts, to preserve order/sections
    PYQ_CHAPTERS.forEach(ch => {
      chaptersMap.set(String(ch.chapter_id), {
        chapter_id: ch.chapter_id,
        chapter: ch.chapter,
        question_count: 0,
        sections: []
      });
    });
    
    // Aggregate counts and sections from mergedPyqs
    mergedPyqs.forEach(q => {
      const chIdStr = String(q.chapter_id);
      if (!chaptersMap.has(chIdStr)) {
        chaptersMap.set(chIdStr, {
          chapter_id: q.chapter_id,
          chapter: q.chapter || `Chapter ${q.chapter_id}`,
          question_count: 0,
          sections: []
        });
      }
      
      const ch = chaptersMap.get(chIdStr)!;
      ch.question_count += 1;
      
      const secName = q.section || 'General';
      const existingSec = ch.sections.find(s => s.section === secName);
      if (existingSec) {
        existingSec.question_count += 1;
      } else {
        ch.sections.push({
          section: secName,
          question_count: 1
        });
      }
    });
    
    return Array.from(chaptersMap.values()).filter(ch => ch.question_count > 0);
  }, [mergedPyqs]);

  const handleStartSubjectPractice = () => {
    if (!selectedSubject) return;
    
    let filtered = mergedPyqs.filter(q => q.chapter_id === selectedSubject.chapter_id);
    if (selectedSection !== 'all') {
      filtered = filtered.filter(q => q.section === selectedSection);
    }

    if (filtered.length === 0) {
      setPracticeError({
        title: "Subject Content Coming Soon",
        message: `UPSC Prelims PYQ database currently has ${mergedPyqs.length} high-yield pre-loaded questions. Since '${selectedSubject.chapter}' is still loading, would you like to practice using the pre-loaded high-yield questions instead?`,
        fallbackQuestions: [...mergedPyqs].sort(() => 0.5 - Math.random()).slice(0, 15)
      });
      return;
    }

    // Shuffle and limit if too many
    filtered = [...filtered].sort(() => 0.5 - Math.random()).slice(0, 15);

    startSession(filtered);
  };

  const handleStartYearPractice = () => {
    if (!selectedYear) return;

    let filtered = mergedPyqs.filter(q => q.year.toString() === selectedYear);
    if (filtered.length === 0) {
      setPracticeError({
        title: "Yearly Exam Content Coming Soon",
        message: `UPSC Prelims PYQ database currently has ${mergedPyqs.length} high-yield pre-loaded questions. Since year ${selectedYear} is still loading, would you like to practice using the pre-loaded high-yield questions instead?`,
        fallbackQuestions: [...mergedPyqs].sort(() => 0.5 - Math.random()).slice(0, 15)
      });
      return;
    }

    startSession(filtered);
  };

  const handleStartRandomDrill = () => {
    let shuffled = [...mergedPyqs].sort(() => 0.5 - Math.random()).slice(0, drillSize);
    startSession(shuffled);
  };

  const startSession = (questions: PYQQuestion[]) => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setUserAnswers({});
    setSessionStartTime(Date.now());
    setSecondsElapsed(0);
    setIsAnswerRevealed(false);
    setSavedToLeitnerIds(new Set());
    setMode('active');
  };

  const handleSelectOption = (option: string) => {
    if (isAnswerRevealed) return;
    
    const currentQ = activeQuestions[currentIndex];
    setUserAnswers(prev => ({
      ...prev,
      [currentQ.id]: option
    }));
    setIsAnswerRevealed(true);
  };

  const handleNextQuestion = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswerRevealed(false);
    } else {
      // End session and show results
      finishSession();
    }
  };

  const finishSession = () => {
    const elapsed = Math.floor((Date.now() - sessionStartTime) / 1000);
    
    // Calculate score
    let score = 0;
    activeQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correct_option) {
        score++;
      }
    });

    const accuracy = activeQuestions.length > 0 ? Math.round((score / activeQuestions.length) * 100) : 0;

    const newSession: MockSession = {
      id: `pyq-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      subject: selectedSubject ? selectedSubject.chapter : 'Mixed Drill',
      totalQuestions: activeQuestions.length,
      score,
      accuracy,
      timeTaken: elapsed,
      wrongQuestions: [] // For compatibility
    };

    // Save session in app state
    const updatedSessions = [newSession, ...(state.mockSessions || [])];
    onUpdateState({
      ...state,
      mockSessions: updatedSessions
    });

    setMode('results');
  };

  // Convert current question to a Spaced Recall Card in the Leitner Deck
  const handleSaveToLeitner = (q: PYQQuestion) => {
    if (savedToLeitnerIds.has(q.id)) return;

    const front = `**[UPSC ${q.year} - ${q.chapter}]**\n\n${q.question}\n\n**Options:**\n(A) ${q.options.a}\n(B) ${q.options.b}\n(C) ${q.options.c}\n(D) ${q.options.d}`;
    const back = `**Correct Option: (${q.correct_option.toUpperCase()})**\n\n${q.options[q.correct_option as 'a'|'b'|'c'|'d']}\n\n**Academic Explanation:**\n${q.explanation}`;

    onAddFlashcard({
      front,
      back,
      subject: q.chapter,
      box: 1,
      nextReviewDate: new Date().toISOString()
    });

    setSavedToLeitnerIds(prev => {
      const next = new Set(prev);
      next.add(q.id);
      return next;
    });
  };

  // Helpers
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleFileLoad = (file: File) => {
    if (!file) return;
    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      setImportErrorMsg('Please upload a valid JSON file.');
      setImportSuccessMsg('');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        // Validate JSON
        JSON.parse(text);
        setImportPastedJson(text);
        setImportSuccessMsg(`Successfully loaded "${file.name}"! Click "Process & Import Questions" below to finalize the import.`);
        setImportErrorMsg('');
      } catch (err: any) {
        setImportErrorMsg(`Failed to parse "${file.name}": Invalid JSON formatting.`);
        setImportSuccessMsg('');
      }
    };
    reader.onerror = () => {
      setImportErrorMsg('Failed to read the uploaded file.');
    };
    reader.readAsText(file);
  };

  const handleImportCentralPyqs = () => {
    try {
      setImportErrorMsg('');
      setImportSuccessMsg('');
      
      if (!importPastedJson.trim()) {
        throw new Error("Please paste some JSON content before importing.");
      }

      const parsed = JSON.parse(importPastedJson);
      const rawList = Array.isArray(parsed) ? parsed : (parsed.pyqs || parsed);
      
      if (!Array.isArray(rawList)) {
        throw new Error("Invalid format. Expected a JSON array of question objects.");
      }
      
      if (rawList.length === 0) {
        throw new Error("No questions found in the JSON array.");
      }
      
      const cleanPYQs: any[] = rawList.map((item: any, idx: number) => {
        if (!item.question) {
          throw new Error(`Question at index ${idx} is missing the 'question' field.`);
        }
        if (!item.options || typeof item.options !== 'object') {
          throw new Error(`Question at index ${idx} is missing the 'options' object containing a, b, c, d.`);
        }
        if (!item.options.a || !item.options.b || !item.options.c || !item.options.d) {
          throw new Error(`Question at index ${idx} 'options' object must have non-empty keys 'a', 'b', 'c', and 'd'.`);
        }
        if (!item.correct_option) {
          throw new Error(`Question at index ${idx} is missing the 'correct_option' field.`);
        }
        const opt = String(item.correct_option).toLowerCase();
        if (opt !== 'a' && opt !== 'b' && opt !== 'c' && opt !== 'd') {
          throw new Error(`Question at index ${idx} has invalid 'correct_option' value "${item.correct_option}". Must be 'a', 'b', 'c', or 'd'.`);
        }
        
        const linkChNum = item.link_chapter_number !== undefined ? Number(item.link_chapter_number) : 
                           (item.chapter_number !== undefined ? Number(item.chapter_number) : 
                           (item.chapter_id_ref !== undefined ? Number(item.chapter_id_ref) : undefined));
        
        const linkTopicId = item.link_topic_id !== undefined ? String(item.link_topic_id) : 
                            (item.topic_id !== undefined ? String(item.topic_id) : 
                            (item.topic_id_ref !== undefined ? String(item.topic_id_ref) : undefined));

        return {
          id: String(item.id || `UPSC-PYQ-${Date.now()}-${idx}`),
          source_question_number: item.source_question_number !== undefined ? Number(item.source_question_number) : undefined,
          year: String(item.year || '2024'),
          chapter_id: Number(item.chapter_id !== undefined ? item.chapter_id : 2),
          chapter: String(item.chapter || 'Medieval Indian History'),
          section_id: Number(item.section_id !== undefined ? item.section_id : 1),
          section: String(item.section || 'General'),
          question: String(item.question),
          options: {
            a: String(item.options.a),
            b: String(item.options.b),
            c: String(item.options.c),
            d: String(item.options.d)
          },
          correct_option: opt as "a" | "b" | "c" | "d",
          explanation: String(item.explanation || item.answer_explanation || ''),
          link_chapter_number: linkChNum,
          link_topic_id: linkTopicId
        };
      });

      // Merge into state.customPyqs, prioritizing newly imported ones
      const currentCustoms = state.customPyqs || [];
      const customsMap = new Map<string, any>();
      currentCustoms.forEach(q => customsMap.set(q.id, q));
      cleanPYQs.forEach(q => {
        customsMap.set(q.id, q);
      });

      // Automatically populate matching chapters in the library
      const updatedChapters = (state.chapters || []).map(ch => {
        let isChMatched = false;
        const newTopics = (ch.topics || []).map(topic => {
          const matchingPyqs = cleanPYQs.filter(q => {
            const matchChNum = q.link_chapter_number !== undefined && Number(ch.metadata.chapter_number) === Number(q.link_chapter_number);
            const matchChId = q.chapter_id !== undefined && String(ch.id) === String(q.chapter_id);
            const matchChTitle = q.chapter && String(ch.title).toLowerCase().trim() === String(q.chapter).toLowerCase().trim();
            const chMatched = matchChNum || matchChId || matchChTitle;

            if (!chMatched) return false;

            const matchTopicId = q.link_topic_id !== undefined && String(topic.id) === String(q.link_topic_id);
            const matchTopicTitle = q.section && String(topic.title).toLowerCase().trim() === String(q.section).toLowerCase().trim();
            return matchTopicId || matchTopicTitle;
          });

          if (matchingPyqs.length > 0) {
            isChMatched = true;
            const mappedPyqs = matchingPyqs.map(q => ({
              id: q.id,
              year: q.year,
              difficulty: 'medium' as const,
              question: q.question,
              options: [q.options.a, q.options.b, q.options.c, q.options.d],
              answer: q.correct_option.toUpperCase(),
              explanation: q.explanation || 'No explanation provided.'
            }));

            const existingPyqIds = topic.pyq_ids || [];
            const newPyqIds = Array.from(new Set([...existingPyqIds, ...matchingPyqs.map(q => q.id)]));

            const existingPyqs = topic.pyqs || [];
            const mergedPyqsList = [...existingPyqs];
            mappedPyqs.forEach(mq => {
              if (!mergedPyqsList.some(eq => eq.id === mq.id)) {
                mergedPyqsList.push(mq);
              }
            });

            return {
              ...topic,
              pyq_ids: newPyqIds,
              pyqs: mergedPyqsList
            };
          }
          return topic;
        });

        if (isChMatched) {
          return {
            ...ch,
            topics: newTopics
          };
        }
        return ch;
      });

      onUpdateState({
        ...state,
        customPyqs: Array.from(customsMap.values()),
        chapters: updatedChapters
      });

      setImportSuccessMsg(`Successfully imported ${cleanPYQs.length} Central Prelims PYQ(s)! Matching study library chapters have been updated, and the questions are now persistent in memory.`);
      setImportPastedJson('');
    } catch (err: any) {
      setImportErrorMsg(err.message || 'An error occurred during import parsing.');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--bd)] pb-5">
        <div>
          <h2 className="text-xl md:text-2xl font-serif font-extrabold text-[var(--t1)] tracking-wide flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-[var(--gd)] animate-pulse" />
            UPSC Prelims PYQ Practice Desk
          </h2>
          <p className="text-xs text-[var(--t3)] font-serif mt-1">
            Build exam temperament by practicing highly authentic, previously asked civil services questions.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={() => {
              setImportErrorMsg('');
              setImportSuccessMsg('');
              setShowImportModal(true);
            }}
            className="px-4 py-2.5 bg-emerald-600/10 border border-emerald-500/30 text-emerald-500 hover:bg-emerald-600 hover:text-white hover:border-transparent rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Import Central PYQs
          </button>
          {mode !== 'idle' && mode !== 'active' && (
            <button 
              onClick={() => setMode('idle')}
              className="px-4 py-2.5 border border-[var(--bd)] text-xs font-mono font-bold uppercase rounded-xl hover:bg-[var(--ra)] transition"
            >
              ← Exit To Hub
            </button>
          )}
        </div>
      </div>

      {/* HUB STATE (IDLE) */}
      {mode === 'idle' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* STATS BOARD */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[var(--sur)] border border-[var(--bd)] p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0">
                <Check className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-semibold block">Total Solved</span>
                <span className="text-xl font-mono font-black text-[var(--t1)]">{totalQuestionsSolved} Questions</span>
              </div>
            </div>
            <div className="bg-[var(--sur)] border border-[var(--bd)] p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-amber-500 animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-semibold block">Avg Accuracy</span>
                <span className="text-xl font-mono font-black text-[var(--t1)]">{avgAccuracy}% Correct</span>
              </div>
            </div>
            <div className="bg-[var(--sur)] border border-[var(--bd)] p-4 rounded-2xl flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-semibold block">Active Practice</span>
                <span className="text-xl font-mono font-black text-[var(--t1)]">{sessionHistory.length} Sessions</span>
              </div>
            </div>
          </div>

          {/* CHOOSE MODE GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* SUBJECT-WISE CARD */}
            <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl p-5 hover:border-[var(--gd)]/50 transition flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--ra)] border border-[var(--bd)] flex items-center justify-center text-lg shadow-sm">
                  📚
                </div>
                <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">Practice by GS Subject</h3>
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Master specific general studies sections such as Polity, History, Economy, or Science & Tech. Focus on weak areas systematically.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedSubject(dynamicPyqChapters[0] || PYQ_CHAPTERS[0]);
                  setSelectedSection('all');
                  setMode('setup-subject');
                }}
                className="mt-6 w-full bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--gd)] hover:text-[var(--bg)] border border-[var(--bd)] hover:border-transparent py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Explore Subjects
              </button>
            </div>

            {/* YEAR-WISE CARD */}
            <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl p-5 hover:border-[var(--gd)]/50 transition flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--ra)] border border-[var(--bd)] flex items-center justify-center text-lg shadow-sm">
                  📅
                </div>
                <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">Practice by Exam Year</h3>
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Simulate the actual paper layout of previous years. Attempt the full suite of questions from 2025, 2024, or earlier to measure baseline score.
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedYear(availableYears[0] || '2024');
                  setMode('setup-year');
                }}
                className="mt-6 w-full bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--gd)] hover:text-[var(--bg)] border border-[var(--bd)] hover:border-transparent py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Choose Exam Year
              </button>
            </div>

            {/* QUICK DRILL CARD */}
            <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl p-5 hover:border-[var(--gd)]/50 transition flex flex-col justify-between">
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-[var(--ra)] border border-[var(--bd)] flex items-center justify-center text-lg shadow-sm">
                  ⚡
                </div>
                <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">Quick Mixed Drill</h3>
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Launch an instant randomized revision drill. We will shuffle the entire database of {mergedPyqs.length} UPSC questions to provide a true challenge.
                </p>
              </div>
              <button
                onClick={() => setMode('setup-drill')}
                className="mt-6 w-full bg-[var(--ra)] text-[var(--t1)] hover:bg-[var(--gd)] hover:text-[var(--bg)] border border-[var(--bd)] hover:border-transparent py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Launch Random Drill
              </button>
            </div>

          </div>

          {/* RECENT SESSION LOGS */}
          <div className="bg-[var(--sur)] border border-[var(--bd)] p-6 rounded-3xl space-y-4">
            <h3 className="font-serif font-bold text-base text-[var(--t1)] flex items-center gap-2">
              <Star className="w-4 h-4 text-[var(--gd)]" />
              Recent Practice History
            </h3>
            
            {sessionHistory.length === 0 ? (
              <p className="text-xs text-[var(--t3)] italic py-2 text-center">No completed PYQ drill sessions logged yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y divide-[var(--bd)]">
                  <thead>
                    <tr className="text-[10px] font-mono text-[var(--t3)] uppercase font-semibold">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Topic / Subject</th>
                      <th className="py-2.5 px-3">Score</th>
                      <th className="py-2.5 px-3">Accuracy</th>
                      <th className="py-2.5 px-3">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--bd)]/50 text-[var(--t1)]">
                    {sessionHistory.slice(0, 5).map((session, idx) => (
                      <tr key={idx} className="hover:bg-[var(--ra)]/30 transition">
                        <td className="py-3 px-3 font-mono">{session.date}</td>
                        <td className="py-3 px-3 font-medium">{session.subject}</td>
                        <td className="py-3 px-3 font-mono">{session.score} / {session.totalQuestions}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                            session.accuracy >= 70 ? 'bg-emerald-500/10 text-emerald-500' :
                            session.accuracy >= 50 ? 'bg-amber-500/10 text-amber-500' : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {session.accuracy}%
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono">{formatTime(session.timeTaken)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

      {/* MODE SETUP: SUBJECT */}
      {mode === 'setup-subject' && (
        <div className="bg-[var(--sur)] border border-[var(--bd)] p-6 rounded-3xl space-y-6 animate-fade-in max-w-2xl mx-auto">
          <div className="space-y-1">
            <h3 className="font-serif font-extrabold text-lg text-[var(--t1)]">Configure Subject Practice</h3>
            <p className="text-xs text-[var(--t3)]">Select a major UPSC syllabus subject and narrow down your subtopic.</p>
          </div>

          <div className="space-y-4">
            {/* Subject Selector */}
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold mb-2">Select Subject</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {dynamicPyqChapters.map(ch => {
                  const isSel = selectedSubject?.chapter_id === ch.chapter_id;
                  return (
                    <button
                      key={ch.chapter_id}
                      onClick={() => {
                        setSelectedSubject(ch);
                        setSelectedSection('all');
                      }}
                      className={`p-3 rounded-2xl border text-xs font-semibold text-center transition flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                        isSel 
                          ? 'bg-[var(--gd)] text-[var(--bg)] border-transparent font-bold shadow-md'
                          : 'bg-[var(--sur)] border-[var(--bd)] text-[var(--t1)] hover:bg-[var(--ra)]'
                      }`}
                    >
                      <span className="text-sm">📖</span>
                      <span className="leading-tight line-clamp-1">{ch.chapter}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Subtopic Selector */}
            {selectedSubject && (
              <div className="animate-fade-in">
                <label className="block text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold mb-2">Select Subtopic/Section</label>
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="w-full bg-[var(--ra)] border border-[var(--bd)] rounded-xl py-2 px-3 text-xs text-[var(--t1)] focus:outline-none focus:ring-1 focus:ring-[var(--gd)]"
                >
                  <option value="all">All Subtopics ({selectedSubject.question_count} Questions)</option>
                  {selectedSubject.sections.map((sec, idx) => (
                    <option key={idx} value={sec.section}>
                      {sec.section} ({sec.question_count} Questions)
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--bd)]/50">
            <button 
              onClick={() => setMode('idle')}
              className="px-5 py-2.5 rounded-xl border border-[var(--bd)] text-xs font-bold uppercase tracking-wider hover:bg-[var(--ra)] transition"
            >
              Cancel
            </button>
            <button 
              onClick={handleStartSubjectPractice}
              disabled={!selectedSubject}
              className="px-6 py-2.5 bg-[var(--gd)] text-[var(--bg)] rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              Start Practice Session
            </button>
          </div>
        </div>
      )}

      {/* MODE SETUP: YEAR */}
      {mode === 'setup-year' && (
        <div className="bg-[var(--sur)] border border-[var(--bd)] p-6 rounded-3xl space-y-6 animate-fade-in max-w-md mx-auto">
          <div className="space-y-1">
            <h3 className="font-serif font-extrabold text-lg text-[var(--t1)]">Select UPSC Paper Year</h3>
            <p className="text-xs text-[var(--t3)]">Pick a specific civil services prelims year to attempt.</p>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold mb-2">Choose Year</label>
            <div className="grid grid-cols-2 gap-2">
              {availableYears.map(year => {
                const isSel = selectedYear === year;
                const count = mergedPyqs.filter(q => q.year.toString() === year).length;
                return (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className={`py-3 px-4 rounded-xl border text-sm font-bold font-mono transition text-center flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                      isSel
                        ? 'bg-[var(--gd)] text-[var(--bg)] border-transparent shadow-md'
                        : 'bg-[var(--sur)] border-[var(--bd)] text-[var(--t1)] hover:bg-[var(--ra)]'
                    }`}
                  >
                    <span>UPSC {year}</span>
                    <span className={`text-[9px] font-mono font-medium ${isSel ? 'text-[var(--bg)]/80' : 'text-[var(--t3)]'}`}>
                      {count} Questions
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--bd)]/50">
            <button 
              onClick={() => setMode('idle')}
              className="px-5 py-2.5 rounded-xl border border-[var(--bd)] text-xs font-bold uppercase tracking-wider hover:bg-[var(--ra)] transition"
            >
              Cancel
            </button>
            <button 
              onClick={handleStartYearPractice}
              disabled={!selectedYear}
              className="px-6 py-2.5 bg-[var(--gd)] text-[var(--bg)] rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
            >
              Start Session
            </button>
          </div>
        </div>
      )}

      {/* MODE SETUP: DRILL */}
      {mode === 'setup-drill' && (
        <div className="bg-[var(--sur)] border border-[var(--bd)] p-6 rounded-3xl space-y-6 animate-fade-in max-w-md mx-auto">
          <div className="space-y-1">
            <h3 className="font-serif font-extrabold text-lg text-[var(--t1)]">Quick Mixed Drill</h3>
            <p className="text-xs text-[var(--t3)]">Test your comprehensive knowledge with a random shuffle.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold mb-2">Number of Questions</label>
              <div className="grid grid-cols-3 gap-2">
                {[10, 15, 20].map(size => {
                  const isSel = drillSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setDrillSize(size)}
                      className={`py-3 px-4 rounded-xl border text-sm font-mono font-extrabold transition text-center cursor-pointer ${
                        isSel
                          ? 'bg-[var(--gd)] text-[var(--bg)] border-transparent shadow-md'
                          : 'bg-[var(--sur)] border-[var(--bd)] text-[var(--t1)] hover:bg-[var(--ra)]'
                      }`}
                    >
                      {size} Qs
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-[var(--bd)]/50">
            <button 
              onClick={() => setMode('idle')}
              className="px-5 py-2.5 rounded-xl border border-[var(--bd)] text-xs font-bold uppercase tracking-wider hover:bg-[var(--ra)] transition"
            >
              Cancel
            </button>
            <button 
              onClick={handleStartRandomDrill}
              className="px-6 py-2.5 bg-[var(--gd)] text-[var(--bg)] rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition cursor-pointer"
            >
              Start Random Drill
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE SESSION STATE */}
      {mode === 'active' && activeQuestions.length > 0 && (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
          
          {/* SESSION BAR */}
          <div className="flex items-center justify-between bg-[var(--sur)] border border-[var(--bd)] px-4 py-3 rounded-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-[var(--gd)] bg-[var(--ra)] px-2.5 py-1 rounded-full">
                Question {currentIndex + 1} of {activeQuestions.length}
              </span>
              <span className="text-xs font-mono font-medium text-[var(--t2)] hidden sm:inline">
                {activeQuestions[currentIndex].chapter}
              </span>
            </div>
            
            <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--t2)]">
              <Timer className="w-4 h-4 text-[var(--gd)]" />
              <span>{formatTime(secondsElapsed)}</span>
            </div>
          </div>

          {/* QUESTION BOX */}
          <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl p-6 sm:p-8 space-y-6 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[var(--ra)]">
              <div 
                className="h-full bg-[var(--gd)] transition-all duration-300" 
                style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
              ></div>
            </div>

            {/* Subtopic and Year */}
            <div className="flex items-center justify-between text-[10px] font-mono text-[var(--t3)] uppercase font-semibold">
              <span>{activeQuestions[currentIndex].section}</span>
              <span className="text-[var(--gd)]">UPSC CSE Prelims {activeQuestions[currentIndex].year}</span>
            </div>

            {/* Question Text */}
            <div className="font-serif text-sm sm:text-base text-[var(--t1)] leading-relaxed font-medium whitespace-pre-line">
              {activeQuestions[currentIndex].question}
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 gap-3 pt-2">
              {(['a', 'b', 'c', 'd'] as ('a'|'b'|'c'|'d')[]).map(optKey => {
                const optText = activeQuestions[currentIndex].options[optKey];
                const isSelected = userAnswers[activeQuestions[currentIndex].id] === optKey;
                const isCorrect = activeQuestions[currentIndex].correct_option === optKey;
                
                let cardClass = "bg-[var(--sur)] hover:bg-[var(--ra)] border-[var(--bd)] text-[var(--t1)]";
                let badgeClass = "bg-[var(--ra)] text-[var(--t2)] border-[var(--bd)]";
                
                if (isAnswerRevealed) {
                  if (isCorrect) {
                    cardClass = "bg-emerald-500/10 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-semibold";
                    badgeClass = "bg-emerald-500 text-white border-transparent";
                  } else if (isSelected) {
                    cardClass = "bg-rose-500/10 border-rose-500 text-rose-950 dark:text-rose-200";
                    badgeClass = "bg-rose-500 text-white border-transparent";
                  } else {
                    cardClass = "bg-[var(--sur)] opacity-60 border-[var(--bd)]/50 text-[var(--t3)]";
                    badgeClass = "bg-[var(--ra)]/50 text-[var(--t3)] border-[var(--bd)]/30";
                  }
                } else if (isSelected) {
                  cardClass = "border-[var(--gd)] bg-[var(--ra)] text-[var(--t1)] font-semibold shadow-sm";
                  badgeClass = "bg-[var(--gd)] text-[var(--bg)] border-transparent";
                }

                return (
                  <button
                    key={optKey}
                    onClick={() => handleSelectOption(optKey)}
                    disabled={isAnswerRevealed}
                    className={`flex items-start gap-4 p-4 rounded-2xl border text-left text-xs sm:text-sm leading-relaxed transition-all duration-150 cursor-pointer ${cardClass}`}
                  >
                    <span className={`w-5 h-5 rounded-lg border flex items-center justify-center text-[10px] font-mono font-black shrink-0 ${badgeClass}`}>
                      {optKey.toUpperCase()}
                    </span>
                    <span>{optText}</span>
                  </button>
                );
              })}
            </div>

            {/* EXPANDED EXPLANATION / FEEDBACK */}
            {isAnswerRevealed && (
              <div className="border-t border-[var(--bd)]/50 pt-5 mt-5 space-y-4 animate-fade-in">
                
                {/* Result Message */}
                <div className="flex items-center gap-2">
                  {userAnswers[activeQuestions[currentIndex].id] === activeQuestions[currentIndex].correct_option ? (
                    <div className="flex items-center gap-1.5 text-xs font-mono font-extrabold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">
                      <Check className="w-3.5 h-3.5" />
                      CORRECT OPTION DETECTED
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs font-mono font-extrabold text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full">
                      <X className="w-3.5 h-3.5" />
                      INCORRECT SELECTION
                    </div>
                  )}
                </div>

                {/* Explanation Content */}
                <div className="bg-[var(--ra)]/30 border border-[var(--bd)]/40 p-4 rounded-2xl space-y-2.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--t3)] font-bold block">Academic Explanation</span>
                  <p className="text-xs text-[var(--t2)] leading-relaxed font-serif whitespace-pre-line">
                    {activeQuestions[currentIndex].explanation}
                  </p>
                </div>

                {/* Spaced Recall / Leitner integration */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-[10px] text-[var(--t3)] italic leading-tight max-w-sm">
                    Weak on this topic? Save this authentic question directly to your Spaced Recall Leitner Deck.
                  </p>
                  <button
                    onClick={() => handleSaveToLeitner(activeQuestions[currentIndex])}
                    className={`px-4 py-2 border rounded-xl text-[10px] font-mono uppercase tracking-wider font-extrabold flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                      savedToLeitnerIds.has(activeQuestions[currentIndex].id)
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30 opacity-80'
                        : 'border-[var(--gd)] text-[var(--gd)] hover:bg-[var(--gd)] hover:text-[var(--bg)]'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {savedToLeitnerIds.has(activeQuestions[currentIndex].id) ? 'Saved to Leitner' : 'Add to Leitner'}
                  </button>
                </div>

              </div>
            )}

            {/* CONTROLS */}
            <div className="flex justify-between items-center pt-2">
              <button
                id="end_test_btn"
                onClick={() => setShowConfirmEnd(true)}
                className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white hover:border-transparent rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer"
              >
                End Test
              </button>

              {isAnswerRevealed && (
                <button
                  id="next_question_btn"
                  onClick={handleNextQuestion}
                  className="bg-[var(--gd)] text-[var(--bg)] px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer animate-fade-in"
                >
                  {currentIndex < activeQuestions.length - 1 ? 'Next Question' : 'View Results'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

        </div>
      )}

      {/* RESULTS DISPLAY */}
      {mode === 'results' && (
        <div className="bg-[var(--sur)] border border-[var(--bd)] p-6 sm:p-8 rounded-3xl space-y-6 max-w-md mx-auto text-center animate-fade-in shadow-sm">
          
          <div className="space-y-2">
            <div className="mx-auto w-14 h-14 bg-[var(--ra)] border border-[var(--gd)]/30 rounded-full flex items-center justify-center text-2xl shadow-sm">
              🏆
            </div>
            <h3 className="font-serif font-extrabold text-xl text-[var(--t1)]">Practice Session Finished!</h3>
            <p className="text-xs text-[var(--t3)] font-mono">UPSC Prelims PYQ Drill Complete</p>
          </div>

          {/* SCORE BOARD */}
          {state.mockSessions && state.mockSessions.length > 0 && (
            (() => {
              const lastSession = state.mockSessions[0];
              return (
                <div className="grid grid-cols-2 gap-3 p-4 bg-[var(--ra)]/30 border border-[var(--bd)] rounded-2xl">
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-[var(--t3)] font-bold block mb-1">Total Score</span>
                    <span className="text-lg font-mono font-black text-[var(--gd)]">
                      {lastSession.score} / {lastSession.totalQuestions}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase tracking-wider text-[var(--t3)] font-bold block mb-1">Time Spent</span>
                    <span className="text-lg font-mono font-black text-[var(--t1)]">
                      {formatTime(lastSession.timeTaken)}
                    </span>
                  </div>
                  <div className="col-span-2 border-t border-[var(--bd)]/30 pt-3 mt-1 text-center">
                    <span className="text-[9px] uppercase tracking-wider text-[var(--t3)] font-bold block mb-0.5">Accuracy Rate</span>
                    <span className={`text-base font-mono font-extrabold ${
                      lastSession.accuracy >= 70 ? 'text-emerald-500' :
                      lastSession.accuracy >= 50 ? 'text-amber-500' : 'text-rose-500'
                    }`}>
                      {lastSession.accuracy}% Correct
                    </span>
                  </div>
                </div>
              );
            })()
          )}

          <div className="space-y-2 pt-2">
            <button
              onClick={() => {
                setMode('idle');
                setSelectedSubject(null);
                setSelectedSection('all');
              }}
              className="w-full bg-[var(--gd)] text-[var(--bg)] py-3 px-4 rounded-xl text-xs uppercase tracking-widest font-bold hover:opacity-90 transition shadow-md active:scale-95 cursor-pointer"
            >
              Return to Practice Hub
            </button>
          </div>

        </div>
      )}

      {showConfirmEnd && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-[var(--bd)]/50 pb-3">
              <div className="p-2.5 bg-rose-500/10 text-rose-500 rounded-xl">
                <AlertCircle className="w-5 h-5 animate-pulse" />
              </div>
              <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">End Practice Session?</h3>
            </div>
            <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
              What would you like to do with this active session?
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <button
                id="submit_test_btn"
                onClick={() => {
                  setShowConfirmEnd(false);
                  finishSession();
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Submit & View Score
              </button>
              <button
                id="discard_test_btn"
                onClick={() => {
                  setShowConfirmEnd(false);
                  setMode('idle');
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Discard & Exit to Hub
              </button>
              <button
                id="cancel_test_btn"
                onClick={() => setShowConfirmEnd(false)}
                className="w-full py-2.5 border border-[var(--bd)] text-[var(--t2)] hover:bg-[var(--ra)] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Continue Questioning
              </button>
            </div>
          </div>
        </div>
      )}

      {practiceError && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-[var(--sur)] border border-[var(--bd)] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up p-6 space-y-4">
            <div className="flex items-center gap-3 border-b border-[var(--bd)]/50 pb-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-500 rounded-xl">
                <AlertCircle className="w-5 h-5 animate-bounce" />
              </div>
              <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">{practiceError.title}</h3>
            </div>
            <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
              {practiceError.message}
            </p>
            <div className="flex gap-3 pt-3">
              <button
                onClick={() => setPracticeError(null)}
                className="flex-1 py-2.5 border border-[var(--bd)] text-[var(--t2)] hover:bg-[var(--ra)] text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer"
              >
                Go Back
              </button>
              {practiceError.fallbackQuestions && (
                <button
                  onClick={() => {
                    const qs = practiceError.fallbackQuestions!;
                    setPracticeError(null);
                    startSession(qs);
                  }}
                  className="flex-1 py-2.5 bg-[var(--gd)] text-[var(--bg)] text-xs font-bold uppercase tracking-wider rounded-xl hover:opacity-90 transition cursor-pointer"
                >
                  Start Practice
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* IMPORT CENTRAL PYQ MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-[var(--bg)] border border-[var(--bd)] w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-5 border-b border-[var(--bd)] flex items-center justify-between bg-[var(--ra)]/30">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-emerald-500 animate-bounce" />
                <div>
                  <h3 className="font-serif font-extrabold text-base text-[var(--t1)]">Central UPSC Prelims PYQ Importer</h3>
                  <p className="text-[10px] text-[var(--t3)] font-sans">Import previous year questions following the official central database schema.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowImportModal(false)}
                className="w-8 h-8 rounded-full border border-[var(--bd)] hover:bg-[var(--ra)] flex items-center justify-center text-[var(--t3)] hover:text-[var(--t1)] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              
              {/* Info Box */}
              <div className="bg-emerald-500/5 border border-emerald-500/20 p-3.5 rounded-2xl text-xs space-y-1.5 leading-relaxed text-[var(--t2)] font-serif">
                <div className="flex items-center gap-2 font-bold text-emerald-600 dark:text-emerald-400">
                  <Check className="w-4 h-4" />
                  Prioritization Guard
                </div>
                <p>
                  Paste your UPSC Prelims questions in JSON array format. If the imported items share an identical <code className="px-1 py-0.5 bg-[var(--ra)] border border-[var(--bd)] rounded-sm font-mono text-[10px]">id</code> with existing questions in the database, <strong>the uploaded questions will take priority</strong> and replace the existing entries.
                </p>
              </div>

              {/* Schema Spec Box */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold">Adhere to the Central Schema</span>
                <pre className="text-[9px] font-mono text-[var(--t2)] bg-[var(--ra)] p-3 rounded-2xl overflow-x-auto whitespace-pre max-h-40 border border-[var(--bd)]/40">
{`[
  {
    "id": "UPSC-PYQ-0051",
    "source_question_number": 12,
    "year": "2022",
    "chapter_id": 2,
    "chapter": "Medieval Indian History",
    "section_id": 2,
    "section": "Politics and Society",
    "question": "With reference to Mogul India, ...",
    "options": {
      "a": "Option A",
      "b": "Option B",
      "c": "Option C",
      "d": "Option D"
    },
    "correct_option": "d",
    "explanation": "Detailed explanation..."
  }
]`}
                </pre>
              </div>

              {/* File Upload Zone */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold block">
                  Upload JSON File
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileLoad(file);
                  }}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-3 ${
                    isDragging 
                      ? 'border-emerald-500 bg-emerald-500/10' 
                      : 'border-[var(--bd)] bg-[var(--ra)]/10 hover:bg-[var(--ra)]/20'
                  }`}
                  onClick={() => document.getElementById('pyq-file-upload')?.click()}
                >
                  <input
                    type="file"
                    id="pyq-file-upload"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileLoad(file);
                    }}
                  />
                  <div className={`p-3 rounded-full ${isDragging ? 'bg-emerald-500/20 text-emerald-500' : 'bg-[var(--ra)] text-[var(--t3)]'}`}>
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--t1)]">
                      Drag & drop your PYQ JSON file here, or <span className="text-emerald-500 hover:underline">browse</span>
                    </p>
                    <p className="text-[10px] text-[var(--t3)] mt-0.5">Supports standard .json files containing central PYQ array</p>
                  </div>
                </div>
              </div>

              {/* Paste Field */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-mono tracking-wider text-[var(--t3)] font-bold block">
                  Or Paste JSON Array Here
                </label>
                <textarea
                  className="w-full h-44 p-3 font-mono text-xs bg-[var(--ra)]/30 border border-[var(--bd)] rounded-2xl focus:outline-none focus:border-[var(--gd)] transition resize-none placeholder:text-[var(--t3)]/60 text-[var(--t1)]"
                  placeholder='[{ "id": "UPSC-PYQ-...", ... }]'
                  value={importPastedJson}
                  onChange={(e) => setImportPastedJson(e.target.value)}
                />
              </div>

              {/* Status Notifications */}
              {importErrorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-500 rounded-2xl text-xs flex items-center gap-2.5 font-serif animate-fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{importErrorMsg}</span>
                </div>
              )}

              {importSuccessMsg && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 rounded-2xl text-xs flex items-center gap-2.5 font-serif animate-fade-in">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{importSuccessMsg}</span>
                </div>
              )}

            </div>

            {/* Footer buttons */}
            <div className="p-5 border-t border-[var(--bd)] bg-[var(--ra)]/30 flex gap-3">
              <button
                onClick={() => {
                  setImportPastedJson('');
                  setImportErrorMsg('');
                  setImportSuccessMsg('');
                }}
                className="px-4 py-2.5 border border-[var(--bd)] hover:bg-[var(--ra)] text-xs font-mono font-bold uppercase rounded-xl transition cursor-pointer text-[var(--t2)]"
              >
                Clear Input
              </button>
              <button
                onClick={handleImportCentralPyqs}
                className="flex-1 py-2.5 bg-emerald-600 text-white hover:bg-emerald-500 text-xs font-bold uppercase tracking-wider rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Process & Import Questions
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
