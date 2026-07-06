import React, { useState, useMemo } from 'react';
import { 
  Award, BookOpen, Layers, Sparkles, CheckCircle2, 
  HelpCircle, FileText, ChevronDown, ChevronRight, Check,
  BookMarked, BrainCircuit, PenTool, Lightbulb, MessageSquare, StickyNote,
  AlertCircle, Zap
} from 'lucide-react';
import { Folder, Chapter, Topic, TopicProgress } from '../types';

interface ProgressTrackerTabProps {
  folders: Folder[];
  chapters: Chapter[];
  topicProgress: Record<string, TopicProgress>;
  onToggleProgress?: (topicId: string, field: keyof TopicProgress) => void;
  onNavigateToTopicTab?: (chapterId: string, topicId: string, tab: string) => void;
}

export default function ProgressTrackerTab({
  folders,
  chapters,
  topicProgress,
  onToggleProgress,
  onNavigateToTopicTab
}: ProgressTrackerTabProps) {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [expandedChapter, setExpandedChapter] = useState<string | null>(null);
  const [matrixMode, setMatrixMode] = useState<'chapter' | 'topic'>('chapter');
  const [topicSearch, setTopicSearch] = useState<string>('');
  const [topicFilter, setTopicFilter] = useState<'all' | 'completed' | 'in-progress' | 'unread'>('all');

  // Group chapters by subject (from folders)
  const subjects = Array.from(new Set(folders.map(f => f.subject || f.name)));

  // Calculate global stats
  const totalChapters = chapters.length;
  let totalTopics = 0;
  let topicsRead = 0;
  let slidesViewed = 0;
  let conceptsCompleted = 0;
  let flashcardsCompleted = 0;
  let pyqsCompleted = 0;
  let notesTaken = 0;

  chapters.forEach(ch => {
    if (ch.topics) {
      ch.topics.forEach(t => {
        totalTopics++;
        const prog = topicProgress[t.id];
        if (prog) {
          if (prog.read) topicsRead++;
          if (prog.slides) slidesViewed++;
          if (prog.concepts) conceptsCompleted++;
          if (prog.flashcards) flashcardsCompleted++;
          if (prog.pyq && Object.keys(prog.pyq).length > 0) pyqsCompleted++;
          if (prog.notes && prog.notes.trim()) notesTaken++;
        }
      });
    }
  });

  const overallProgressPercent = totalTopics > 0 ? Math.round((topicsRead / totalTopics) * 100) : 0;

  const handleToggle = (topicId: string, field: keyof TopicProgress) => {
    if (onToggleProgress) {
      onToggleProgress(topicId, field);
    }
  };

  return (
    <div id="progress_tracker_tab" className="space-y-6 text-left">
      
      {/* 1. Global Progress Overview Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-brand-navy/15 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-navy">Academic Progress Matrix</h2>
          <p className="text-xs text-brand-slate font-serif">A comprehensive, real-time audit of your syllabus coverage and cognitive mastery by paper, subject, and micro-topic.</p>
        </div>
        
        {/* Overall Completion Circle/Badge */}
        <div className="bg-brand-navy text-amber-200 border border-amber-500/30 px-4 py-2 rounded-xl flex items-center gap-3 shadow-md self-start md:self-auto">
          <Award className="w-5 h-5 text-amber-400 animate-bounce" />
          <div>
            <span className="text-[10px] uppercase font-mono tracking-wider block opacity-75">Syllabus Coverage</span>
            <span className="text-lg font-mono font-extrabold">{overallProgressPercent}% Complete</span>
          </div>
        </div>
      </div>

      {/* 2. Bento Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-brand-navy/10 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-brand-navy">
            <BookOpen className="w-4 h-4 text-brand-gold" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Topics Mastered</span>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-mono font-bold text-brand-navy">{topicsRead} / {totalTopics}</p>
            <p className="text-[9px] font-serif text-gray-500 italic mt-0.5">Chapters read in full detail</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-brand-navy/10 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-brand-navy">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Key Concepts</span>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-mono font-bold text-brand-navy">{conceptsCompleted} / {totalTopics}</p>
            <p className="text-[9px] font-serif text-gray-500 italic mt-0.5">Constitutional schemas audited</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-brand-navy/10 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-brand-navy">
            <BrainCircuit className="w-4 h-4 text-brand-teal" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Spaced Recalls</span>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-mono font-bold text-brand-navy">{flashcardsCompleted} / {totalTopics}</p>
            <p className="text-[9px] font-serif text-gray-500 italic mt-0.5">Leitner decks revision active</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-brand-navy/10 shadow-3xs flex flex-col justify-between">
          <div className="flex items-center gap-2 text-brand-navy">
            <StickyNote className="w-4 h-4 text-purple-600" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-slate">Personal Notes</span>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-mono font-bold text-brand-navy">{notesTaken} / {totalTopics}</p>
            <p className="text-[9px] font-serif text-gray-500 italic mt-0.5">Detailed notes draft-synced</p>
          </div>
        </div>
      </div>

      {/* Weak Topic Detection Panel */}
      {(() => {
        const weakTopics = React.useMemo(() => {
          const list: {
            chapterId: string;
            chapterTitle: string;
            topicId: string;
            topicTitle: string;
            accuracy: number;
            attempts: number;
            lastDate?: string;
          }[] = [];

          chapters.forEach(ch => {
            (ch.topics || []).forEach(t => {
              const prog = topicProgress[t.id];
              if (prog?.mcqAttempts) {
                let total = 0;
                let correct = 0;
                let latestDateStr = '';
                Object.values(prog.mcqAttempts).forEach(attempts => {
                  if (attempts && attempts.length > 0) {
                    const lastAttempt = attempts[attempts.length - 1];
                    total++;
                    if (lastAttempt.isCorrect) correct++;
                    if (!latestDateStr || lastAttempt.date > latestDateStr) {
                      latestDateStr = lastAttempt.date;
                    }
                  }
                });

                if (total > 0) {
                  const accuracy = (correct / total) * 100;
                  if (accuracy < 60) {
                    list.push({
                      chapterId: ch.id,
                      chapterTitle: ch.title,
                      topicId: t.id,
                      topicTitle: t.title,
                      accuracy,
                      attempts: total,
                      lastDate: latestDateStr
                    });
                  }
                }
              }
            });
          });

          // Filter by attempts >= 5, fallback to include lower if sparse
          const filtered = list.filter(item => item.attempts >= 5);
          const finalSelection = filtered.length >= 3 ? filtered : list;
          return finalSelection
            .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
            .slice(0, 5);
        }, [chapters, topicProgress]);

        if (weakTopics.length === 0) return null;

        return (
          <div className="bg-white rounded-xl border border-red-200 shadow-xs p-5 space-y-4 text-left">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle className="w-5 h-5 shrink-0 animate-pulse" />
              <div>
                <h3 className="font-serif font-bold text-sm text-gray-900 uppercase tracking-wide">Targeted Revision: Weak Topics Detected</h3>
                <p className="text-[10px] text-gray-500 font-mono">Accuracy below 60% based on active practice attempts</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {weakTopics.map(item => (
                <div key={item.topicId} className="p-3.5 rounded-xl bg-red-50/40 border border-red-100 flex flex-col justify-between gap-3 group hover:border-red-300 transition duration-150">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[9px] font-mono font-bold uppercase text-red-500 bg-red-100/60 px-1.5 py-0.5 rounded">
                        {Math.round(item.accuracy)}% Acc ({item.attempts} att)
                      </span>
                    </div>
                    <h4 className="font-sans font-bold text-xs text-gray-900 line-clamp-1 group-hover:text-red-600 transition">{item.topicTitle}</h4>
                    <p className="text-[10px] text-gray-500 font-serif line-clamp-1">{item.chapterTitle}</p>
                  </div>
                  
                  <button
                    onClick={() => onNavigateToTopicTab && onNavigateToTopicTab(item.chapterId, item.topicId, 'mcq')}
                    className="w-full py-1.5 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-[9px] uppercase tracking-wider rounded-lg transition text-center flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Zap className="w-3 h-3 fill-white" />
                    Practice Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* 3. Mode Toggle (Chapterwise vs Topicwise) */}
      <div className="flex border-b border-brand-navy/10 pb-px">
        <button
          onClick={() => setMatrixMode('chapter')}
          className={`pb-3 px-4 font-display font-bold text-xs uppercase tracking-wider transition relative ${
            matrixMode === 'chapter'
              ? 'text-brand-navy border-b-2 border-brand-navy'
              : 'text-brand-slate hover:text-brand-navy'
          }`}
        >
          📂 Chapter-wise Tracking ({totalChapters} Chapters)
        </button>
        <button
          onClick={() => setMatrixMode('topic')}
          className={`pb-3 px-4 font-display font-bold text-xs uppercase tracking-wider transition relative ${
            matrixMode === 'topic'
              ? 'text-brand-navy border-b-2 border-brand-navy'
              : 'text-brand-slate hover:text-brand-navy'
          }`}
        >
          🎯 Topic-wise Micro-Audit ({totalTopics} Topics)
        </button>
      </div>

      {matrixMode === 'chapter' ? (
        /* Chapterwise Progress View */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className="font-display font-bold text-sm text-brand-navy uppercase tracking-wide">Chapter Mastery Breakdown</h3>
              <p className="text-[10px] text-brand-slate font-serif">Aggregated completion of all modules inside each chapter.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chapters.map(ch => {
              const chTopics = ch.topics?.length || 0;
              const chRead = ch.topics?.filter(t => topicProgress[t.id]?.read).length || 0;
              const chPercent = chTopics > 0 ? Math.round((chRead / chTopics) * 100) : 0;
              const isMastered = chPercent === 100 && chTopics > 0;
              
              // Find parent folder and subject
              const folder = folders.find(f => f.id === ch.folderId);
              const subjectName = folder ? (folder.subject || folder.name) : 'General';

              return (
                <div 
                  key={ch.id} 
                  className={`p-4 rounded-xl border transition-all duration-200 bg-white ${
                    isMastered 
                      ? 'border-emerald-500 bg-emerald-50/10 shadow-3xs' 
                      : 'border-brand-navy/10 hover:border-brand-navy/30'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <div className="space-y-0.5">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wide text-brand-slate bg-brand-navy/5 px-1.5 py-0.5 rounded">
                        {subjectName}
                      </span>
                      <h4 className="font-sans font-bold text-sm text-brand-navy leading-snug mt-1">{ch.title}</h4>
                    </div>
                    {isMastered ? (
                      <span className="shrink-0 px-2 py-1 bg-emerald-500 text-white rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" /> Mastered
                      </span>
                    ) : (
                      <span className="shrink-0 px-2 py-1 bg-amber-500/10 text-amber-700 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider">
                        {chRead} / {chTopics} Topics
                      </span>
                    )}
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-brand-slate">Completion percentage</span>
                      <span className="font-bold text-brand-navy">{chPercent}%</span>
                    </div>
                    <div className="w-full bg-brand-navy/5 rounded-full h-2 overflow-hidden border border-brand-navy/5">
                      <div 
                        className={`h-full transition-all duration-300 ${isMastered ? 'bg-emerald-500' : 'bg-brand-gold'}`} 
                        style={{ width: `${chPercent}%` }} 
                      />
                    </div>
                  </div>

                  {/* Mini expandable topic list for chapter */}
                  <div className="mt-3.5 pt-2 border-t border-brand-navy/5">
                    <button
                      onClick={() => setExpandedChapter(expandedChapter === ch.id ? null : ch.id)}
                      className="text-[10px] text-brand-navy hover:underline font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                    >
                      {expandedChapter === ch.id ? 'Hide micro-topics' : 'Show micro-topics'}
                    </button>
                    {expandedChapter === ch.id && (
                      <div className="mt-2 space-y-1.5 animate-fade-in pl-1 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                        {(ch.topics || []).map(t => {
                          const isRead = topicProgress[t.id]?.read;
                          return (
                            <div key={t.id} className="flex justify-between items-center text-[11px] py-1 border-b border-gray-100 last:border-0">
                              <span className={`truncate max-w-[240px] ${isRead ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                                {t.title}
                              </span>
                              <button
                                onClick={() => handleToggle(t.id, 'read')}
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                  isRead 
                                    ? 'bg-emerald-500/10 text-emerald-600' 
                                    : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                                }`}
                              >
                                {isRead ? 'Completed' : 'Mark Done'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Topicwise Progress View */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="font-display font-bold text-sm text-brand-navy uppercase tracking-wide">Micro-Topic Audit Table</h3>
              <p className="text-[10px] text-brand-slate font-serif">Deep-dive into every micro-topic to track cognitive dimensions.</p>
            </div>
            
            {/* Filter and Search controls */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <input
                type="text"
                placeholder="Search topics..."
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                className="p-2 text-xs rounded-xl bg-white border border-brand-navy/10 text-brand-navy placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-brand-navy w-full sm:w-48"
              />
              <select
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value as any)}
                className="p-2 text-xs rounded-xl bg-white border border-brand-navy/10 text-brand-navy outline-none focus:ring-1 focus:ring-brand-navy w-full sm:w-36"
              >
                <option value="all">All Topics</option>
                <option value="completed">Completed Only</option>
                <option value="in-progress">In Progress</option>
                <option value="unread">Unread / New</option>
              </select>
            </div>
          </div>

          {/* Topics List Table/Grid */}
          {(() => {
            // Gather all topics flatten
            let allTopicsList: { topic: Topic; chapter: Chapter; folderName: string; progress: TopicProgress }[] = [];
            chapters.forEach(ch => {
              const folder = folders.find(f => f.id === ch.folderId);
              const fName = folder ? (folder.subject || folder.name) : 'General';
              (ch.topics || []).forEach(t => {
                const prog = topicProgress[t.id] || {
                  read: false,
                  slides: false,
                  concepts: false,
                  flashcards: false,
                  pyq: {},
                  notes: ""
                };
                allTopicsList.push({
                  topic: t,
                  chapter: ch,
                  folderName: fName,
                  progress: prog
                });
              });
            });

            // Filter
            if (topicSearch.trim()) {
              const q = topicSearch.toLowerCase();
              allTopicsList = allTopicsList.filter(item => 
                item.topic.title.toLowerCase().includes(q) || 
                item.chapter.title.toLowerCase().includes(q)
              );
            }

            if (topicFilter === 'completed') {
              allTopicsList = allTopicsList.filter(item => item.progress.read);
            } else if (topicFilter === 'unread') {
              allTopicsList = allTopicsList.filter(item => !item.progress.read);
            } else if (topicFilter === 'in-progress') {
              allTopicsList = allTopicsList.filter(item => 
                !item.progress.read && (item.progress.slides || item.progress.concepts || item.progress.flashcards)
              );
            }

            if (allTopicsList.length === 0) {
              return (
                <div className="p-12 text-center text-xs text-brand-slate italic bg-white rounded-xl border border-brand-navy/5">
                  No micro-topics match your filter or search query.
                </div>
              );
            }

            return (
              <div className="space-y-3">
                {allTopicsList.map(item => {
                  const prog = item.progress;
                  const hasPyqs = prog.pyq && Object.keys(prog.pyq).length > 0;
                  const hasNotes = prog.notes && prog.notes.trim();

                  return (
                    <div 
                      key={item.topic.id} 
                      className="p-3.5 bg-white border border-brand-navy/10 rounded-xl hover:border-brand-navy/30 transition duration-150 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 text-left"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-[9px] font-mono text-brand-slate">
                          <span className="px-1.5 py-0.5 bg-brand-navy/5 text-brand-navy rounded font-bold uppercase tracking-wider">{item.folderName}</span>
                          <span className="truncate max-w-[150px]">{item.chapter.title}</span>
                        </div>
                        <h4 className="font-sans font-bold text-xs text-brand-navy leading-snug">{item.topic.title}</h4>
                        {hasNotes && (
                          <p className="text-[10px] text-brand-slate font-serif italic max-w-lg border-l-2 border-brand-gold/40 pl-2 mt-1">
                            Notes: "{prog.notes}"
                          </p>
                        )}
                      </div>

                      {/* Interactive Audit Dimensions Checkboxes */}
                      <div className="flex flex-wrap gap-1.5 shrink-0">
                        {/* Read */}
                        <button 
                          onClick={() => handleToggle(item.topic.id, 'read')}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase transition duration-150 ${
                            prog.read 
                              ? 'bg-[var(--ok)]/10 text-[var(--ok)] border-[var(--ok)]/25' 
                              : 'bg-white text-gray-400 border-gray-200 hover:border-brand-navy/30'
                          }`}
                          title={prog.read ? "Completed Reading" : "Mark as Read"}
                        >
                          <BookOpen className="w-2.5 h-2.5 shrink-0" />
                          <span>Read</span>
                          {prog.read && <Check className="w-2 h-2 ml-0.5" />}
                        </button>

                        {/* Slides */}
                        <button 
                          onClick={() => handleToggle(item.topic.id, 'slides')}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase transition duration-150 ${
                            prog.slides 
                              ? 'bg-amber-500/10 text-amber-700 border-amber-500/25' 
                              : 'bg-white text-gray-400 border-gray-200 hover:border-brand-navy/30'
                          }`}
                          title={prog.slides ? "Slides Reviewed" : "Mark Slides Completed"}
                        >
                          <Layers className="w-2.5 h-2.5 shrink-0" />
                          <span>Slides</span>
                          {prog.slides && <Check className="w-2 h-2 ml-0.5" />}
                        </button>

                        {/* Concepts */}
                        <button 
                          onClick={() => handleToggle(item.topic.id, 'concepts')}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase transition duration-150 ${
                            prog.concepts 
                              ? 'bg-brand-navy/10 text-brand-navy border-brand-navy/25' 
                              : 'bg-white text-gray-400 border-gray-200 hover:border-brand-navy/30'
                          }`}
                          title={prog.concepts ? "Concepts Mastered" : "Mark Concepts Completed"}
                        >
                          <Lightbulb className="w-2.5 h-2.5 shrink-0" />
                          <span>Concepts</span>
                          {prog.concepts && <Check className="w-2 h-2 ml-0.5" />}
                        </button>

                        {/* Recall */}
                        <button 
                          onClick={() => handleToggle(item.topic.id, 'flashcards')}
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase transition duration-150 ${
                            prog.flashcards 
                              ? 'bg-brand-teal/10 text-brand-teal border-brand-teal/25' 
                              : 'bg-white text-gray-400 border-gray-200 hover:border-brand-navy/30'
                          }`}
                          title={prog.flashcards ? "Leitner Spaced Recalled" : "Mark Flashcards Completed"}
                        >
                          <BrainCircuit className="w-2.5 h-2.5 shrink-0" />
                          <span>Recall</span>
                          {prog.flashcards && <Check className="w-2 h-2 ml-0.5" />}
                        </button>

                        {/* PYQs */}
                        <div 
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase select-none ${
                            hasPyqs 
                              ? 'bg-purple-600/10 text-purple-700 border-purple-500/25' 
                              : 'bg-gray-50 text-gray-300 border-gray-100'
                          }`}
                        >
                          <HelpCircle className="w-2.5 h-2.5 shrink-0" />
                          <span>PYQs</span>
                        </div>

                        {/* Notes */}
                        <div 
                          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[9px] font-bold uppercase select-none ${
                            hasNotes 
                              ? 'bg-blue-600/10 text-blue-700 border-blue-500/25' 
                              : 'bg-gray-50 text-gray-300 border-gray-100'
                          }`}
                        >
                          <StickyNote className="w-2.5 h-2.5 shrink-0" />
                          <span>Notes</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

    </div>
  );
}
