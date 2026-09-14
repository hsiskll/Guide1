import React, { useState } from 'react';
import { 
  FileJson, CheckCircle2, AlertCircle, HelpCircle, ArrowRight,
  BookOpen, Layers, GraduationCap, Sparkles, Database, Plus, Check, Upload, FileText, Image as ImageIcon
} from 'lucide-react';
import { UPSCState, Chapter, Topic, MCQItem, PYQQuestion, Flashcard } from '../types';
import { PYQ_QUESTIONS } from '../data/pyqQuestions';
import { segmentTextbookMarkdown } from '../utils/textbookSegmenter';
import FigureManagerTab from './FigureManagerTab';

interface ImportCenterTabProps {
  state: UPSCState;
  onUpdateState: (updated: UPSCState) => void;
}

export default function ImportCenterTab({ state, onUpdateState }: ImportCenterTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<'chapter' | 'mcq_leitner' | 'pyq' | 'textbook' | 'figures'>('chapter');
  
  // Status states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Common input states
  const [pastedJson, setPastedJson] = useState('');
  
  // Chapter Import states
  const [targetFolderId, setTargetFolderId] = useState(state.folders?.[0]?.id || '');

  // MCQ/Leitner Import states
  const [selectedChapterId, setSelectedChapterId] = useState(state.chapters?.[0]?.id || '');
  const [selectedTopicId, setSelectedTopicId] = useState(state.chapters?.[0]?.topics?.[0]?.id || '');

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    
    // Read all files as Promises first to prevent any async state race conditions
    const readPromises = fileList.map((file: any) => {
      return new Promise<{ success: boolean; file: any; parsed?: any; segmentedChapters?: Chapter[]; segmentedFlashcards?: Flashcard[]; error?: string }>((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const text = event.target?.result as string;
          const fileNameLower = file.name.toLowerCase();

          if (fileNameLower.endsWith('.md') || fileNameLower.endsWith('.txt')) {
            const targetFolder = state.folders.find(f => f.id === targetFolderId) || state.folders[0];
            const segRes = segmentTextbookMarkdown(text, targetFolder.id, targetFolder.subject, file.name);
            resolve({ success: true, file, segmentedChapters: segRes.chapters, segmentedFlashcards: segRes.flashcards });
            return;
          }

          try {
            const parsed = JSON.parse(text);
            resolve({ success: true, file, parsed });
          } catch (err: any) {
            if (text && text.trim().length > 10) {
              const targetFolder = state.folders.find(f => f.id === targetFolderId) || state.folders[0];
              const segRes = segmentTextbookMarkdown(text, targetFolder.id, targetFolder.subject, file.name);
              if (segRes.chapters && segRes.chapters.length > 0) {
                resolve({ success: true, file, segmentedChapters: segRes.chapters, segmentedFlashcards: segRes.flashcards });
                return;
              }
            }
            resolve({ success: false, file, error: err.message });
          }
        };
        reader.onerror = () => {
          resolve({ success: false, file, error: "File reading error" });
        };
        reader.readAsText(file);
      });
    });

    Promise.all(readPromises).then((results) => {
      let tempState = { ...state };
      let chaptersImported: string[] = [];
      let flashcardsCount = 0;
      let mcqsCount = 0;
      let pyqsCount = 0;
      let errors: string[] = [];

      results.forEach((res) => {
        if (!res.success) {
          errors.push(`Failed parsing "${res.file.name}": ${res.error}`);
          return;
        }

        if (res.segmentedChapters && res.segmentedChapters.length > 0) {
          res.segmentedChapters.forEach(sc => {
            tempState.chapters = [...tempState.chapters, sc];
            chaptersImported.push(sc.title);
          });
          if (res.segmentedFlashcards && res.segmentedFlashcards.length > 0) {
            tempState.flashcards = [...(tempState.flashcards || []), ...res.segmentedFlashcards];
            flashcardsCount += res.segmentedFlashcards.length;
          }
          return;
        }

        const parsed = res.parsed;
        const file = res.file;

        try {
          // A. If parsed has topics or sections, it's a Chapter JSON
          if (parsed.topics || parsed.sections || parsed.chapter_title || parsed.metadata?.chapter_title) {
            const chapterTitle = parsed.title || parsed.metadata?.chapter_title || parsed.chapter_title || file.name.replace('.json', '');
            const chapterDesc = parsed.description || parsed.chapter_intro || "Imported Syllabus Chapter.";
            const chapterSource = parsed.source || parsed.metadata?.book || "Imported Resource";
            const chapterIntro = parsed.chapter_intro || parsed.description || "";
            const chapterBackground = parsed.chapter_background || "";
            const importedTopics = parsed.topics || parsed.sections || [];

            const targetFolder = tempState.folders.find(f => f.id === targetFolderId) || tempState.folders[0];
            const chNumber = parsed.metadata?.chapter_number || (tempState.chapters.length + 1);

            const cleanTopics: Topic[] = importedTopics.map((s: any, idx: number) => {
              let bodyText = String(s.full_text || s.raw_text || s.body || "");
              const topicTitle = s.title || `Topic ${idx + 1}`;
              const topicId = s.id || `t-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

              const rawFigs = Array.isArray(s.figures) ? s.figures : (Array.isArray(s.images) ? s.images : (s.figure ? [s.figure] : (s.image ? [s.image] : [])));
              rawFigs.forEach((f: any) => {
                let figId = '';
                let figCap = '';
                if (typeof f === 'string') {
                  if (f.includes('![')) {
                    if (!bodyText.includes(f)) {
                      bodyText += `\n\n${f}`;
                    }
                    return;
                  } else {
                    figId = f;
                    figCap = f;
                  }
                } else if (f && typeof f === 'object') {
                  figId = f.url || f.src || f.id || f.image_url || '';
                  figCap = f.caption || f.title || figId;
                }
                if (figId && !bodyText.includes(figId)) {
                  bodyText += `\n\n![fig:${figId}|${figCap}]`;
                }
              });

              const pyqIdsList = Array.isArray(s.pyq_ids) ? [...s.pyq_ids] : [];
              const pyqObjectsList = Array.isArray(s.pyqs) ? [...s.pyqs] : [];

              let flashcardSource = (Array.isArray(s.flashcards) && s.flashcards.length > 0)
                ? s.flashcards
                : (Array.isArray(s.leitner_cards) ? s.leitner_cards : []);

              if (flashcardSource.length === 0) {
                const generated: any[] = [];
                if (Array.isArray(s.key_concepts)) {
                  s.key_concepts.forEach((c: any) => {
                    if (c.concept && c.explanation) {
                      generated.push({
                        front: `What is the core meaning/concept of "${c.concept}"?`,
                        back: `${c.explanation}${c.article ? `\n\nReference Article: ${c.article}` : ''}`
                      });
                    }
                  });
                }
                if (generated.length === 0) {
                  generated.push({
                    front: `What is the primary study focus of "${topicTitle}"?`,
                    back: bodyText ? (bodyText.substring(0, 300) + '...') : `Syllabus topic: ${topicTitle}.`
                  });
                }
                flashcardSource = generated;
              }

              return {
                id: topicId,
                title: String(topicTitle),
                full_text: String(bodyText),
                order: typeof s.order === 'number' ? s.order : (idx + 1),
                key_concepts: Array.isArray(s.key_concepts) ? s.key_concepts : [],
                flashcards: Array.isArray(flashcardSource) ? flashcardSource : [],
                pyq_ids: pyqIdsList,
                pyqs: pyqObjectsList,
                mcqs: Array.isArray(s.mcqs) ? s.mcqs : [],
                mains_questions: Array.isArray(s.mains_questions) ? s.mains_questions : [],
                socratic_questions: Array.isArray(s.socratic_questions) ? s.socratic_questions : [],
                feynman_prompts: Array.isArray(s.feynman_prompts) ? s.feynman_prompts : [],
                ca_angles: Array.isArray(s.ca_angles) ? s.ca_angles : [],
                formula_box: Array.isArray(s.formula_box) ? s.formula_box : [],
                case_law: Array.isArray(s.case_law) ? s.case_law : [],
                mnemonics: Array.isArray(s.mnemonics) ? s.mnemonics : [],
                comparisons: Array.isArray(s.comparisons) ? s.comparisons : [],
                timeline: Array.isArray(s.timeline) ? s.timeline : [],
                see_also: Array.isArray(s.see_also) ? s.see_also : [],
                pre_test_mcq_ids: Array.isArray(s.pre_test_mcq_ids) ? s.pre_test_mcq_ids : [],
                lesson_slides: Array.isArray(s.lesson_slides) ? s.lesson_slides : [
                  {
                    slide_number: 1,
                    title: String(topicTitle),
                    type: "Overview",
                    content: String(bodyText).substring(0, 200) + "..."
                  }
                ]
              };
            });

            const newCh: Chapter = {
              id: `ch-imp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
              folderId: targetFolder?.id || 'f1',
              title: String(chapterTitle),
              description: String(chapterDesc),
              subject: targetFolder?.subject || 'Polity',
              source: String(chapterSource),
              metadata: {
                book: String(chapterSource),
                chapter_number: chNumber,
                chapter_title: String(chapterTitle),
                part: parsed.metadata?.part || '',
                articles: parsed.metadata?.articles || '',
                subject: targetFolder?.name || 'Polity'
              },
              topics: cleanTopics,
              chapter_intro: String(chapterIntro),
              chapter_background: String(chapterBackground),
              important_articles: Array.isArray(parsed.important_articles) ? parsed.important_articles : [],
              createdAt: new Date().toISOString()
            };

            const extractedFlashcards: Flashcard[] = [];
            (newCh.topics || []).forEach(topic => {
              if (topic.flashcards && Array.isArray(topic.flashcards)) {
                topic.flashcards.forEach((tf, tfIdx) => {
                  extractedFlashcards.push({
                    id: `fc-imported-${newCh.id}-${topic.id}-${tfIdx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                    chapterId: newCh.id,
                    topicId: topic.id,
                    chapterTitle: newCh.title,
                    topicTitle: topic.title,
                    front: tf.front,
                    back: tf.back,
                    subject: newCh.subject || 'General',
                    box: 1,
                    nextReviewDate: new Date().toISOString(),
                    createdAt: new Date().toISOString(),
                    streak: 0
                  });
                });
              }
            });

            tempState = {
              ...tempState,
              chapters: [...tempState.chapters, newCh],
              flashcards: [...(tempState.flashcards || []), ...extractedFlashcards]
            };
            chaptersImported.push(chapterTitle);
          } 
          // B. MCQ or Leitner
          else if (Array.isArray(parsed)) {
            const isLeitner = parsed.length > 0 && ('front' in parsed[0] || 'question' in parsed[0] && !('options' in parsed[0]));
            const isMCQList = parsed.length > 0 && 'options' in parsed[0];

            if (isLeitner) {
              const cleanCards: Flashcard[] = parsed.map((item: any, idx: number) => {
                return {
                  id: `fc-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                  chapterId: item.chapterId || selectedChapterId || undefined,
                  topicId: item.topicId || selectedTopicId || undefined,
                  front: String(item.front || item.question),
                  back: String(item.back || item.answer || item.explanation),
                  subject: String(item.subject || tempState.chapters.find(c => c.id === selectedChapterId)?.subject || 'Polity'),
                  box: 1,
                  nextReviewDate: new Date().toISOString(),
                  streak: 0,
                  createdAt: new Date().toISOString()
                };
              });

              tempState = {
                ...tempState,
                flashcards: [...(tempState.flashcards || []), ...cleanCards]
              };
              flashcardsCount += cleanCards.length;
            } else if (isMCQList) {
              const cleanMCQs: MCQItem[] = parsed.map((item: any) => ({
                id: item.id || `mcq-imp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                question: String(item.question),
                options: Array.isArray(item.options) ? item.options.map(String) : [],
                answer: String(item.answer || 'A').toUpperCase() as any,
                explanation: String(item.explanation || item.answer_explanation || ''),
                source: 'import' as "import" | "ai"
              }));

              tempState = {
                ...tempState,
                chapters: tempState.chapters.map(ch => {
                  if (ch.id === selectedChapterId) {
                    return {
                      ...ch,
                      topics: ch.topics.map(t => {
                        if (t.id === selectedTopicId) {
                          return {
                            ...t,
                            mcqs: [...(t.mcqs || []), ...cleanMCQs]
                          };
                        }
                        return t;
                      })
                    };
                  }
                  return ch;
                })
              };
              mcqsCount += cleanMCQs.length;
            } else {
              // Assume PYQ
              const cleanCentralPYQs = parsed.map((item: any, idx: number) => {
                return {
                  id: item.id || `pyq-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                  year: item.year || 'N/A',
                  difficulty: item.difficulty || 'medium',
                  question: String(item.question),
                  options: Array.isArray(item.options) ? item.options : [item.options?.a, item.options?.b, item.options?.c, item.options?.d].filter(Boolean),
                  correct_option: String(item.correct_option || item.answer || 'a').toLowerCase() as any,
                  explanation: String(item.explanation || item.answer_explanation || '')
                };
              });

              const currentCustoms = tempState.customPyqs || [];
              const customsMap = new Map<string, any>();
              currentCustoms.forEach(q => customsMap.set(q.id, q));
              cleanCentralPYQs.forEach(q => {
                customsMap.set(q.id, q);
              });

              tempState = {
                ...tempState,
                customPyqs: Array.from(customsMap.values())
              };
              pyqsCount += cleanCentralPYQs.length;
            }
          }
        } catch (err: any) {
          errors.push(`Error processing "${file.name}": ${err.message}`);
        }
      });

      if (errors.length > 0) {
        setErrorMsg(errors.join("\n"));
      }

      onUpdateState(tempState);
      let summaryMsg = "Batch Import Complete! ";
      const details: string[] = [];
      if (chaptersImported.length > 0) details.push(`Imported ${chaptersImported.length} chapter(s): "${chaptersImported.join(', ')}"`);
      if (flashcardsCount > 0) details.push(`Imported ${flashcardsCount} Leitner Revision Cards`);
      if (mcqsCount > 0) details.push(`Imported ${mcqsCount} Chapter MCQs`);
      if (pyqsCount > 0) details.push(`Imported ${pyqsCount} Solved PYQs`);

      if (details.length > 0) {
        setSuccessMsg(summaryMsg + details.join(', '));
      } else if (errors.length === 0) {
        setErrorMsg("No valid data elements found in selected files.");
      }
    });
  };

  // Sync topics when selected chapter changes
  const handleChapterChange = (chId: string) => {
    setSelectedChapterId(chId);
    const ch = state.chapters.find(c => c.id === chId);
    if (ch && ch.topics && ch.topics.length > 0) {
      setSelectedTopicId(ch.topics[0].id);
    } else {
      setSelectedTopicId('');
    }
  };

  const handleImportTextbook = () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!pastedJson.trim()) {
      setErrorMsg("Please paste or upload textbook markdown first.");
      return;
    }

    setIsImporting(true);

    // Run asynchronously to allow UI thread to paint the spinner and state updates
    setTimeout(() => {
      try {
        const targetFolder = state.folders.find(f => f.id === targetFolderId) || state.folders[0];
        if (!targetFolder) throw new Error('No target cabinet folder selected.');

        const result = segmentTextbookMarkdown(pastedJson, targetFolder.id, targetFolder.subject);
        
        if (result.chapters.length === 0) {
          throw new Error("No chapters could be parsed. Ensure your markdown contains at least one heading like '# Chapter 1: Title'.");
        }

        const mergedChapters = [...state.chapters, ...result.chapters];
        const mergedFlashcards = [...(state.flashcards || []), ...result.flashcards];

        onUpdateState({
          ...state,
          chapters: mergedChapters,
          flashcards: mergedFlashcards
        });

        const totalTopics = result.chapters.reduce((sum, ch) => sum + (ch.topics?.length || 0), 0);
        setSuccessMsg(`Successfully segmented and imported ${result.chapters.length} textbook chapters containing ${totalTopics} sub-topics/sections directly into your "${targetFolder.name}" cabinet! ${result.flashcards.length} spaced recall Leitner cards pre-populated.`);
      } catch (err: any) {
        setErrorMsg(err.message || "Failed to segment textbook.");
      } finally {
        setIsImporting(false);
      }
    }, 100);
  };

  const handleImportChapter = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!pastedJson.trim()) {
      setErrorMsg("Please paste JSON content first.");
      return;
    }

    const cleanFlashcards = (source: any[]) => {
      return (source || []).map((item: any) => ({
        front: String(item.front || item.question || ''),
        back: String(item.back || item.answer || '')
      }));
    };

    try {
      const parsed = JSON.parse(pastedJson);
      const chapterTitle = parsed.title || parsed.metadata?.chapter_title || parsed.chapter_title || "Untitled Chapter";
      const chapterDesc = parsed.description || parsed.chapter_intro || "Imported Syllabus Chapter.";
      const chapterSource = parsed.source || parsed.metadata?.book || "Imported Resource";
      const chapterIntro = parsed.chapter_intro || parsed.description || "";
      const chapterBackground = parsed.chapter_background || "";
      const importedTopics = parsed.topics || parsed.sections;

      const targetFolder = state.folders.find(f => f.id === targetFolderId) || state.folders[0];
      if (!targetFolder) throw new Error('No cabinet folder selected.');

      if (!importedTopics || !Array.isArray(importedTopics) || importedTopics.length === 0) {
        throw new Error("Missing or empty 'topics' array inside the uploaded JSON.");
      }

      const customPyqs = state.customPyqs || [];
      const staticPyqs = PYQ_QUESTIONS || [];
      const allAvailablePyqs = [...staticPyqs, ...customPyqs];
      const chNumber = parsed.metadata?.chapter_number || (state.chapters.length + 1);

      const cleanTopics: Topic[] = importedTopics.map((s: any, idx: number) => {
        const bodyText = s.full_text || s.raw_text || s.body || "";
        const topicTitle = s.title || `Topic ${idx + 1}`;
        const topicId = s.id || `t-imp-${idx}-${Date.now()}`;
        
        // Find any matching PYQs
        const matchingPyqs = allAvailablePyqs.filter(q => {
          const qChNum = q.link_chapter_number !== undefined ? Number(q.link_chapter_number) : (q.chapter_number !== undefined ? Number(q.chapter_number) : (q.chapter_id_ref !== undefined ? Number(q.chapter_id_ref) : undefined));
          const qTopicId = q.link_topic_id !== undefined ? String(q.link_topic_id) : (q.topic_id !== undefined ? String(q.topic_id) : (q.topic_id_ref !== undefined ? String(q.topic_id_ref) : undefined));

          const matchChNum = qChNum !== undefined && Number(chNumber) === Number(qChNum);
          const matchChTitle = q.chapter && String(chapterTitle).toLowerCase().trim() === String(q.chapter).toLowerCase().trim();
          const chMatched = matchChNum || matchChTitle;

          if (!chMatched) return false;

          const matchTopicId = qTopicId !== undefined && String(topicId) === String(qTopicId);
          const matchTopicTitle = q.section && String(topicTitle).toLowerCase().trim() === String(q.section).toLowerCase().trim();
          return matchTopicId || matchTopicTitle;
        });

        const pyqIdsList = Array.isArray(s.pyq_ids) ? [...s.pyq_ids] : [];
        const pyqObjectsList = Array.isArray(s.pyqs) ? [...s.pyqs] : [];

        matchingPyqs.forEach(q => {
          if (!pyqIdsList.includes(q.id)) {
            pyqIdsList.push(q.id);
          }
          if (!pyqObjectsList.some((eq: any) => eq.id === q.id)) {
            pyqObjectsList.push({
              id: q.id,
              year: q.year,
              difficulty: 'medium',
              question: q.question,
              options: Array.isArray(q.options) ? q.options : [q.options.a, q.options.b, q.options.c, q.options.d],
              answer: String(q.correct_option || q.answer || '').toUpperCase(),
              answer_explanation: q.explanation || q.answer_explanation || ''
            });
          }
        });

        let flashcardSource = (Array.isArray(s.flashcards) && s.flashcards.length > 0)
          ? s.flashcards
          : (Array.isArray(s.leitner_cards) ? s.leitner_cards : []);

        if (flashcardSource.length === 0) {
          const generated: any[] = [];
          
          // 1. Generate from key_concepts
          if (Array.isArray(s.key_concepts)) {
            s.key_concepts.forEach((c: any) => {
              if (c.concept && c.explanation) {
                generated.push({
                  front: `What is the core meaning/concept of "${c.concept}"?`,
                  back: `${c.explanation}${c.article ? `\n\nReference Article: ${c.article}` : ''}`
                });
                
                const edge = c.prelims_edge || c.exam_angle || c.exam_edge;
                if (edge) {
                  generated.push({
                    front: `What is the key Prelims exam edge or trap regarding "${c.concept}"?`,
                    back: String(edge)
                  });
                }
              }
            });
          }

          // 2. Generate from important_articles matching this topic or at chapter level
          if (Array.isArray(parsed.important_articles)) {
            parsed.important_articles.forEach((art: any) => {
              const artNum = String(art.article);
              const bodyTextStr = String(bodyText);
              if (artNum && (bodyTextStr.includes(artNum) || String(topicTitle).includes(artNum))) {
                generated.push({
                  front: `What is the constitutional significance of Article ${artNum} of the Indian Constitution?`,
                  back: `Title: ${art.title}\n\nExplanation: ${art.explanation}`
                });
              }
            });
          }

          // 3. Fallback: If still empty, generate from slide contents or topicTitle
          if (generated.length === 0) {
            generated.push({
              front: `What is the primary study focus of "${topicTitle}"?`,
              back: bodyText ? (bodyText.substring(0, 300) + '...') : `Syllabus topic: ${topicTitle}.`
            });
          }

          flashcardSource = generated;
        }

        return {
          id: topicId,
          title: String(topicTitle),
          full_text: String(bodyText),
          order: typeof s.order === 'number' ? s.order : (idx + 1),
          key_concepts: Array.isArray(s.key_concepts) ? s.key_concepts : [],
          flashcards: Array.isArray(flashcardSource) ? flashcardSource : [],
          pyq_ids: pyqIdsList,
          pyqs: pyqObjectsList,
          mcqs: Array.isArray(s.mcqs) ? s.mcqs : [],
          mains_questions: Array.isArray(s.mains_questions) ? s.mains_questions : [],
          socratic_questions: Array.isArray(s.socratic_questions) ? s.socratic_questions : [],
          feynman_prompts: Array.isArray(s.feynman_prompts) ? s.feynman_prompts : [],
          ca_angles: Array.isArray(s.ca_angles) ? s.ca_angles : [],
          formula_box: Array.isArray(s.formula_box) ? s.formula_box : [],
          case_law: Array.isArray(s.case_law) ? s.case_law : [],
          mnemonics: Array.isArray(s.mnemonics) ? s.mnemonics : [],
          comparisons: Array.isArray(s.comparisons) ? s.comparisons : [],
          timeline: Array.isArray(s.timeline) ? s.timeline : [],
          see_also: Array.isArray(s.see_also) ? s.see_also : [],
          pre_test_mcq_ids: Array.isArray(s.pre_test_mcq_ids) ? s.pre_test_mcq_ids : [],
          lesson_slides: Array.isArray(s.lesson_slides) ? s.lesson_slides : [
            {
              slide_number: 1,
              title: String(topicTitle),
              type: "Overview",
              content: String(bodyText).substring(0, 200) + "..."
            }
          ]
        };
      });

      const newCh: Chapter = {
        id: `ch-imp-${Date.now()}`,
        folderId: targetFolder.id,
        title: String(chapterTitle),
        description: String(chapterDesc),
        subject: targetFolder.subject,
        source: String(chapterSource),
        metadata: {
          book: String(chapterSource),
          chapter_number: chNumber,
          chapter_title: String(chapterTitle),
          part: parsed.metadata?.part || '',
          articles: parsed.metadata?.articles || '',
          subject: targetFolder.name
        },
        topics: cleanTopics,
        chapter_intro: String(chapterIntro),
        chapter_background: String(chapterBackground),
        important_articles: Array.isArray(parsed.important_articles) ? parsed.important_articles : [],
        createdAt: new Date().toISOString()
      };

      // Automatically extract and append embedded Leitner flashcards to state.flashcards
      const extractedFlashcards: Flashcard[] = [];
      (newCh.topics || []).forEach(topic => {
        if (topic.flashcards && Array.isArray(topic.flashcards)) {
          topic.flashcards.forEach((tf, tfIdx) => {
            extractedFlashcards.push({
              id: `fc-imported-${newCh.id}-${topic.id}-${tfIdx}-${Date.now()}`,
              chapterId: newCh.id,
              topicId: topic.id,
              chapterTitle: newCh.title,
              topicTitle: topic.title,
              front: tf.front,
              back: tf.back,
              subject: newCh.subject || 'General',
              box: 1,
              nextReviewDate: new Date().toISOString(),
              createdAt: new Date().toISOString(),
              streak: 0
            });
          });
        }
      });

      const updatedChapters = [...state.chapters, newCh];
      const updatedFlashcards = [...(state.flashcards || []), ...extractedFlashcards];

      onUpdateState({
        ...state,
        chapters: updatedChapters,
        flashcards: updatedFlashcards
      });

      setSuccessMsg(`Successfully imported Chapter "${chapterTitle}" under subject cabinet "${targetFolder.name}"!`);
      setPastedJson('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to parse Chapter JSON.');
    }
  };

  const handleImportMCQLeitner = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!pastedJson.trim()) {
      setErrorMsg("Please paste JSON content first.");
      return;
    }

    try {
      const parsed = JSON.parse(pastedJson);
      
      // Determine if it is Leitner Flashcards or Chapter MCQs
      const isLeitner = Array.isArray(parsed) && parsed.length > 0 && ('front' in parsed[0] || 'question' in parsed[0] && !('options' in parsed[0]));
      const isMCQList = Array.isArray(parsed) && parsed.length > 0 && 'options' in parsed[0];

      if (isLeitner) {
        // Import Leitner Spaced revision cards
        const cleanCards: Flashcard[] = parsed.map((item: any, idx: number) => {
          return {
            id: `fc-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            chapterId: item.chapterId || selectedChapterId || undefined,
            topicId: item.topicId || selectedTopicId || undefined,
            front: String(item.front || item.question),
            back: String(item.back || item.answer || item.explanation),
            subject: String(item.subject || state.chapters.find(c => c.id === selectedChapterId)?.subject || 'Polity'),
            box: 1, // Start in Box 1 as standard
            nextReviewDate: new Date().toISOString(), // due immediately, but subject to completed planner constraint
            streak: 0,
            createdAt: new Date().toISOString()
          };
        });

        const updatedCards = [...(state.flashcards || []), ...cleanCards];
        onUpdateState({
          ...state,
          flashcards: updatedCards
        });

        setSuccessMsg(`Successfully imported ${cleanCards.length} Leitner revision cards into your revision deck!`);
        setPastedJson('');
      } else if (isMCQList) {
        // Import custom MCQs to the selected Chapter / Topic
        if (!selectedChapterId || !selectedTopicId) {
          throw new Error("Please select the target Chapter and Topic to populate MCQs.");
        }

        const cleanMCQs: MCQItem[] = parsed.map((item: any, idx: number) => {
          return {
            id: item.id || `mcq-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            question: String(item.question),
            options: Array.isArray(item.options) ? item.options.map(String) : [],
            answer: String(item.answer || 'A').toUpperCase(),
            explanation: String(item.explanation || item.answer_explanation || ''),
            source: 'import'
          };
        });

        // Update target topic's mcqs
        const updatedChapters = state.chapters.map(ch => {
          if (ch.id === selectedChapterId) {
            return {
              ...ch,
              topics: ch.topics.map(t => {
                if (t.id === selectedTopicId) {
                  return {
                    ...t,
                    mcqs: [...(t.mcqs || []), ...cleanMCQs]
                  };
                }
                return t;
              })
            };
          }
          return ch;
        });

        onUpdateState({
          ...state,
          chapters: updatedChapters
        });

        setSuccessMsg(`Successfully populated ${cleanMCQs.length} MCQs inside chapter topic!`);
        setPastedJson('');
      } else {
        throw new Error("Unrecognized format. Must be an array of flashcards (front/back) or MCQs (question/options/answer).");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to parse JSON. Please verify structure.');
    }
  };

  const handleImportPYQ = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!pastedJson.trim()) {
      setErrorMsg("Please paste JSON content first.");
      return;
    }

    try {
      const parsed = JSON.parse(pastedJson);
      const rawList = Array.isArray(parsed) ? parsed : (parsed.pyqs || []);
      
      if (!Array.isArray(rawList) || rawList.length === 0) {
        throw new Error("No questions found in the uploaded JSON.");
      }

      // Detect if it is the central Prelims PYQ format or the legacy topic-specific format
      const isCentralSchema = rawList.some(item => 'correct_option' in item || 'explanation' in item || 'chapter_id' in item);

      if (isCentralSchema) {
        const cleanCentralPYQs: any[] = rawList.map((item: any, idx: number) => {
          if (!item.question) {
            throw new Error(`Item at index ${idx} is missing the 'question' field.`);
          }
          if (!item.options || typeof item.options !== 'object') {
            throw new Error(`Item at index ${idx} is missing the 'options' object (with a, b, c, d).`);
          }
          if (!item.correct_option) {
            throw new Error(`Item at index ${idx} is missing the 'correct_option' field.`);
          }
          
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
              a: String(item.options.a || item.options[0] || ''),
              b: String(item.options.b || item.options[1] || ''),
              c: String(item.options.c || item.options[2] || ''),
              d: String(item.options.d || item.options[3] || '')
            },
            correct_option: String(item.correct_option).toLowerCase() as "a" | "b" | "c" | "d",
            explanation: String(item.explanation || item.answer_explanation || '')
          };
        });

        // Merge into state.customPyqs with prioritization of newly uploaded identical IDs
        const currentCustoms = state.customPyqs || [];
        const customsMap = new Map<string, any>();
        currentCustoms.forEach(q => customsMap.set(q.id, q));
        cleanCentralPYQs.forEach(q => {
          customsMap.set(q.id, q);
        });

        onUpdateState({
          ...state,
          customPyqs: Array.from(customsMap.values())
        });

        setSuccessMsg(`Successfully imported ${cleanCentralPYQs.length} Central Prelims PYQs! Any conflicts with existing IDs were resolved in favor of the uploaded questions.`);
        setPastedJson('');
      } else {
        // Fallback/Legacy Topic-specific PYQ import
        const chTitle = parsed.chapterTitle || parsed.chapter || '';
        let targetCh = state.chapters.find(c => c.title.toLowerCase().includes(chTitle.toLowerCase()));
        if (!targetCh && selectedChapterId) {
          targetCh = state.chapters.find(c => c.id === selectedChapterId);
        }

        if (!targetCh) {
          throw new Error("Could not automatically resolve matching Chapter. Please select a Chapter from the dropdown list below first.");
        }

        const cleanPYQs = rawList.map((item: any, idx: number) => {
          return {
            id: item.id || `pyq-imp-${idx}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            year: item.year || 'N/A',
            difficulty: item.difficulty || 'medium',
            question: String(item.question),
            options: Array.isArray(item.options) ? item.options.map(String) : [],
            answer: String(item.answer || 'A').toUpperCase(),
            answer_explanation: String(item.explanation || item.answer_explanation || ''),
            topic_tags: Array.isArray(item.topic_tags) ? item.topic_tags : []
          };
        });

        const updatedChapters = state.chapters.map(ch => {
          if (ch.id === targetCh!.id) {
            return {
              ...ch,
              topics: ch.topics.map((t, tIdx) => {
                if (tIdx === 0) {
                  return {
                    ...t,
                    pyqs: [...(t.pyqs || []), ...cleanPYQs]
                  };
                }
                return t;
              })
            };
          }
          return ch;
        });

        onUpdateState({
          ...state,
          chapters: updatedChapters
        });

        setSuccessMsg(`Successfully imported ${cleanPYQs.length} Chapter-specific Topic PYQs into "${targetCh.title}"!`);
        setPastedJson('');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to parse PYQ JSON.');
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="flex justify-between items-center border-b border-[var(--bd)] pb-4">
        <div className="flex items-center gap-2">
          <FileJson className="w-6 h-6 text-[var(--gd)]" />
          <div>
            <h1 className="font-serif font-bold text-2xl text-[var(--t1)]">Independent Import Center</h1>
            <p className="text-[10px] uppercase tracking-widest text-[var(--t3)] font-mono font-bold">Populate study cabinets, revision cards, and solved questions instantly</p>
          </div>
        </div>
      </div>

      {/* Main Mode Sub Tabs */}
      <div className="flex border border-[var(--bd)] rounded-xl overflow-hidden p-0.5 bg-[var(--ra)] max-w-2xl">
        {[
          { id: 'chapter', label: '1. Chapter JSON', icon: BookOpen },
          { id: 'mcq_leitner', label: '2. MCQ + Leitner JSON', icon: Sparkles },
          { id: 'pyq', label: '3. PYQ JSON', icon: Database },
          { id: 'textbook', label: '4. Verbatim Textbook', icon: FileText }
        ].map((sub) => {
          const Icon = sub.icon;
          const isActive = activeSubTab === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => {
                setActiveSubTab(sub.id as any);
                setErrorMsg(null);
                setSuccessMsg(null);
                if (sub.id === 'textbook') {
                  setPastedJson(`# Chapter 1: Sample Chapter Title\n\nIntroduction paragraphs about the chapter here. This content assigns to the chapter overview and intro background verbatim.\n\n## Topic 1: Subheading/Section Title\n\nThis is verbatim textbook content for the first topic. Here, we can include tables, lists, and any Markdown-formatted text. It will automatically segment and divide across topics, ready for on-demand Leitner memory decks, MCQs, or AI Socratic work.\n\n| Article | Provision |\n|---|---|\n| Article 1 | Name and territory of the Union |\n| Article 2 | Admission or establishment of new States |\n\nFootnotes:\n1. See Supreme Court judgement on Union territory definition.\n\n## Topic 2: Second Subheading\n\nVerbatim content for topic 2 here. The parser keeps headings, subheadings, tables, and footnotes completely verbatim.`);
                } else {
                  setPastedJson('');
                }
              }}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-200 cursor-pointer
                ${isActive 
                  ? 'bg-[var(--gd)] text-[var(--bg)] shadow-xs' 
                  : 'text-[var(--t2)] hover:text-[var(--t1)]'
                }`}
            >
              <Icon className="w-4 h-4" />
              <span>{sub.label.split(' ').slice(1).join(' ')}</span>
            </button>
          );
        })}
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="bg-red-50/10 border border-red-500/30 text-red-400 p-4 rounded-2xl flex items-start gap-3 animate-fade-in text-xs">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-2xl flex items-start gap-3 animate-fade-in text-xs">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Input Field */}
        <div className="lg:col-span-7 space-y-4">
          {activeSubTab === 'textbook' ? (
            /* Textbook File Uploader Widget */
            <div className="bg-[var(--sur)] p-5 rounded-3xl border border-[var(--bd)] space-y-3 text-left">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-bold text-sm text-[var(--t1)] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[var(--gd)]" />
                  <span>Verbatim Textbook File Loader</span>
                </h3>
                <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">Textbook Parser</span>
              </div>
              
              <p className="text-[11px] text-[var(--t2)] leading-relaxed font-serif">
                Upload your textbook <strong>Markdown (.md) or Plain Text (.txt)</strong> file. The smart parser will instantly slice it into Chapters (by <code># Chapter</code>) and Topics (by <code>## Topic</code>), maintaining all tables, formatting, and footnotes verbatim!
              </p>

              <div className="border-2 border-dashed border-[var(--bd)] hover:border-[var(--gd)] rounded-2xl p-6 text-center bg-[var(--ra)]/30 hover:bg-[var(--ra)]/50 transition duration-200 cursor-pointer relative group">
                <input
                  type="file"
                  accept=".md,.txt"
                  onChange={(e) => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      setPastedJson(event.target?.result as string);
                      setSuccessMsg(`Successfully loaded "${file.name}" into the editor. Adjust the mapping on the right side and click "Segment and Import"!`);
                    };
                    reader.readAsText(file);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2">
                  <div className="w-10 h-10 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition duration-200">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-[var(--t1)]">
                    Drag & Drop Markdown / Text file here or <span className="text-[var(--gd)] underline group-hover:text-[var(--gd)]/80 transition">browse files</span>
                  </div>
                  <p className="text-[10px] text-[var(--t3)] font-mono">
                    Accepts .md, .txt • Auto-detects headings and sections
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Multiple JSON File Uploader Widget */
            <div className="bg-[var(--sur)] p-5 rounded-3xl border border-[var(--bd)] space-y-3 text-left">
              <div className="flex justify-between items-center">
                <h3 className="font-serif font-bold text-sm text-[var(--t1)] flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[var(--gd)] animate-pulse" />
                  <span>Batch Multi-JSON File Importer</span>
                </h3>
                <span className="text-[9px] bg-[var(--gd)]/20 text-[var(--gd)] px-1.5 py-0.5 rounded font-mono font-bold uppercase">Powerful Batch Loader</span>
              </div>
              
              <p className="text-[11px] text-[var(--t2)] leading-relaxed font-serif">
                Avoid copy-pasting tedium. Drag and drop or browse <strong>multiple JSON files</strong> simultaneously to instantly import chapters, flashcard sets, MCQs, or PYQs in a single click.
              </p>

              <div className="border-2 border-dashed border-[var(--bd)] hover:border-[var(--gd)] rounded-2xl p-6 text-center bg-[var(--ra)]/30 hover:bg-[var(--ra)]/50 transition duration-200 cursor-pointer relative group">
                <input
                  type="file"
                  multiple
                  accept=".json"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="space-y-2">
                  <div className="w-10 h-10 bg-[var(--gd)]/15 text-[var(--gd)] rounded-full flex items-center justify-center mx-auto group-hover:scale-110 transition duration-200">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-[var(--t1)]">
                    Drag & Drop JSON files here or <span className="text-[var(--gd)] underline group-hover:text-[var(--gd)]/80 transition">browse files</span>
                  </div>
                  <p className="text-[10px] text-[var(--t3)] font-mono">
                    Supports multiple selections (.json) • Auto-detects schema layout
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-[var(--sur)] p-5 rounded-3xl border border-[var(--bd)] space-y-3 text-left">
            <h3 className="font-serif font-bold text-sm text-[var(--t1)]">
              {activeSubTab === 'textbook' ? 'Edit or Paste Verbatim Textbook Text (Markdown Format)' : 'Or Paste Raw JSON Code Block'}
            </h3>
            <textarea
              placeholder={activeSubTab === 'textbook' 
                ? "# Chapter 1: Title\n\n## Topic 1\nContent..." 
                : `{\n  "title": "Parliament",\n  "topics": [\n    {\n      "title": "Loksabha Composition",\n      "full_text": "..."\n    }\n  ]\n}`}
              value={pastedJson}
              onChange={(e) => setPastedJson(e.target.value)}
              className="w-full h-80 bg-[var(--ra)] text-xs text-[var(--t1)] font-mono p-4 border border-[var(--bd)] rounded-2xl focus:outline-none focus:ring-1 focus:ring-[var(--gd)] overflow-y-auto"
            />
            <div className="flex justify-between items-center text-[10px] text-[var(--t3)] font-mono">
              <span>Lines: {pastedJson.split('\n').length}</span>
              <span>Bytes: {new Blob([pastedJson]).size}</span>
            </div>
          </div>
        </div>

        {/* Right Configuration Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--sur)] p-5 rounded-3xl border border-[var(--bd)] space-y-4 text-left">
            <h3 className="font-serif font-bold text-base text-[var(--t1)] border-b border-[var(--bd)] pb-2">Target Mapping & Details</h3>

            {activeSubTab === 'chapter' && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Imports full chapters complete with section texts, key concepts, lesson slides and active worksheets.
                </p>
                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[var(--t3)]">Target Cabinet Cabinet Folder</label>
                  <select
                    value={targetFolderId}
                    onChange={(e) => setTargetFolderId(e.target.value)}
                    className="w-full bg-[var(--ra)] text-xs text-[var(--t1)] p-2.5 rounded-xl border border-[var(--bd)] outline-none focus:ring-1 focus:ring-[var(--gd)]"
                  >
                    {state.folders.map(f => (
                      <option key={f.id} value={f.id}>{f.name} ({f.subject.toUpperCase()})</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleImportChapter}
                  className="w-full bg-[var(--gd)] text-[var(--bg)] py-3 px-4 rounded-xl text-xs uppercase font-bold tracking-wider transition hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Import Syllabus Chapter</span>
                </button>
              </div>
            )}

            {activeSubTab === 'mcq_leitner' && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Add batch lists of high-yield Spaced-Repetition Leitner Flashcards or specific interactive MCQs.
                </p>

                <div className="space-y-3 p-3 bg-[var(--ra)]/40 border border-[var(--bd)]/60 rounded-xl">
                  <span className="text-[10px] uppercase font-bold text-[var(--gd)] font-mono block">If target is Chapter MCQs:</span>
                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-mono font-bold text-[var(--t3)]">Select Chapter</label>
                    <select
                      value={selectedChapterId}
                      onChange={(e) => handleChapterChange(e.target.value)}
                      className="w-full bg-[var(--sur)] text-xs text-[var(--t1)] p-2 rounded-lg border border-[var(--bd)] outline-none"
                    >
                      {state.chapters.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] uppercase font-mono font-bold text-[var(--t3)]">Select Topic</label>
                    <select
                      value={selectedTopicId}
                      onChange={(e) => setSelectedTopicId(e.target.value)}
                      className="w-full bg-[var(--sur)] text-xs text-[var(--t1)] p-2 rounded-lg border border-[var(--bd)] outline-none"
                    >
                      {state.chapters.find(c => c.id === selectedChapterId)?.topics?.map(t => (
                        <option key={t.id} value={t.id}>{t.title}</option>
                      )) || <option>No Topics available</option>}
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleImportMCQLeitner}
                  className="w-full bg-[var(--gd)] text-[var(--bg)] py-3 px-4 rounded-xl text-xs uppercase font-bold tracking-wider transition hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Import Cards or MCQs</span>
                </button>
              </div>
            )}

            {activeSubTab === 'pyq' && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Import Previous Year solved UPSC Questions. PYQs are parsed and made interactively solvable with in-depth solutions.
                </p>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[var(--t3)]">Fallback Target Chapter</label>
                  <select
                    value={selectedChapterId}
                    onChange={(e) => setSelectedChapterId(e.target.value)}
                    className="w-full bg-[var(--ra)] text-xs text-[var(--t1)] p-2.5 rounded-xl border border-[var(--bd)] outline-none focus:ring-1 focus:ring-[var(--gd)]"
                  >
                    {state.chapters.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                  <span className="text-[9px] text-[var(--t3)] italic block">
                    Note: If JSON specifies a matching chapter name, it will automatically override this selector.
                  </span>
                </div>

                <button
                  onClick={handleImportPYQ}
                  className="w-full bg-[var(--gd)] text-[var(--bg)] py-3 px-4 rounded-xl text-xs uppercase font-bold tracking-wider transition hover:opacity-90 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Import PYQ Questions</span>
                </button>
              </div>
            )}

            {activeSubTab === 'textbook' && (
              <div className="space-y-4">
                <p className="text-xs text-[var(--t2)] leading-relaxed font-serif">
                  Segment and map your verbatim textbook text into Chapters, Topics, and revision memory cards automatically.
                </p>

                <div className="space-y-1.5">
                  <label className="text-[10px] uppercase font-mono font-bold tracking-wider text-[var(--t3)]">Target Cabinet Folder</label>
                  <select
                    value={targetFolderId}
                    onChange={(e) => setTargetFolderId(e.target.value)}
                    className="w-full bg-[var(--ra)] text-xs text-[var(--t1)] p-2.5 rounded-xl border border-[var(--bd)] outline-none focus:ring-1 focus:ring-[var(--gd)]"
                  >
                    {state.folders.map(f => (
                      <option key={f.id} value={f.id}>{f.name} ({f.subject.toUpperCase()})</option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleImportTextbook}
                  disabled={isImporting}
                  className={`w-full text-white py-3 px-4 rounded-xl text-xs uppercase font-bold tracking-wider transition flex items-center justify-center gap-2 border shadow-sm ${
                    isImporting 
                      ? 'bg-slate-700 border-slate-650 cursor-not-allowed opacity-80' 
                      : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-500/20 cursor-pointer'
                  }`}
                >
                  {isImporting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Segmenting & Importing...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Segment & Import Textbook</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Guidelines info card */}
          <div className="bg-[var(--ra)] p-4 border border-[var(--bd)] rounded-2xl text-[11px] text-[var(--t2)] leading-relaxed space-y-1.5 text-left">
            <span className="font-bold text-[var(--gd)] font-mono text-[10px] uppercase block">Expected JSON Formats</span>
            {activeSubTab === 'chapter' && (
              <pre className="text-[9px] font-mono text-[var(--t3)] bg-[var(--sur)] p-2 rounded-lg overflow-x-auto whitespace-pre">
{`{
  "title": "Parliament",
  "topics": [
    {
      "id": "t_par_1",
      "title": "Loksabha",
      "full_text": "Parliament consists of..."
    }
  ]
}`}
              </pre>
            )}
            {activeSubTab === 'mcq_leitner' && (
              <pre className="text-[9px] font-mono text-[var(--t3)] bg-[var(--sur)] p-2 rounded-lg overflow-x-auto whitespace-pre">
{`[
  {
    "question": "Which body executes laws?",
    "options": ["Cabinet", "Lok Sabha", "RS"],
    "answer": "A",
    "explanation": "Cabinet is executive body."
  }
]`}
              </pre>
            )}
            {activeSubTab === 'pyq' && (
              <pre className="text-[9px] font-mono text-[var(--t3)] bg-[var(--sur)] p-2 rounded-lg overflow-x-auto whitespace-pre">
{`[
  {
    "id": "UPSC-PYQ-0051",
    "year": "2024",
    "chapter_id": 2,
    "chapter": "Medieval Indian History",
    "section_id": 1,
    "section": "Sultanate Period",
    "question": "Which sultan...",
    "options": {
      "a": "Option A",
      "b": "Option B",
      "c": "Option C",
      "d": "Option D"
    },
    "correct_option": "a",
    "explanation": "Detailed solved analysis..."
  }
]`}
              </pre>
            )}
            {activeSubTab === 'textbook' && (
              <div>
                <span className="font-bold text-[10px] uppercase font-mono block text-[var(--gd)] mb-1">Expected Textbook Format</span>
                <p className="text-[10px] text-[var(--t2)] leading-relaxed mb-2">
                  Use standard Markdown headings: <code># Chapter 1: Title</code> to declare a new chapter, and <code>## Section Name</code> to split sections/topics. Formatting, tables, and footnotes will be preserved verbatim.
                </p>
                <pre className="text-[9px] font-mono text-[var(--t3)] bg-[var(--sur)] p-2 rounded-lg overflow-x-auto whitespace-pre">
{`# Chapter 1: Historical Background

Introductory verbatim text...

## Regulating Act of 1773

Section text containing details, tables:

| Provision | Impact |
|---|---|
| Governor General | Supreme authority |

Footnotes:
1. Constitutional reference.`}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
