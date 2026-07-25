import React, { useState } from 'react';
import { UPSCState } from '../types';
import { callGemini, getStoredGeminiModel } from '../utils/gemini';
import { 
  Sparkles, 
  RefreshCw, 
  History, 
  ChevronDown, 
  ChevronUp, 
  Send, 
  AlertTriangle, 
  Check, 
  BookOpen,
  ArrowRight,
  Sparkle
} from 'lucide-react';

interface HistoryItem {
  id: string;
  timestamp: string;
  content: string;
  promptUsed: string;
  isAdjustment?: boolean;
}

interface AIGeneratedSectionProps {
  chapterId: string;
  topicId: string;
  sectionType: string;
  topicTitle: string;
  chapterTitle: string;
  readContext: string;
  state: UPSCState;
  onSaveState: (newState: UPSCState | ((prev: UPSCState) => UPSCState)) => void;
  sectionTitle: string;
  sectionInstruction: string;
  renderContent: (content: string, isLatest: boolean) => React.ReactNode;
  
  // Custom headers/actions
  customControls?: React.ReactNode;
  placeholderText?: string;
  
  // Options for specific tab triggers
  onGenerateStart?: () => void;
  onGenerateSuccess?: (content: string) => void;
  
  // Flag indicating if we can search/ground (e.g. for CA)
  enableGoogleSearch?: boolean;
}

