import React, { useState } from 'react';
import { 
  Check, X, HelpCircle, Layers, RefreshCw, Plus, 
  Trash2, AlertCircle, Bookmark, Sparkles, Trophy, Upload, Copy
} from 'lucide-react';
import { Flashcard, SubjectType, Chapter } from '../types';
import { callGemini } from '../utils/gemini';
import { renderFormattedMarkdown } from '../utils/markdown';

interface LeitnerRevisionTabProps {
  flashcards: Flashcard[];
  chapters?: Chapter[];
  onUpdateFlashcard: (card: Flashcard) => void;
  onAddFlashcard: (card: Omit<Flashcard, 'id' | 'createdAt' | 'streak'>) => void;
  onDeleteFlashcard: (id: string) => void;
  onDeleteMultipleFlashcards?: (ids: string[]) => void;
  planner?: Record<string, any>;
  completedChapters?: Record<string, string>;
}

const BOX_DETAILS = [
  { num: 1, name: 'Box 1: Daily', interval: 'Review every 24 Hours', color: 'border-red-500/50 text-red-500 bg-red-500/10' },
  { num: 2, name: 'Box 2: Primary', interval: 'Review every 2 Days', color: 'border-amber-500/50 text-amber-500 bg-amber-500/10' },
  { num: 3, name: 'Box 3: Intermediate', interval: 'Review every 5 Days', color: 'border-indigo-500/50 text-indigo-400 bg-indigo-500/10' },
  { num: 4, name: 'Box 4: Advanced', interval: 'Review every 9 Days', color: 'border-teal-500/50 text-teal-400 bg-teal-500/10' },
  { num: 5, name: 'Box 5: Mastered', interval: 'Review every 15 Days', color: 'border-emerald-500/50 text-emerald-500 bg-emerald-500/10' }
];

export default function LeitnerRevisionTab({
  flashcards,
  chapters = [],
  onUpdateFlashcard,
  onAddFlashcard,
  onDeleteFlashcard,
  onDeleteMultipleFlashcards,
  planner = {},
  completedChapters = {}
}: LeitnerRevisionTabProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addMode, setAddMode] = useState<'manual' | 'ai' | 'json'>('manual');
  const [studyMode, setStudyMode] = useState<'scheduled' | 'all'>('scheduled');
  const [showFreeStudyChapterModal, setShowFreeStudyChapterModal] = useState(false);
  const [selectedFreeStudyChapterId, setSelectedFreeStudyChapterId] = useState<string | null>(null);
  
  // State for organized collapsible directory structure
  const [expandedSubjs, setExpandedSubjs] = useState<Record<string, boolean>>({});
  const [expandedChaps, setExpandedChaps] = useState<Record<string, boolean>>({});
  const [expandedSecs, setExpandedSecs] = useState<Record<string, boolean>>({});
  const [selectedCardIds, setSelectedCardIds] = useState<Set<string>>(new Set<string>());
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    idsToDelete: string[];
  } | null>(null);

  const toggleSubj = (subj: string) => {
    setExpandedSubjs(prev => ({ ...prev, [subj]: !prev[subj] }));
  };

  const toggleChap = (chapKey: string) => {
    setExpandedChaps(prev => ({ ...prev, [chapKey]: !prev[chapKey] }));
  };

  const toggleSec = (secKey: string) => {
    setExpandedSecs(prev => ({ ...prev, [secKey]: !prev[secKey] }));
  };

  const toggleCardSelection = (cardId: string) => {
    setSelectedCardIds(prev => {
      const next = new Set(prev);
      if (next.has(cardId)) {
        next.delete(cardId);
      } else {
        next.add(cardId);
      }
      return next;
    });
  };

  const handleBatchDelete = () => {
    if (selectedCardIds.size === 0) return;
    const idsToDelete = Array.from(selectedCardIds);
    setConfirmModal({
      isOpen: true,
      title: "Delete Selected Flashcards",
      message: `Are you sure you want to delete the ${idsToDelete.length} selected flashcard(s)?`,
      idsToDelete
    });
  };

  const handleExecuteDelete = () => {
    if (!confirmModal || confirmModal.idsToDelete.length === 0) return;
    const ids = confirmModal.idsToDelete;
    if (onDeleteMultipleFlashcards) {
      onDeleteMultipleFlashcards(ids);
    } else {
      ids.forEach(id => onDeleteFlashcard(id));
    }
    setSelectedCardIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });
    setConfirmModal(null);
  };

  const organizedFlashcards = React.useMemo(() => {
    const tree: Record<string, Record<string, Record<string, Flashcard[]>>> = {};

    flashcards.forEach(card => {
      // 1. Normalize Subject
      let subj = card.subject || 'General';
      subj = subj.charAt(0).toUpperCase() + subj.slice(1).toLowerCase();
      if (subj === 'Science & tech') subj = 'Science & Tech';

      // 2. Identify Chapter Title
      let chapTitle = card.chapterTitle || 'General / Direct Flashcards';
      if (card.chapterId && chapters) {
        const chap = chapters.find(c => c.id === card.chapterId);
        if (chap) {
          chapTitle = chap.title;
        }
      }

      // 3. Identify Topic/Section Title
      let secTitle = card.topicTitle || 'General Recall';
      if (card.topicId && card.chapterId && chapters) {
        const chap = chapters.find(c => c.id === card.chapterId);
        if (chap) {
          const top = chap.topics?.find(t => t.id === card.topicId);
          if (top) {
            secTitle = top.title;
          }
        }
      }

      if (!tree[subj]) tree[subj] = {};
      if (!tree[subj][chapTitle]) tree[subj][chapTitle] = {};
      if (!tree[subj][chapTitle][secTitle]) tree[subj][chapTitle][secTitle] = [];

      tree[subj][chapTitle][secTitle].push(card);
    });

    return tree;
  }, [flashcards, chapters]);

  // Helpers to retrieve cards at various levels
  const getCardsInSubject = React.useCallback((subj: string): Flashcard[] => {
    const subTree = organizedFlashcards[subj] || {};
    const cards: Flashcard[] = [];
    Object.values(subTree as Record<string, Record<string, Flashcard[]>>).forEach(chMap => {
      Object.values(chMap as Record<string, Flashcard[]>).forEach(secList => {
        cards.push(...(secList as Flashcard[]));
      });
    });
    return cards;
  }, [organizedFlashcards]);

  const getCardsInChapter = React.useCallback((subj: string, chapTitle: string): Flashcard[] => {
    const chapTree = organizedFlashcards[subj]?.[chapTitle] || {};
    const cards: Flashcard[] = [];
    Object.values(chapTree as Record<string, Flashcard[]>).forEach(secList => {
      cards.push(...(secList as Flashcard[]));
    });
    return cards;
  }, [organizedFlashcards]);

  const getCardsInTopic = React.useCallback((subj: string, chapTitle: string, secTitle: string): Flashcard[] => {
    return organizedFlashcards[subj]?.[chapTitle]?.[secTitle] || [];
  }, [organizedFlashcards]);

  // Checkbox selection queries
  const isSubjectAllSelected = (subj: string) => {
    const cards = getCardsInSubject(subj);
    if (cards.length === 0) return false;
    return cards.every(c => selectedCardIds.has(c.id));
  };

  const isSubjectSomeSelected = (subj: string) => {
    const cards = getCardsInSubject(subj);
    return cards.some(c => selectedCardIds.has(c.id));
  };

  const isChapterAllSelected = (subj: string, chapTitle: string) => {
    const cards = getCardsInChapter(subj, chapTitle);
    if (cards.length === 0) return false;
    return cards.every(c => selectedCardIds.has(c.id));
  };

  const isChapterSomeSelected = (subj: string, chapTitle: string) => {
    const cards = getCardsInChapter(subj, chapTitle);
    return cards.some(c => selectedCardIds.has(c.id));
  };

  const isTopicAllSelected = (subj: string, chapTitle: string, secTitle: string) => {
    const cards = getCardsInTopic(subj, chapTitle, secTitle);
    if (cards.length === 0) return false;
    return cards.every(c => selectedCardIds.has(c.id));
  };

  const isTopicSomeSelected = (subj: string, chapTitle: string, secTitle: string) => {
    const cards = getCardsInTopic(subj, chapTitle, secTitle);
    return cards.some(c => selectedCardIds.has(c.id));
  };

  // Checkbox selection togglers
  const toggleSubjectSelection = (subj: string, e?: React.MouseEvent | React.ChangeEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInSubject(subj);
    const cardIds = cards.map(c => c.id);
    const allSelected = isSubjectAllSelected(subj);

    setSelectedCardIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        cardIds.forEach(id => next.delete(id));
      } else {
        cardIds.forEach(id => next.add(id));
      }
      return next;
    });
  };

  const toggleChapterSelection = (subj: string, chapTitle: string, e?: React.MouseEvent | React.ChangeEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInChapter(subj, chapTitle);
    const cardIds = cards.map(c => c.id);
    const allSelected = isChapterAllSelected(subj, chapTitle);

    setSelectedCardIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        cardIds.forEach(id => next.delete(id));
      } else {
        cardIds.forEach(id => next.add(id));
      }
      return next;
    });
  };

  const toggleTopicSelection = (subj: string, chapTitle: string, secTitle: string, e?: React.MouseEvent | React.ChangeEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInTopic(subj, chapTitle, secTitle);
    const cardIds = cards.map(c => c.id);
    const allSelected = isTopicAllSelected(subj, chapTitle, secTitle);

    setSelectedCardIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        cardIds.forEach(id => next.delete(id));
      } else {
        cardIds.forEach(id => next.add(id));
      }
      return next;
    });
  };

  // Group level Deletion handlers
  const handleDeleteSubject = (subj: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInSubject(subj);
    const cardIds = cards.map(c => c.id);
    if (cardIds.length === 0) return;
    setConfirmModal({
      isOpen: true,
      title: `Delete Subject "${subj}"`,
      message: `Are you sure you want to delete all ${cardIds.length} card(s) in Subject "${subj}"?`,
      idsToDelete: cardIds
    });
  };

  const handleDeleteChapter = (subj: string, chapTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInChapter(subj, chapTitle);
    const cardIds = cards.map(c => c.id);
    if (cardIds.length === 0) return;
    setConfirmModal({
      isOpen: true,
      title: `Delete Chapter "${chapTitle}"`,
      message: `Are you sure you want to delete all ${cardIds.length} card(s) in Chapter "${chapTitle}"?`,
      idsToDelete: cardIds
    });
  };

  const handleDeleteTopic = (subj: string, chapTitle: string, secTitle: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const cards = getCardsInTopic(subj, chapTitle, secTitle);
    const cardIds = cards.map(c => c.id);
    if (cardIds.length === 0) return;
    setConfirmModal({
      isOpen: true,
      title: `Delete Topic "${secTitle}"`,
      message: `Are you sure you want to delete all ${cardIds.length} card(s) in Topic "${secTitle}"?`,
      idsToDelete: cardIds
    });
  };

  const handleDeleteSingleCard = (cardId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setConfirmModal({
      isOpen: true,
      title: "Delete Flashcard",
      message: "Are you sure you want to delete this flashcard?",
      idsToDelete: [cardId]
    });
  };
  
  // Manual card inputs
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newSubject, setNewSubject] = useState<SubjectType>('Polity');

  // AI Generator states
  const [aiTopic, setAiTopic] = useState('');
  const [aiSubject, setAiSubject] = useState<SubjectType>('Polity');
  const [aiLoading, setAiLoading] = useState(false);
  const [generatedCards, setGeneratedCards] = useState<Array<{ front: string; back: string }>>([]);
  const [aiError, setAiError] = useState('');

  // JSON Import states
  const [jsonPasted, setJsonPasted] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [jsonSuccess, setJsonSuccess] = useState('');

  // Gather completed chapter IDs and their completion date
  const completedChaptersForLeitner = React.useMemo(() => {
    const completedIds = new Set<string>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (completedChapters) {
      Object.entries(completedChapters).forEach(([chapterId, dateStr]) => {
        const parts = dateStr.split('-');
        if (parts.length !== 3) return;
        const compDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        compDate.setHours(0, 0, 0, 0);

        // D+2 threshold: must be at least 2 days after completion
        const dPlusTwo = new Date(compDate);
        dPlusTwo.setDate(dPlusTwo.getDate() + 2);

        if (dPlusTwo <= today) {
          completedIds.add(chapterId);
        }
      });
    }
    return completedIds;
  }, [completedChapters]);

  // Filter due cards
  const now = new Date();
  const dueQueue = React.useMemo(() => {
    if (studyMode === 'all') {
      let filtered = [...flashcards];
      if (selectedFreeStudyChapterId) {
        filtered = filtered.filter(card => card.chapterId === selectedFreeStudyChapterId);
      }
      // Free Study Mode: return all cards sorted by box number ascending, so they start from Box 1
      return filtered.sort((a, b) => a.box - b.box);
    }

    // Standard Scheduled Mode (respects D+2 completed chapters & scheduled nextReviewDate)
    return flashcards.filter(card => {
      // If card belongs to a chapter, check if that chapter was completed in planner >= 2 days ago
      if (card.chapterId) {
        if (!completedChaptersForLeitner.has(card.chapterId)) {
          return false; // Not due/active yet because chapter was not completed >= 2 days ago
        }
      }

      const rDate = new Date(card.nextReviewDate);
      return rDate <= now;
    });
  }, [flashcards, studyMode, completedChaptersForLeitner, selectedFreeStudyChapterId]);

  const activeCard = dueQueue[0] || null;

  // Group chapters by subject for easy selection
  const chaptersBySubject = React.useMemo(() => {
    const groups: Record<string, Chapter[]> = {};
    chapters.forEach(chap => {
      const subj = chap.subject || 'General';
      const normalizedSubj = subj.charAt(0).toUpperCase() + subj.slice(1).toLowerCase();
      if (!groups[normalizedSubj]) groups[normalizedSubj] = [];
      groups[normalizedSubj].push(chap);
    });
    return groups;
  }, [chapters]);

  // Count flashcards for each chapter ID
  const flashcardCountsByChapter = React.useMemo(() => {
    const counts: Record<string, number> = {};
    flashcards.forEach(card => {
      if (card.chapterId) {
        counts[card.chapterId] = (counts[card.chapterId] || 0) + 1;
      }
    });
    return counts;
  }, [flashcards]);

  // Handle Promoting card (correct recall)
  const handlePromote = () => {
    if (!activeCard) return;

    const nextBox = Math.min(5, activeCard.box + 1);
    let intervalHours = 24;
    if (nextBox === 2) intervalHours = 48; // 2 days
    else if (nextBox === 3) intervalHours = 120; // 5 days
    else if (nextBox === 4) intervalHours = 216; // 9 days
    else if (nextBox === 5) intervalHours = 360; // 15 days

    const nextReview = new Date(Date.now() + intervalHours * 60 * 60 * 1000);

    const updatedCard: Flashcard = {
      ...activeCard,
      box: nextBox,
      streak: activeCard.streak + 1,
      nextReviewDate: nextReview.toISOString()
    };

    onUpdateFlashcard(updatedCard);
    setIsFlipped(false);
  };

  // Handle Demoting card (incorrect recall)
  const handleDemote = () => {
    if (!activeCard) return;

    // Leitner Rule: incorrect demotes all the way back to Box 1!
    const nextBox = 1;
    const nextReview = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const updatedCard: Flashcard = {
      ...activeCard,
      box: nextBox,
      streak: 0,
      nextReviewDate: nextReview.toISOString()
    };

    onUpdateFlashcard(updatedCard);
    setIsFlipped(false);
  };

  // Handle manual card addition
  const handleManualAddCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFront.trim() || !newBack.trim()) return;

    onAddFlashcard({
      front: newFront.trim(),
      back: newBack.trim(),
      subject: newSubject,
      box: 1,
      nextReviewDate: new Date().toISOString() // due immediately
    });

    setNewFront('');
    setNewBack('');
    setShowAddForm(false);
  };

  // AI Flashcards Generator trigger
  const handleGenerateAICards = async () => {
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiError('');
    setGeneratedCards([]);
    
    const prompt = `You are an expert UPSC CSE content creator. Generate exactly 5 high-yield Spaced-Repetition Active Recall flashcards for the UPSC subject "${aiSubject}" on the topic: "${aiTopic.trim()}".
Each card must consist of:
- front: A deep analytical or factual question (e.g., "What is the difference between Judicial Review and Judicial Activism?").
- back: The precise, high-yield structured answer citing relevant Articles, Supreme Court cases, or Commission reports if applicable.

Return ONLY a valid JSON array of objects with the structure:
[
  {
    "front": "string",
    "back": "string"
  }
]
Do not include any markdown backticks, explanations, or extra text. Return raw JSON.`;

    try {
      const res = await callGemini(prompt);
      let cleaned = res.trim();
      if (cleaned.startsWith('```json')) {
        cleaned = cleaned.substring(7);
      } else if (cleaned.startsWith('```')) {
        cleaned = cleaned.substring(3);
      }
      if (cleaned.endsWith('```')) {
        cleaned = cleaned.substring(0, cleaned.length - 3);
      }
      cleaned = cleaned.trim();

      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        setGeneratedCards(parsed);
      } else {
        throw new Error("Invalid output structure from AI. Please try again.");
      }
    } catch (err: any) {
      setAiError(err.message || "Failed to generate cards. Please ensure you have entered a valid Gemini API key.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleCommitAICards = () => {
    if (generatedCards.length === 0) return;
    generatedCards.forEach(c => {
      onAddFlashcard({
        front: c.front,
        back: c.back,
        subject: aiSubject,
        box: 1,
        nextReviewDate: new Date().toISOString()
      });
    });
    setGeneratedCards([]);
    setAiTopic('');
    setShowAddForm(false);
  };

  // Multiple JSON Bulk Files Import
  const handleBulkJsonFiles = (files: FileList | File[]) => {
    setJsonError('');
    setJsonSuccess('');
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    let filesRead = 0;
    const allImportedCards: Array<{ front: string; back: string; subject?: string; chapterTitle?: string; topicTitle?: string }> = [];

    fileArray.forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const parsed = JSON.parse(text);
          
          let cards: any[] = [];
          if (Array.isArray(parsed)) {
            cards = parsed;
          } else if (parsed.flashcards && Array.isArray(parsed.flashcards)) {
            cards = parsed.flashcards;
          } else if (parsed.cards && Array.isArray(parsed.cards)) {
            cards = parsed.cards;
          } else {
            throw new Error("JSON structure is unrecognised. Ensure it is an array or has a 'flashcards' list.");
          }

          cards.forEach((c: any) => {
            const front = c.front || c.question || c.q || "";
            const back = c.back || c.answer || c.a || c.solution || "";
            const subject = c.subject || c.category || "General";
            const chapterTitle = c.chapterTitle || c.chapter_title || c.chapter || "";
            const topicTitle = c.topicTitle || c.topic_title || c.topic || c.sectionTitle || c.section_title || c.section || "";
            if (front && back) {
              allImportedCards.push({ front, back, subject, chapterTitle, topicTitle });
            }
          });

          filesRead++;
          if (filesRead === fileArray.length) {
            if (allImportedCards.length > 0) {
              allImportedCards.forEach(c => {
                onAddFlashcard({
                  front: c.front,
                  back: c.back,
                  subject: (c.subject || 'General') as SubjectType,
                  chapterTitle: c.chapterTitle,
                  topicTitle: c.topicTitle,
                  box: 1,
                  nextReviewDate: new Date().toISOString()
                });
              });
              setJsonSuccess(`Successfully bulk imported ${allImportedCards.length} flashcards from ${fileArray.length} files!`);
            } else {
              setJsonError("No valid flashcards found. Objects must contain 'front'/'question' and 'back'/'answer' attributes.");
            }
          }
        } catch (err: any) {
          setJsonError(`Error parsing ${file.name}: ${err.message || 'Invalid format'}`);
        }
      };
      reader.readAsText(file);
    });
  };

  const handleJsonPasteImport = () => {
    setJsonError('');
    setJsonSuccess('');
    if (!jsonPasted.trim()) return;

    try {
      const parsed = JSON.parse(jsonPasted);
      let cards: any[] = [];
      if (Array.isArray(parsed)) {
        cards = parsed;
      } else if (parsed.flashcards && Array.isArray(parsed.flashcards)) {
        cards = parsed.flashcards;
      } else if (parsed.cards && Array.isArray(parsed.cards)) {
        cards = parsed.cards;
      } else {
        throw new Error("Must be an array of flashcards or have a 'flashcards' array attribute.");
      }

      let loaded = 0;
      cards.forEach((c: any) => {
        const front = c.front || c.question || c.q || "";
        const back = c.back || c.answer || c.a || c.solution || "";
        const subject = c.subject || c.category || "General";
        const chapterTitle = c.chapterTitle || c.chapter_title || c.chapter || "";
        const topicTitle = c.topicTitle || c.topic_title || c.topic || c.sectionTitle || c.section_title || c.section || "";
        if (front && back) {
          onAddFlashcard({
            front,
            back,
            subject: (subject || 'General') as SubjectType,
            chapterTitle,
            topicTitle,
            box: 1,
            nextReviewDate: new Date().toISOString()
          });
          loaded++;
        }
      });

      if (loaded > 0) {
        setJsonSuccess(`Successfully imported ${loaded} flashcards from pasted JSON text!`);
        setJsonPasted('');
      } else {
        setJsonError("No valid cards discovered. Use keys 'front' and 'back'.");
      }
    } catch (err: any) {
      setJsonError(`JSON Parse error: ${err.message}`);
    }
  };

  // Calculate box counts
  const getBoxCount = (boxNum: number) => {
    return flashcards.filter(c => c.box === boxNum).length;
  };

  return (
    <div id="leitner_revision_tab" className="space-y-6">
      
      {/* Leitner Dashboard Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-brand-navy/15 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-brand-navy">Leitner Active Recall System</h2>
          <p className="text-xs text-brand-slate font-serif">Systematically move complex facts from Box 1 (daily) to Box 5 (permanent long-term memory).</p>
        </div>
        <button
          onClick={() => {
            setShowAddForm(!showAddForm);
            setGeneratedCards([]);
            setJsonSuccess('');
            setJsonError('');
          }}
          className="bg-brand-navy hover:bg-brand-slate text-amber-200 border border-amber-500/30 px-3.5 py-2 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition self-start sm:self-auto shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showAddForm ? 'Close Drawer' : 'Add Spaced Recall Cards'}
        </button>
      </div>

      {/* Spaced Box Directory */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {BOX_DETAILS.map(box => {
          const count = getBoxCount(box.num);
          return (
            <div key={box.num} className={`p-3 rounded-lg border border-l-4 text-left shadow-2xs ${box.color}`}>
              <h4 className="text-[10px] uppercase tracking-wider font-bold">{box.name}</h4>
              <p className="text-[9px] font-serif italic opacity-75">{box.interval}</p>
              <div className="flex justify-between items-center mt-3 pt-1 border-t border-brand-navy/5">
                <span className="text-[10px] text-gray-500 font-mono">Current Stack</span>
                <span className="bg-brand-navy text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                  {count} Cards
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Spaced Card Add Form Drawer */}
      {showAddForm && (
        <div className="bg-white p-5 rounded-lg border border-brand-navy/10 text-left animate-fade-in shadow-xs space-y-4">
          
          {/* Form Tabs */}
          <div className="flex border-b border-[var(--bd)] pb-0.5 gap-2">
            {[
              { id: 'manual', label: '✍️ Manual creation' },
              { id: 'ai', label: '✨ AI spaced generator' },
              { id: 'json', label: '📁 JSON bulk import' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setAddMode(tab.id as any);
                  setJsonSuccess('');
                  setJsonError('');
                  setAiError('');
                }}
                className={`py-2 px-3 text-xs font-bold transition border-b-2 cursor-pointer ${
                  addMode === tab.id 
                    ? 'border-[var(--gd)] text-[var(--gd)] font-extrabold' 
                    : 'border-transparent text-[var(--t2)] hover:text-[var(--t1)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Mode A: Manual */}
          {addMode === 'manual' && (
            <form onSubmit={handleManualAddCard} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Front Question / Query Prompt</label>
                  <input 
                    type="text"
                    required
                    className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-gold font-semibold text-brand-navy"
                    placeholder="e.g. Which committee recommended the creation of the MPC?"
                    value={newFront}
                    onChange={(e) => setNewFront(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Subject mapping</label>
                  <select
                    className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs focus:outline-none text-brand-navy font-semibold"
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value as SubjectType)}
                  >
                    <option value="Polity">Polity (GS Paper II)</option>
                    <option value="History">History (GS Paper I)</option>
                    <option value="Economy">Economy (GS Paper III)</option>
                    <option value="Geography">Geography (GS Paper I)</option>
                    <option value="Environment">Environment (GS Paper III)</option>
                    <option value="Science & Tech">Science & Tech</option>
                    <option value="General">General (Syllabus Core)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Back Solution / Key Recall Answer</label>
                <textarea
                  required
                  className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs focus:outline-none font-serif text-brand-navy"
                  rows={2}
                  placeholder="Write the precise factual explanation that should be memorized..."
                  value={newBack}
                  onChange={(e) => setNewBack(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-brand-navy/10">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-3.5 py-1.5 text-xs text-brand-navy hover:bg-brand-cream rounded transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-brand-navy text-amber-200 border border-amber-500/30 px-4 py-1.5 rounded text-xs font-bold uppercase tracking-wider hover:bg-brand-slate transition cursor-pointer"
                >
                  Commit Flashcard
                </button>
              </div>
            </form>
          )}

          {/* Mode B: AI Generation */}
          {addMode === 'ai' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Topic or Subtopic Area</label>
                  <input 
                    type="text"
                    className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-gold font-semibold text-brand-navy"
                    placeholder="e.g. Finance Commission, Basic Structure Doctrine, Article 356"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Paper Subject Mapping</label>
                  <select
                    className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs focus:outline-none text-brand-navy font-semibold"
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value as SubjectType)}
                  >
                    <option value="Polity">Polity (GS Paper II)</option>
                    <option value="History">History (GS Paper I)</option>
                    <option value="Economy">Economy (GS Paper III)</option>
                    <option value="Geography">Geography (GS Paper I)</option>
                    <option value="Environment">Environment (GS Paper III)</option>
                    <option value="Science & Tech">Science & Tech</option>
                    <option value="General">General (Syllabus Core)</option>
                  </select>
                </div>
              </div>

              {aiError && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded border border-red-200">
                  {aiError}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleGenerateAICards}
                  disabled={aiLoading || !aiTopic.trim()}
                  className="bg-brand-navy text-amber-200 border border-amber-500/30 px-5 py-2 rounded text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition hover:bg-brand-slate disabled:opacity-50 cursor-pointer"
                >
                  {aiLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Creating high-yield recall cards...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Generate Spaced Recall Deck
                    </>
                  )}
                </button>
              </div>

              {/* AI Generated Preview list */}
              {generatedCards.length > 0 && (
                <div className="border border-brand-navy/10 rounded-xl overflow-hidden bg-brand-cream/40 p-4 space-y-3.5">
                  <div className="flex justify-between items-center border-b border-brand-navy/10 pb-2">
                    <span className="text-[10px] uppercase font-bold text-brand-navy font-mono">Generated Deck Preview ({generatedCards.length} Cards)</span>
                    <button
                      onClick={handleCommitAICards}
                      className="bg-[var(--ok)] text-white px-3 py-1 rounded text-[10px] font-bold uppercase hover:opacity-90"
                    >
                      Import to Boxes
                    </button>
                  </div>
                  <div className="divide-y divide-brand-navy/5 max-h-60 overflow-y-auto space-y-2.5">
                    {generatedCards.map((c, idx) => (
                      <div key={idx} className="pt-2 text-xs space-y-1 text-left">
                        <div className="font-bold text-brand-navy flex gap-1 items-start">
                          <span className="shrink-0">Q:</span>
                          <div className="flex-1">{renderFormattedMarkdown(c.front)}</div>
                        </div>
                        <div className="font-serif italic text-brand-slate flex gap-1 items-start">
                          <span className="shrink-0">A:</span>
                          <div className="flex-1">{renderFormattedMarkdown(c.back)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mode C: JSON Import (Pasted or Multi-file Upload) */}
          {addMode === 'json' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Drag and Drop multiple JSON files */}
                <div className="border-2 border-dashed border-brand-navy/20 hover:border-brand-gold rounded-xl p-5 flex flex-col items-center justify-center text-center space-y-2.5 bg-brand-cream/35">
                  <Upload className="w-8 h-8 text-brand-gold animate-bounce" />
                  <div className="text-xs">
                    <p className="font-bold text-brand-navy">Upload Multiple JSON Files</p>
                    <p className="text-[10px] text-gray-500 font-serif">Select or drag & drop recall lists</p>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept=".json"
                    onChange={(e) => e.target.files && handleBulkJsonFiles(e.target.files)}
                    className="hidden"
                    id="bulk_flash_input"
                  />
                  <label
                    htmlFor="bulk_flash_input"
                    className="bg-brand-navy text-amber-200 px-3 py-1.5 rounded text-[10px] font-bold uppercase cursor-pointer border border-amber-500/30 hover:bg-brand-slate"
                  >
                    Select Files
                  </label>
                </div>

                {/* Paste RAW JSON text */}
                <div className="space-y-1.5 flex flex-col justify-between">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Paste Raw JSON Deck Array</label>
                    <textarea
                      rows={5}
                      className="w-full bg-brand-cream border border-brand-navy/20 rounded p-2 text-xs font-mono focus:outline-none"
                      placeholder='[&#10;  { "front": "Q1?", "back": "A1", "subject": "Polity" }&#10;]'
                      value={jsonPasted}
                      onChange={(e) => setJsonPasted(e.target.value)}
                    />
                  </div>
                  <button
                    onClick={handleJsonPasteImport}
                    disabled={!jsonPasted.trim()}
                    className="w-full bg-brand-navy text-amber-200 border border-amber-500/30 py-2 rounded text-xs font-bold uppercase hover:bg-brand-slate disabled:opacity-50 cursor-pointer"
                  >
                    Parse & Import Paste
                  </button>
                </div>
              </div>

              {jsonSuccess && (
                <div className="bg-green-50 text-[var(--ok)] text-xs p-3 rounded border border-green-200">
                  {jsonSuccess}
                </div>
              )}

              {jsonError && (
                <div className="bg-red-50 text-red-700 text-xs p-3 rounded border border-red-200">
                  {jsonError}
                </div>
              )}
            </div>
          )}

        </div>
      )}

      {/* Main Spaced Revision Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">

        
        {/* Memory Deck Recall Box */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-brand-navy/10 overflow-hidden shadow-sm flex flex-col justify-between min-h-[350px]">
          <div className="bg-brand-navy text-white px-4 py-3.5 border-b-2 border-brand-gold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-gold" />
              <h3 className="font-display font-bold text-sm text-white uppercase tracking-wider">
                {studyMode === 'scheduled' 
                  ? 'Scheduled Active Recall Deck' 
                  : selectedFreeStudyChapterId 
                    ? `Free Study: ${chapters.find(c => c.id === selectedFreeStudyChapterId)?.title || 'Selected Topic'}`
                    : 'Unlimited Free Study Deck'}
              </h3>
            </div>
            <span className="text-[10px] bg-white/10 text-amber-300 border border-amber-400/30 px-2.5 py-1 rounded font-mono font-bold">
              Due Queue: {dueQueue.length}
            </span>
          </div>

          {/* Mode Selector Tabs */}
          <div className="bg-[var(--ra)] border-b border-[var(--bd)] p-2 flex gap-1.5">
            <button
              onClick={() => {
                setStudyMode('scheduled');
                setIsFlipped(false);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                studyMode === 'scheduled'
                  ? 'bg-[var(--gd)] text-[var(--bg)] shadow-sm font-extrabold'
                  : 'bg-[var(--sur)] text-[var(--t1)] border border-[var(--bd)] hover:border-[var(--gd)]'
              }`}
            >
              📅 Scheduled (D+2 & Intervals)
            </button>
            <button
              onClick={() => {
                setStudyMode('all');
                setIsFlipped(false);
                setShowFreeStudyChapterModal(true);
              }}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                studyMode === 'all'
                  ? 'bg-[var(--gd)] text-[var(--bg)] shadow-sm font-extrabold'
                  : 'bg-[var(--sur)] text-[var(--t1)] border border-[var(--bd)] hover:border-[var(--gd)]'
              }`}
            >
              ⚡ Free Study (Any Card, Any Time)
            </button>
          </div>

          {studyMode === 'all' && (
            <div className="bg-[var(--ra)] border-b border-[var(--bd)] px-4 py-2 flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-[var(--t2)] font-medium">
                {selectedFreeStudyChapterId ? (
                  <>
                    Testing Chapter: <strong className="text-[var(--t1)] font-bold font-serif">{chapters.find(c => c.id === selectedFreeStudyChapterId)?.title}</strong>
                  </>
                ) : (
                  <>Testing: <strong className="text-[var(--t1)] font-bold">All Preloaded Chapters (Mixed)</strong></>
                )}
              </span>
              <button 
                onClick={() => setShowFreeStudyChapterModal(true)}
                className="px-2.5 py-1 bg-[var(--sur)] border border-[var(--bd)] rounded-lg text-[10px] font-bold text-[var(--t1)] hover:border-[var(--gd)] transition cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-2.5 h-2.5 text-[var(--gd)]" />
                Select Chapter
              </button>
            </div>
          )}

          {activeCard ? (
            <div className="p-6 flex-1 flex flex-col justify-center items-center">
              
              {/* Flashcard Animation Container */}
              <div 
                className={`w-full max-w-md min-h-[220px] rounded-2xl border-2 p-6 flex flex-col justify-between text-center cursor-pointer transition-all duration-300 transform select-none relative shadow-lg ${
                  isFlipped 
                    ? 'bg-slate-900 border-amber-400 text-white shadow-xl' 
                    : 'bg-[var(--sur)] border-[var(--gd)] text-[var(--t1)] hover:border-[var(--gd)] shadow-md'
                }`}
                onClick={() => setIsFlipped(!isFlipped)}
              >
                {/* Classical card background patterns */}
                <div className="absolute inset-2 border border-amber-500/20 rounded-xl pointer-events-none"></div>

                <div>
                  <span className={`text-[9px] uppercase tracking-wider font-mono font-bold px-2 py-0.5 rounded-md ${
                    isFlipped ? 'bg-amber-400 text-slate-950' : 'bg-[var(--gd)]/20 text-[var(--gd)]'
                  }`}>
                    {activeCard.subject} • Box {activeCard.box}
                  </span>
                  
                  {activeCard.streak > 0 && (
                    <span className="text-[9px] text-gray-400 font-mono block mt-1.5">
                      🔥 Correct Streak: {activeCard.streak}
                    </span>
                  )}
                </div>

                <div className="py-6 px-4 text-left max-h-[320px] overflow-y-auto w-full flex flex-col items-center justify-center">
                  {!isFlipped ? (
                    <div className="text-sm sm:text-base font-bold font-sans tracking-tight leading-relaxed text-center break-words w-full text-[var(--t1)]">
                      {renderFormattedMarkdown(activeCard.front)}
                    </div>
                  ) : (
                    <div 
                      className="text-xs sm:text-sm font-serif leading-relaxed italic text-gray-100 break-words w-full text-left"
                      style={{ 
                        '--t1': '#ffffff', 
                        '--t2': '#f3f4f6', 
                        '--t3': '#e5e7eb' 
                      } as React.CSSProperties}
                    >
                      {renderFormattedMarkdown(activeCard.back)}
                    </div>
                  )}
                </div>

                <div className="text-[9px] uppercase tracking-widest font-mono text-gray-400">
                  {isFlipped ? 'Click to view question' : 'Click to flip solution'}
                </div>
              </div>

              {/* Solution evaluator buttons */}
              <div className="w-full max-w-md mt-6 grid grid-cols-2 gap-4 animate-fade-in">
                {!isFlipped ? (
                  <button
                    onClick={() => setIsFlipped(true)}
                    className="col-span-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold border border-indigo-400 py-3.5 rounded-xl text-xs uppercase tracking-wider transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Flip and Reveal Fact
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleDemote}
                      className="bg-red-600 hover:bg-red-700 text-white font-extrabold border border-red-500 py-3.5 rounded-xl text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <X className="w-4 h-4 stroke-[3]" />
                      Failed Recall
                    </button>
                    <button
                      onClick={handlePromote}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold border border-emerald-500 py-3.5 rounded-xl text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                      Perfect Recall
                    </button>
                  </>
                )}
              </div>

            </div>
          ) : (
            <div className="p-10 text-center space-y-4 my-auto">
              <div className="mx-auto w-16 h-16 bg-green-50 border border-green-400 rounded-full flex items-center justify-center text-green-600 animate-pulse">
                <Trophy className="w-8 h-8" />
              </div>
              <div className="max-w-xs mx-auto">
                <p className="text-sm font-bold text-brand-navy">Review Schedule Cleared!</p>
                <p className="text-xs text-brand-slate font-serif mt-1 leading-relaxed">
                  Congratulations. Your memory cards are completely up to date for all five Leitner boxes. 
                </p>
              </div>
              <button
                onClick={() => {
                  setStudyMode('all');
                  setIsFlipped(false);
                  setShowFreeStudyChapterModal(true);
                }}
                className="bg-brand-navy text-amber-200 border border-amber-500/30 px-4 py-2 rounded-xl text-xs font-bold uppercase hover:bg-brand-slate transition mt-2 cursor-pointer"
              >
                Switch to Free Study Mode & Keep Practicing
              </button>
              <p className="text-[11px] text-gray-400 italic">
                Pro-Tip: Visit the <strong>Chapter Reader</strong> and use the AI Drawer "Flashcard Maker" to populate more active recall items dynamically.
              </p>
            </div>
          )}
        </div>

        {/* Full Deck Directory List */}
        <div className="bg-white rounded-lg border border-brand-navy/10 p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="border-b border-brand-navy/10 pb-1.5 mb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-brand-navy">
                Leitner Deck Directory ({flashcards.length})
              </h3>
              {flashcards.length > 0 && (
                <div className="flex items-center gap-2 shrink-0">
                  {selectedCardIds.size > 0 ? (
                    <>
                      <span className="text-[10px] font-mono font-bold bg-red-500/10 text-red-700 px-2 py-0.5 rounded-md">
                        {selectedCardIds.size} Selected
                      </span>
                      <button
                        onClick={handleBatchDelete}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-600 text-white hover:bg-red-700 font-bold text-[10px] rounded-lg transition cursor-pointer shadow-sm"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                        <span>Delete Selected</span>
                      </button>
                      <button
                        onClick={() => setSelectedCardIds(new Set())}
                        className="text-[10px] text-gray-500 hover:text-brand-navy underline cursor-pointer"
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setSelectedCardIds(new Set(flashcards.map(c => c.id)))}
                      className="text-[10px] text-brand-navy hover:underline font-bold cursor-pointer"
                    >
                      Select All ({flashcards.length})
                    </button>
                  )}
                </div>
              )}
            </div>

            {flashcards.length === 0 ? (
              <div className="text-center py-12 text-gray-400 italic text-xs">
                Your flashcard deck is empty. Create some manually above or generate them via AI inside the reader!
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {Object.keys(organizedFlashcards).map(subj => {
                  const subTree = organizedFlashcards[subj];
                  const isSubjExpanded = !!expandedSubjs[subj];
                  
                  // Count total cards in this subject
                  let subjCardCount = 0;
                  Object.values(subTree).forEach((ch: any) => {
                    Object.values(ch).forEach((sec: any) => {
                      subjCardCount += sec.length;
                    });
                  });

                  const subjSelected = isSubjectAllSelected(subj);
                  const subjPartial = isSubjectSomeSelected(subj) && !subjSelected;

                  return (
                    <div key={subj} className="border border-brand-navy/10 rounded-lg overflow-hidden bg-white shadow-2xs">
                      {/* Subject Header */}
                      <div className="w-full p-2.5 bg-brand-cream/80 hover:bg-brand-cream flex items-center justify-between text-xs font-bold text-brand-navy transition">
                        <div className="flex items-center gap-2 font-sans truncate pr-2">
                          <input
                            type="checkbox"
                            checked={subjSelected}
                            ref={(el) => {
                              if (el) {
                                el.indeterminate = subjPartial;
                              }
                            }}
                            onChange={(e) => toggleSubjectSelection(subj, e)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-4 h-4 rounded border-gray-300 text-brand-navy accent-brand-navy focus:ring-brand-navy cursor-pointer shrink-0"
                            title="Select all cards in this Subject"
                          />
                          <button
                            type="button"
                            onClick={() => toggleSubj(subj)}
                            className="flex items-center gap-1.5 cursor-pointer truncate hover:underline text-left"
                          >
                            <span className="text-[14px]">📁</span>
                            <span className="truncate">{subj}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-mono bg-[var(--gd)] text-[var(--bg)] px-2 py-0.5 rounded-full font-bold shadow-2xs">
                            {subjCardCount} Cards
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSubject(subj, e)}
                            className="p-1 text-red-600 hover:bg-red-100/60 rounded transition cursor-pointer border border-transparent hover:border-red-200"
                            title={`Delete Subject "${subj}" and all ${subjCardCount} cards`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleSubj(subj)}
                            className="text-[10px] text-gray-400 hover:text-brand-navy p-1 cursor-pointer"
                          >
                            {isSubjExpanded ? '▼' : '▶'}
                          </button>
                        </div>
                      </div>

                      {/* Subject Content */}
                      {isSubjExpanded && (
                        <div className="pl-3 pr-2 py-2 bg-white space-y-2 border-t border-brand-navy/5">
                          {Object.keys(subTree).map(chapTitle => {
                            const chapTree = subTree[chapTitle];
                            const chapKey = `${subj}::${chapTitle}`;
                            const isChapExpanded = !!expandedChaps[chapKey];

                            // Count total cards in this chapter
                            let chapCardCount = 0;
                            Object.values(chapTree).forEach((sec: any) => {
                              chapCardCount += sec.length;
                            });

                            const matchingChap = chapters.find(c => c.title === chapTitle);
                            const chapId = matchingChap?.id;

                            const chapSelected = isChapterAllSelected(subj, chapTitle);
                            const chapPartial = isChapterSomeSelected(subj, chapTitle) && !chapSelected;

                            return (
                              <div key={chapTitle} className="border border-brand-navy/5 rounded bg-gray-50/50">
                                {/* Chapter Row */}
                                <div className="w-full flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition p-1.5 gap-2">
                                  <div className="flex items-center gap-2 flex-1 min-w-0 pr-2">
                                    <input
                                      type="checkbox"
                                      checked={chapSelected}
                                      ref={(el) => {
                                        if (el) {
                                          el.indeterminate = chapPartial;
                                        }
                                      }}
                                      onChange={(e) => toggleChapterSelection(subj, chapTitle, e)}
                                      onClick={(e) => e.stopPropagation()}
                                      className="w-3.5 h-3.5 rounded border-gray-300 text-brand-navy accent-brand-navy focus:ring-brand-navy cursor-pointer shrink-0"
                                      title="Select all cards in this Chapter"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => toggleChap(chapKey)}
                                      className="flex-1 text-left flex items-center gap-1.5 text-[11px] font-semibold text-brand-slate transition truncate cursor-pointer hover:underline"
                                    >
                                      <span className="text-[12px] shrink-0">📖</span>
                                      <span className="truncate">{chapTitle}</span>
                                      <span className="text-[9px] font-mono bg-brand-slate/40 text-brand-teal px-1 rounded font-bold shrink-0">
                                        {chapCardCount}
                                      </span>
                                    </button>
                                  </div>

                                  {chapCardCount > 0 && (
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      {chapId && (
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedFreeStudyChapterId(chapId);
                                            setStudyMode('all');
                                            setIsFlipped(false);
                                            // Scroll smoothly to top of the screen
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                          }}
                                          className="px-2.5 py-1 bg-[var(--gd)] text-[var(--bg)] hover:opacity-90 text-[9px] font-bold rounded-lg transition cursor-pointer flex items-center gap-1 border border-[var(--gd)]/30 shadow-xs"
                                        >
                                          <Sparkles className="w-2.5 h-2.5 text-[var(--bg)] animate-pulse" />
                                          <span>Start Revision</span>
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={(e) => handleDeleteChapter(subj, chapTitle, e)}
                                        className="p-1 text-red-600 hover:bg-red-50 rounded transition cursor-pointer border border-transparent hover:border-red-100"
                                        title={`Delete Chapter "${chapTitle}" and all ${chapCardCount} cards`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => toggleChap(chapKey)}
                                        className="text-[9px] text-gray-400 hover:text-brand-navy p-1 cursor-pointer"
                                      >
                                        {isChapExpanded ? '▼' : '▶'}
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {/* Chapter Content */}
                                {isChapExpanded && (
                                  <div className="pl-3 pr-1 py-1.5 space-y-1.5 bg-white border-t border-brand-navy/5">
                                    {Object.keys(chapTree).map(secTitle => {
                                      const secCards = chapTree[secTitle];
                                      const secKey = `${subj}::${chapTitle}::${secTitle}`;
                                      const isSecExpanded = !!expandedSecs[secKey];

                                      const secSelected = isTopicAllSelected(subj, chapTitle, secTitle);
                                      const secPartial = isTopicSomeSelected(subj, chapTitle, secTitle) && !secSelected;

                                      return (
                                        <div key={secTitle} className="space-y-1">
                                          {/* Section Header */}
                                          <div className="w-full py-1 px-1.5 rounded hover:bg-gray-50 flex items-center justify-between text-[10px] text-gray-600 font-medium transition">
                                            <div className="flex items-center gap-1.5 font-sans truncate pr-2 min-w-0 flex-1">
                                              <input
                                                type="checkbox"
                                                checked={secSelected}
                                                ref={(el) => {
                                                  if (el) {
                                                    el.indeterminate = secPartial;
                                                  }
                                                }}
                                                onChange={(e) => toggleTopicSelection(subj, chapTitle, secTitle, e)}
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-3 h-3 rounded border-gray-300 text-brand-navy accent-brand-navy focus:ring-brand-navy cursor-pointer shrink-0"
                                                title="Select all cards in this Topic"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => toggleSec(secKey)}
                                                className="flex items-center gap-1 truncate text-left cursor-pointer hover:underline"
                                              >
                                                <span className="text-[10px]">📑</span>
                                                <span className="truncate">{secTitle}</span>
                                              </button>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                              <span className="text-[9px] font-mono text-gray-400 font-bold">
                                                ({secCards.length})
                                              </span>
                                              <button
                                                type="button"
                                                onClick={(e) => handleDeleteTopic(subj, chapTitle, secTitle, e)}
                                                className="p-0.5 text-red-600 hover:bg-red-50 rounded transition cursor-pointer border border-transparent hover:border-red-100"
                                                title={`Delete Topic "${secTitle}" and all ${secCards.length} cards`}
                                              >
                                                <Trash2 className="w-3 h-3" />
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => toggleSec(secKey)}
                                                className="text-[8px] text-gray-400 hover:text-brand-navy p-0.5 cursor-pointer"
                                              >
                                                {isSecExpanded ? '▼' : '▶'}
                                              </button>
                                            </div>
                                          </div>

                                          {/* Section Cards */}
                                          {isSecExpanded && (
                                            <div className="pl-3.5 pr-0.5 py-1 space-y-1.5 border-l border-brand-navy/5">
                                              {secCards.map(card => (
                                                <div key={card.id} className="p-2 bg-brand-cream/45 border border-brand-navy/5 rounded flex items-start gap-2.5 text-left animate-fade-in">
                                                  <input
                                                    type="checkbox"
                                                    checked={selectedCardIds.has(card.id)}
                                                    onChange={() => toggleCardSelection(card.id)}
                                                    className="mt-1 w-3.5 h-3.5 rounded border-gray-300 text-brand-navy accent-brand-navy focus:ring-brand-navy shrink-0 cursor-pointer"
                                                  />
                                                  <div className="min-w-0 flex-1 space-y-0.5">
                                                    <div className="flex items-center gap-1">
                                                      <span className="text-[8px] font-mono font-bold bg-brand-slate text-brand-teal px-1 rounded shrink-0">
                                                        Box {card.box}
                                                      </span>
                                                      {card.streak > 0 && (
                                                        <span className="text-[8px] font-mono text-brand-gold shrink-0">
                                                          🔥 {card.streak}
                                                        </span>
                                                      )}
                                                    </div>
                                                    <p className="text-[11px] font-bold text-brand-navy leading-snug">{card.front}</p>
                                                    <p className="text-[10px] text-gray-500 font-serif italic leading-relaxed line-clamp-2">{card.back}</p>
                                                  </div>

                                                  <button
                                                    onClick={(e) => handleDeleteSingleCard(card.id, e)}
                                                    className="text-red-700 hover:bg-red-50 p-1 rounded transition shrink-0 border border-transparent hover:border-red-100 cursor-pointer"
                                                    title="Delete recall card"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-amber-50 p-3 rounded border border-brand-gold/30 text-[10px] text-amber-900 leading-relaxed space-y-1">
            <p className="font-bold flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
              Standard Leitner Spaced Intervals:
            </p>
            <p>Cards answered correctly advance by 1 box and are deferred further. Cards failed are immediately demoted back to Box 1 for daily recall practice.</p>
          </div>
        </div>

      </div>

      {/* Free Study Chapter Selection Popup Modal */}
      {showFreeStudyChapterModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white border border-brand-navy/15 rounded-3xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative flex flex-col">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-brand-navy/5">
              <div>
                <h3 className="font-display font-bold text-base text-brand-navy flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-brand-gold animate-pulse" />
                  Select Free Study Topic
                </h3>
                <p className="text-xs text-brand-slate font-sans mt-0.5">
                  Select a chapter to practice its specific spaced-repetition memory deck
                </p>
              </div>
              <button 
                onClick={() => setShowFreeStudyChapterModal(false)}
                className="p-1.5 rounded-xl hover:bg-brand-cream text-brand-slate transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 overflow-y-auto py-5 space-y-6 max-h-[55vh] pr-1">
              
              {/* Option 1: All Chapters Mixed */}
              <div 
                onClick={() => {
                  setSelectedFreeStudyChapterId(null);
                  setShowFreeStudyChapterModal(false);
                }}
                className={`p-4 rounded-2xl border-2 cursor-pointer transition text-left flex items-center justify-between gap-4 ${
                  selectedFreeStudyChapterId === null 
                    ? 'bg-brand-cream border-brand-gold shadow-sm' 
                    : 'bg-brand-cream/30 border-brand-navy/5 hover:border-brand-gold/30'
                }`}
              >
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-brand-navy font-sans">
                    📚 Mix Deck: All Chapters & Direct Cards
                  </h4>
                  <p className="text-xs text-brand-slate">
                    Test yourself on all active memory cards across all subjects simultaneously.
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-[var(--gd)] text-[var(--bg)] border border-[var(--gd)]/25 rounded-lg text-[10px] font-mono font-bold shrink-0">
                  {flashcards.length} Cards
                </span>
              </div>

              {/* Subject Wise Chapters Grid */}
              {Object.keys(chaptersBySubject).length === 0 ? (
                <div className="text-center py-8 text-brand-slate text-xs font-sans">
                  No preloaded chapters found. Create chapters in the library or import JSON files to practice.
                </div>
              ) : (
                <div className="space-y-5 text-left">
                  {(Object.entries(chaptersBySubject) as [string, Chapter[]][]).map(([subj, chaps]) => (
                    <div key={subj} className="space-y-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--gd)] font-mono block border-b border-[var(--bd)] pb-1">
                        {subj} Cabinet
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {chaps.map(chap => {
                          const count = flashcardCountsByChapter[chap.id] || 0;
                          const isSelected = selectedFreeStudyChapterId === chap.id;
                          return (
                            <div 
                              key={chap.id}
                              onClick={() => {
                                setSelectedFreeStudyChapterId(chap.id);
                                setShowFreeStudyChapterModal(false);
                              }}
                              className={`p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between space-y-2 ${
                                isSelected 
                                  ? 'bg-brand-cream border-brand-gold/60 ring-1 ring-brand-gold/40' 
                                  : 'bg-white border-brand-navy/5 hover:border-brand-gold/25 hover:bg-brand-cream/10'
                              }`}
                            >
                              <div className="space-y-0.5">
                                <h5 className="text-xs font-bold text-brand-navy font-serif line-clamp-1">
                                  {chap.title}
                                </h5>
                                <p className="text-[10px] text-brand-slate line-clamp-2">
                                  {chap.description || 'No description provided.'}
                                </p>
                              </div>
                              <div className="flex justify-between items-center text-[9px] font-mono">
                                <span className="text-brand-slate">
                                  Vol. {chap.metadata?.chapter_number || '1'}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full font-bold ${
                                  count > 0 ? 'bg-brand-teal/10 text-brand-teal' : 'bg-brand-navy/5 text-brand-slate'
                                }`}>
                                  {count} Card{count !== 1 ? 's' : ''}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-brand-navy/5 flex justify-end">
              <button 
                onClick={() => setShowFreeStudyChapterModal(false)}
                className="px-4 py-2 bg-[var(--gd)] text-[var(--bg)] border border-[var(--gd)]/30 rounded-xl text-xs font-bold font-sans hover:opacity-90 transition cursor-pointer"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Confirmation Modal for Deletion */}
      {confirmModal?.isOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white border border-brand-navy/15 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl relative">
            <div className="flex items-center gap-3 border-b border-brand-navy/10 pb-3">
              <div className="p-2.5 bg-red-100 text-red-600 rounded-xl border border-red-200 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-base text-brand-navy">{confirmModal.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed mt-0.5">{confirmModal.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition cursor-pointer border border-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDelete}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