export default function AIGeneratedSection({
  chapterId,
  topicId,
  sectionType,
  topicTitle,
  chapterTitle,
  readContext,
  state,
  onSaveState,
  sectionTitle,
  sectionInstruction,
  renderContent,
  customControls,
  placeholderText = "This section is empty. Click Generate below to use Gemini AI to generate high-yield content.",
  onGenerateStart,
  onGenerateSuccess,
  enableGoogleSearch = false,
}: AIGeneratedSectionProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [adjustPrompt, setAdjustPrompt] = useState('');
  const [showAdjust, setShowAdjust] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  // Toggle for factual grounding on adjustments
  const [groundWithContext, setGroundWithContext] = useState(false);
  
  // Warning for chapter level generation
  const [showChapterWarning, setShowChapterWarning] = useState(false);
  const [useChapterLevel, setUseChapterLevel] = useState(false);

  const storageKey = `${chapterId}_${topicId}_${sectionType}`;
  const record = state.aiGeneratedContent?.[storageKey];
  const currentContent = record?.current || '';
  const historyList = record?.history || [];

  // Find selected active historical item (defaults to current if not specified, but we can allow viewing old ones)
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);

  const displayedContent = selectedHistoryId 
    ? (historyList.find(h => h.id === selectedHistoryId)?.content || currentContent)
    : currentContent;

  const isViewingLatest = !selectedHistoryId || selectedHistoryId === historyList[0]?.id;

  // Retrieve current active chapter for chapter-level text context
  const activeChapter = state.chapters.find(c => c.id === chapterId);

  // Retrieve matching newspaper mapper articles
  const getNewspaperArticlesText = (): string => {
    try {
      const raw = localStorage.getItem('cseguide_nm_articles');
      if (!raw) return '';
      const articles = JSON.parse(raw);
      const keywords = topicTitle.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      
      const scored = articles.map((art: any) => {
        let score = 0;
        const textToSearch = `${art.headline} ${art.quick_summary} ${art.why_relevant} ${(art.keywords || []).join(' ')}`.toLowerCase();
        keywords.forEach(kw => {
          if (textToSearch.includes(kw)) score += 2;
        });
        return { art, score };
      });
      
      const relevant = scored
        .filter((item: any) => item.score > 0)
        .sort((a: any, b: any) => b.score - a.score)
        .map((item: any) => item.art)
        .slice(0, 3);

      if (relevant.length === 0) return '';
      
      return `\nRELEVANT NEWSPAPER MAPPER ARTICLES CONTEXT:\n` + relevant.map((a: any, i: number) => {
        return `Article ${i+1}: ${a.headline} (${a.date})\nSummary: ${a.quick_summary}\nDetail Notes: ${a.detail_markdown}\nUPSC Relevance: ${a.why_relevant}`;
      }).join('\n---\n');
    } catch (e) {
      console.error(e);
      return '';
    }
  };

  const handleGenerate = async (isRegenerate = false, customUserPrompt?: string) => {
    setLoading(true);
    setError(null);
    if (onGenerateStart) onGenerateStart();

    try {
      let prompt = '';
      const activeModel = getStoredGeminiModel();
      const isAdjustment = !!customUserPrompt;

      // Calculate context block (Default topic level context unless chapter-level requested)
      let contextText = readContext;
      if (useChapterLevel && activeChapter) {
        contextText = activeChapter.topics.map(t => `Topic: ${t.title}\n${t.full_text || t.raw_text || ''}`).join('\n\n');
      }

      // Add newspaper mapper articles for current affairs tab
      let extraNewspaperContext = '';
      if (sectionType === 'ca') {
        extraNewspaperContext = getNewspaperArticlesText();
      }

      if (!isAdjustment) {
        // First Generation or complete Re-generation
        prompt = `Topic Title: ${topicTitle}
Chapter Title: ${chapterTitle}
Section Type to Generate: ${sectionType} (Title: ${sectionTitle})

Topic Read Section Context:
---
${contextText}
---
${extraNewspaperContext}

SECTION SPECIFIC GENERATION INSTRUCTIONS:
${sectionInstruction}

Please output your response. If a JSON array is required, output ONLY the raw JSON array of objects conforming to the requested schema. If markdown text is required, output beautiful, rich, professional study content formatted in clean Markdown.`;
      } else {
        // Adjustment Prompt
        prompt = `You are adjusting existing generated content for a UPSC Civil Services study section.
        
Topic Title: ${topicTitle}
Section: ${sectionTitle}

Existing Content:
---
${currentContent}
---

User Requested Custom Correction/Adjustment:
"${customUserPrompt}"

${groundWithContext ? `FACTUAL GROUNDING CONTEXT (Topic Study Text):\n---\n${contextText}\n---` : 'Note: Maintain the general stylistic format, making only the requested additions or edits.'}

IMPORTANT ADJUSTMENT INSTRUCTION:
Apply the user's requested changes directly to the existing content. 
Return the full updated content matching the original output format (if it was JSON, return the fully corrected JSON; if it was markdown, return the fully revised markdown). Do not include conversational preambles. Output ONLY the complete revised content.`;
      }

      // Model Call
      const resultText = await callGemini(
        prompt, 
        activeModel, 
        enableGoogleSearch ? undefined : undefined // Call handles internal configuration
      );

      if (!resultText || resultText.startsWith('Error:')) {
        throw new Error(resultText || 'AI response was empty.');
      }

      // Prepare new history item
      const newItem: HistoryItem = {
        id: `gen-${Date.now()}`,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        content: resultText,
        promptUsed: customUserPrompt || (useChapterLevel ? 'Chapter-level Generation' : 'Topic-level Generation'),
        isAdjustment
      };

      // Update state
      onSaveState((prevState) => {
        const updatedAIContent = { ...(prevState.aiGeneratedContent || {}) };
        const existingRecord = updatedAIContent[storageKey] || { current: '', history: [] };
        const updatedHistory = [newItem, ...existingRecord.history];
        updatedAIContent[storageKey] = {
          current: resultText,
          history: updatedHistory
        };
        return {
          ...prevState,
          aiGeneratedContent: updatedAIContent
        };
      });

      setSelectedHistoryId(null); // Reset view to latest
      setAdjustPrompt('');
      setShowAdjust(false);
      if (onGenerateSuccess) onGenerateSuccess(resultText);

    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An error occurred during generation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistoryVersion = (id: string) => {
    setSelectedHistoryId(id);
    setShowHistory(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Panel with Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--bd)] pb-3.5">
        <div className="space-y-1 text-left">
          <h3 className="font-sans font-bold text-sm text-[var(--t1)] uppercase tracking-wide flex items-center gap-2">
            <Sparkle className="w-4 h-4 text-[var(--gd)] fill-[var(--gd)]/20" />
            {sectionTitle}
          </h3>
          <p className="text-[10px] font-mono text-[var(--t3)]">
            {currentContent ? `Generated on request • ${historyList.length} version(s)` : 'Awaiting AI generation'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {customControls}

          {/* History / Versioning Button */}
          {historyList.length > 1 && (
            <div className="relative">
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--bd)] bg-[var(--sur)] text-[var(--t2)] text-xs hover:text-[var(--t1)] transition font-mono"
              >
                <History className="w-3.5 h-3.5 text-[var(--gd)]" />
                <span>V.{historyList.length - historyList.findIndex(h => h.id === (selectedHistoryId || historyList[0]?.id))}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              {showHistory && (
                <div className="absolute right-0 mt-1.5 w-64 bg-[var(--sur)] border border-[var(--bd)] rounded-2xl shadow-xl z-50 overflow-hidden divide-y divide-[var(--bd)] max-h-80 overflow-y-auto animate-fade-in text-left">
                  <div className="p-2.5 text-[10px] font-bold text-[var(--t3)] uppercase font-mono tracking-wider bg-[var(--ra)]">
                    Version History
                  </div>
                  {historyList.map((h, idx) => {
                    const revIndex = historyList.length - idx;
                    const isSelected = selectedHistoryId === h.id || (!selectedHistoryId && idx === 0);
                    return (
                      <button
                        key={h.id}
                        onClick={() => handleSelectHistoryVersion(h.id)}
                        className={`w-full p-3 text-left hover:bg-[var(--ra)] transition flex flex-col gap-1 text-xs ${isSelected ? 'bg-[var(--ra)] border-l-2 border-l-[var(--gd)]' : ''}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-[var(--gd)] text-[10px]">V.{revIndex} {h.isAdjustment ? '(Adjusted)' : '(Base)'}</span>
                          <span className="text-[9px] text-[var(--t3)]">{h.timestamp.split(',')[1]?.trim() || h.timestamp}</span>
                        </div>
                        <p className="text-[11px] text-[var(--t2)] truncate italic">
                          "{h.promptUsed}"
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Chapter-Level Toggle Option (Warning trigger) */}
          {!currentContent && (
            <button
              onClick={() => {
                if (!useChapterLevel) {
                  setShowChapterWarning(true);
                } else {
                  setUseChapterLevel(false);
                }
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono transition ${useChapterLevel ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' : 'bg-[var(--sur)] border-[var(--bd)] text-[var(--t2)] hover:text-[var(--t1)]'}`}
            >
              {useChapterLevel ? '⚡ Chapter Level' : 'Topic Level'}
            </button>
          )}
        </div>
      </div>

      {/* Chapter Warning Dialog */}
      {showChapterWarning && (
        <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-2xl space-y-3 text-left animate-fade-in">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-sans font-bold text-xs text-amber-500 uppercase tracking-wider">Chapter-level Generation Warning</h4>
              <p className="text-xs text-[var(--t2)] leading-relaxed">
                Using the entire chapter as context will significantly increase token usage, resulting in longer response times. We recommend sticking to the <strong>Topic level</strong> unless you specifically need cross-topic grounding.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2 text-xs">
            <button
              onClick={() => setShowChapterWarning(false)}
              className="px-3 py-1 bg-[var(--ra)] border border-[var(--bd)] text-[var(--t2)] rounded-lg hover:text-[var(--t1)] transition font-mono"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setUseChapterLevel(true);
                setShowChapterWarning(false);
              }}
              className="px-3 py-1 bg-amber-500 text-[var(--bg)] rounded-lg hover:opacity-90 transition font-bold font-mono"
            >
              Proceed
            </button>
          </div>
        </div>
      )}

      {/* Main Content Render Area */}
      <div className="min-h-40 relative">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg)]/80 backdrop-blur-xs rounded-2xl z-20">
            <RefreshCw className="w-8 h-8 text-[var(--gd)] animate-spin" />
            <div className="text-center space-y-1">
              <span className="font-sans font-bold text-xs text-[var(--t1)] block">Consulting Gemini Expert...</span>
              <span className="text-[10px] font-mono text-[var(--t3)] block max-w-sm px-4">
                {adjustPrompt ? `Applying corrections: "${adjustPrompt}"` : `Reading study context and framing optimal GS-syllabus material...`}
              </span>
            </div>
          </div>
        ) : null}

        {error && (
          <div className="p-4 mb-4 bg-red-500/5 border border-red-500/20 text-[var(--er)] text-xs rounded-2xl text-left flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <span className="font-bold">Generation Failed:</span>
              <p className="leading-relaxed text-[var(--t2)]">{error}</p>
              <button 
                onClick={() => handleGenerate(false, adjustPrompt || undefined)}
                className="bg-[var(--er)] text-[var(--bg)] font-bold px-3 py-1 rounded-lg text-[10px] uppercase hover:opacity-95"
              >
                Retry Request
              </button>
            </div>
          </div>
        )}

        {/* Content body */}
        {displayedContent ? (
          <div className="space-y-6">
            {/* Version banner if viewing previous history */}
            {!isViewingLatest && (
              <div className="p-3 bg-amber-500/5 border border-amber-500/20 text-amber-500 text-xs rounded-xl flex justify-between items-center font-mono">
                <span>⚠️ Viewing an archived older version</span>
                <button
                  onClick={() => setSelectedHistoryId(null)}
                  className="font-bold underline uppercase tracking-wider text-[10px] hover:opacity-80"
                >
                  Restore Latest
                </button>
              </div>
            )}

            {/* Rendered output */}
            <div className="animate-fade-in text-left">
              {renderContent(displayedContent, isViewingLatest)}
            </div>

            {/* Generation Controls: Regenerate and Custom Adjust (Only visible on latest) */}
            {isViewingLatest && (
              <div className="pt-4 border-t border-[var(--bd)]/60 flex flex-wrap items-center justify-between gap-3">
                <button
                  onClick={() => handleGenerate(true)}
                  disabled={loading}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[var(--ra)] border border-[var(--bd)] text-[var(--t1)] hover:bg-[var(--bd)]/20 transition rounded-xl text-xs font-bold font-sans cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[var(--gd)]" />
                  <span>Regenerate Section</span>
                </button>

                <button
                  onClick={() => setShowAdjust(!showAdjust)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[var(--sur)] border border-[var(--gd)] text-[var(--gd)] hover:bg-[var(--gd)]/5 transition rounded-xl text-xs font-bold font-sans cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Adjust / Factual Correct</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Empty / Trigger State */
          <div className="py-16 px-4 bg-[var(--sur)] border border-dashed border-[var(--bd)] rounded-3xl text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-[var(--gd)]/5 flex items-center justify-center mx-auto border border-[var(--gd)]/20">
              <Sparkles className="w-6 h-6 text-[var(--gd)]" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h4 className="font-sans font-bold text-sm text-[var(--t1)]">AI Study Assistant Awaiting</h4>
              <p className="text-xs text-[var(--t3)] leading-relaxed font-serif">
                {placeholderText}
              </p>
            </div>
            <button
              onClick={() => handleGenerate(false)}
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[var(--gd)] text-[var(--bg)] rounded-full text-xs font-bold uppercase tracking-wider hover:opacity-95 shadow-md shadow-[var(--gd)]/10 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Section</span>
            </button>
          </div>
        )}
      </div>

      {/* Custom Prompt / Adjust Feature Drawer */}
      {showAdjust && isViewingLatest && (
        <div className="p-4 bg-[var(--ra)] border border-[var(--bd)] rounded-2xl text-left space-y-4 animate-fade-in">
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-mono font-bold text-[var(--gd)] block">Gemini Custom Adjuster</span>
            <h4 className="font-sans font-bold text-xs text-[var(--t1)]">Tell Gemini what changes you want</h4>
            <p className="text-[11px] text-[var(--t3)]">
              Refine the generated text, explain a specific subtopic further, simplify, or rewrite in a preferred formatting.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g., Rewrite this in a tabbed tabular format, or include Supreme Court case Article 21 details..."
              value={adjustPrompt}
              onChange={(e) => setAdjustPrompt(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && adjustPrompt.trim() && handleGenerate(true, adjustPrompt)}
              className="flex-1 bg-[var(--sur)] text-[var(--t1)] border border-[var(--bd)] rounded-xl p-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-[var(--gd)]"
            />
            <button
              onClick={() => adjustPrompt.trim() && handleGenerate(true, adjustPrompt)}
              disabled={loading || !adjustPrompt.trim()}
              className="bg-[var(--gd)] text-[var(--bg)] px-4 py-2.5 rounded-xl text-xs font-bold uppercase hover:opacity-90 disabled:opacity-50 flex items-center gap-1 shrink-0"
            >
              <span>Submit</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Toggle factual grounding */}
          <div className="flex items-center gap-2 text-xs font-mono select-none">
            <input
              type="checkbox"
              id="grounding_chk"
              checked={groundWithContext}
              onChange={(e) => setGroundWithContext(e.target.checked)}
              className="rounded-sm accent-[var(--gd)] cursor-pointer"
            />
            <label htmlFor="grounding_chk" className="text-[var(--t2)] cursor-pointer">
              Factual Grounding (Send read section study context to Gemini)
            </label>
            <span className="text-[10px] text-[var(--t3)]">
              (Leave unchecked for style-only / formatting changes)
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
