import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from './db';
import {
  Plus,
  BookOpen,
  Settings,
  Trash2,
  ChevronRight,
  Volume2,
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Edit2,
  Trophy,
  GraduationCap,
  Layers,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  MessageSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';

// --- SEED DATA ---
const sampleData = [
  {
    name: "🏢 TOEIC Office Life",
    vocab: [
      { word: "Agenda", definition: "Chương trình nghị sự", example: "The agenda for tomorrow's meeting is ready." },
      { word: "Postpone", definition: "Trì hoãn", example: "The meeting has been postponed until next week." },
      { word: "Colleague", definition: "Đồng nghiệp", example: "I have a great relationship with my colleagues." },
      { word: "Mandatory", definition: "Bắt buộc", example: "The training session is mandatory for all staff." },
      { word: "Candidate", definition: "Ứng viên", example: "We are interviewing five candidates for the position." }
    ]
  },
  {
    name: "🤝 Business Meetings",
    vocab: [
      { word: "Collaborate", definition: "Hợp tác", example: "We need to collaborate to finish the project on time." },
      { word: "Negotiate", definition: "Đàm phán", example: "They are negotiating a new contract." },
      { word: "Proposal", definition: "Đề xuất", example: "The board approved the new marketing proposal." },
      { word: "Objective", definition: "Mục tiêu", example: "Our main objective is to increase sales by 20%." },
      { word: "Clarify", definition: "Làm rõ", example: "Could you clarify the last point in your presentation?" }
    ]
  }
];

// --- Sub-components ---

const Loading = () => (
  <div className="flex flex-col items-center justify-center min-h-screen gap-4">
    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    <p className="text-secondary font-medium vi-sans">Đang chuẩn bị bài học...</p>
  </div>
);

const ConfirmModal = ({ title, message, onConfirm, onCancel }) => (
  <div className="modal-overlay" onClick={onCancel}>
    <div className="modal-content" onClick={e => e.stopPropagation()}>
      <div className="w-16 h-16 bg-red-50 text-danger rounded-full flex items-center justify-center mx-auto mb-4">
        <AlertTriangle size={32} />
      </div>
      <h3 className="text-2xl font-black mb-2 vi-sans">{title}</h3>
      <p className="text-text-muted mb-8 vi-sans">{message}</p>
      <div className="modal-actions">
        <button className="btn btn-primary bg-danger px-8" onClick={onConfirm}>Xóa ngay</button>
        <button className="btn btn-secondary px-8" onClick={onCancel}>Hủy bỏ</button>
      </div>
    </div>
  </div>
);

const AudioSettings = ({ settings, setSettings }) => {
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const handleVoices = () => {
      const v = window.speechSynthesis.getVoices();
      setVoices(v.filter(voice => voice.lang.includes('en')));
    };
    handleVoices();
    window.speechSynthesis.onvoiceschanged = handleVoices;
  }, []);

  return (
    <div className="glass-card mb-8 animate-slide-up">
      <h3 className="flex items-center gap-2 text-xl font-bold mb-6 vi-sans">
        <Settings className="text-primary" size={24} /> ⚙️ Cài đặt âm thanh TOEIC
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-2">
          <label className="text-sm font-bold text-secondary uppercase tracking-wider vi-sans">Giọng đọc ưu tiên</label>
          <select
            className="w-full"
            value={settings.voiceName}
            onChange={(e) => setSettings({ ...settings, voiceName: e.target.value })}
          >
            {voices.map(v => (
              <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-secondary uppercase tracking-wider vi-sans">Tốc độ phát âm: {settings.rate}x</label>
          <input
            type="range" min="0.5" max="1.5" step="0.1"
            className="w-full accent-primary"
            value={settings.rate}
            onChange={(e) => setSettings({ ...settings, rate: parseFloat(e.target.value) })}
          />
          <div className="flex justify-between text-xs text-text-muted px-1 vi-sans">
            <span>Chậm</span>
            <span>Chuẩn</span>
            <span>Nhanh</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SelectionSpeaker = ({ speak }) => {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [selectedText, setSelectedText] = useState('');

  useEffect(() => {
    const handleSelection = () => {
      // Delay slightly to allow selection to finalize
      setTimeout(() => {
        const selection = window.getSelection();
        const text = selection.toString().trim();

        if (text && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();

          if (rect.width > 0) {
            // Position above the selection
            const top = rect.top + window.scrollY - 52;
            const left = rect.left + window.scrollX + (rect.width / 2) - 20;

            setPosition({ top, left });
            setSelectedText(text);
            setVisible(true);
          }
        } else {
          setVisible(false);
        }
      }, 10);
    };

    document.addEventListener('mouseup', handleSelection);
    return () => document.removeEventListener('mouseup', handleSelection);
  }, []);

  if (!visible) return null;

  return (
    <button
      className="selection-speaker-btn"
      style={{ top: position.top, left: position.left }}
      onMouseDown={(e) => e.stopPropagation()} // Prevent deselection when clicking the button
      onClick={(e) => {
        e.stopPropagation();
        speak(selectedText);
      }}
      title={`Đọc: " ${selectedText.length > 20 ? selectedText.substring(0, 20) + '...' : selectedText} "`}
    >
      <Volume2 size={20} />
    </button>
  );
};

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [audioSettings, setAudioSettings] = useState({ voiceName: '', rate: 1 });
  const [isAddingLesson, setIsAddingLesson] = useState(false);
  const [newLessonName, setNewLessonName] = useState('');
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const lessons = useLiveQuery(() => db.lessons.toArray());

  useEffect(() => {
    const seed = async () => {
      const count = await db.lessons.count();
      if (count === 0) {
        for (const lessonData of sampleData) {
          const lessonId = await db.lessons.add({ name: lessonData.name, createdAt: new Date() });
          for (const word of lessonData.vocab) {
            await db.vocabulary.add({ ...word, lessonId, createdAt: new Date() });
          }
        }
      }
    };
    seed();
  }, []);

  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const selectedVoice = voices.find(v => v.name === audioSettings.voiceName);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = audioSettings.rate;
    window.speechSynthesis.speak(utterance);
  };

  const addLesson = async () => {
    if (!newLessonName.trim()) return;
    await db.lessons.add({ name: newLessonName, createdAt: new Date() });
    setNewLessonName('');
    setIsAddingLesson(false);
    confetti({ particleCount: 50, spread: 60 });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'lesson') {
      await db.lessons.delete(deleteTarget.id);
      await db.vocabulary.where('lessonId').equals(deleteTarget.id).delete();
    } else {
      await db.vocabulary.delete(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  const renameLesson = async (id, newName) => {
    await db.lessons.update(id, { name: newName });
    setEditingLessonId(null);
  };

  const handleBack = () => {
    if (currentView === 'study') {
      setCurrentView('lesson');
    } else if (currentView === 'lesson') {
      setCurrentView('home');
      setSelectedLesson(null);
    }
  };

  if (!lessons) return <Loading />;

  return (
    <div className="container min-h-screen vi-sans">
      <SelectionSpeaker speak={speak} />
      {deleteTarget && (
        <ConfirmModal
          title="Xác nhận xóa"
          message={`Bạn có chắc chắn muốn xóa "${deleteTarget.name}" không?`}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      <header className={`flex flex-col md:flex-row items-center justify-between gap-6 animate-slide-up ${currentView === 'home' ? 'mb-12' : 'mb-6 p-4 rounded-3xl bg-white/40 border border-white/50 shadow-sm'}`}>
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => setCurrentView('home')}>
          <div className={`${currentView === 'home' ? 'bg-primary p-3 rounded-2xl' : 'bg-primary/80 p-2 rounded-xl'} shadow-lg group-hover:rotate-12 transition-transform`}>
            <GraduationCap size={currentView === 'home' ? 32 : 24} className="text-white" />
          </div>
          {currentView === 'home' && (
            <div>
              <h1 className="text-4xl font-black tracking-tight text-gradient">Do me may beo</h1>
              <p className="text-text-muted font-bold">ăn ba tô cơm</p>
            </div>
          )}
        </div>

        {currentView !== 'home' && (
          <div className="flex items-center gap-4 w-full md:w-auto">
            <button onClick={handleBack} className="btn btn-secondary py-2 px-6 text-base border-primary/20 shadow-sm font-bold flex-1 md:flex-initial">
              <ArrowLeft size={18} /> Quay lại {currentView === 'study' ? 'bài học' : 'trang chủ'}
            </button>
            {currentView === 'lesson' && selectedLesson && (
              <span className="hidden md:block font-black text-primary text-xl truncate max-w-[300px]">{selectedLesson.name}</span>
            )}
          </div>
        )}

        {currentView === 'home' && (
          <div className="flex gap-4">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
              <Trophy size={20} className="text-warning" />
              <span className="font-bold">{lessons.length} Bài học</span>
            </div>
          </div>
        )}
      </header>

      {currentView === 'home' && (
        <div className="animate-slide-up">
          <AudioSettings settings={audioSettings} setSettings={setAudioSettings} />

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl font-black flex items-center gap-2">
                <Layers className="text-primary" size={24} /> Thư viện bài học
              </h2>
              <p className="text-text-muted font-medium">Lựa chọn bài học để bắt đầu luyện tập</p>
            </div>
            <button
              onClick={() => setIsAddingLesson(true)}
              className="btn btn-primary w-full sm:w-auto text-lg shadow-lg px-8 py-4"
            >
              <Plus size={20} /> Tạo bài học mới
            </button>
          </div>

          {isAddingLesson && (
            <div className="glass-card mb-8 flex flex-col sm:flex-row gap-4 animate-slide-up border-primary">
              <input
                type="text" autoFocus placeholder="Nhập tên bài học..."
                className="flex-1 text-lg font-medium"
                value={newLessonName}
                onChange={(e) => setNewLessonName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addLesson()}
              />
              <div className="flex gap-2">
                <button onClick={addLesson} className="btn btn-primary flex-1">Lưu</button>
                <button onClick={() => setIsAddingLesson(false)} className="btn btn-secondary flex-1">Hủy</button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {lessons.map(lesson => (
              <div
                key={lesson.id}
                className="glass-card group cursor-pointer border-transparent hover:border-primary/30"
                onClick={() => { setSelectedLesson(lesson); setCurrentView('lesson'); }}
              >
                <div className="flex justify-between items-start mb-6">
                  {editingLessonId === lesson.id ? (
                    <input
                      className="font-bold text-xl p-2 border-2 border-primary rounded-xl w-full mr-4"
                      defaultValue={lesson.name}
                      autoFocus
                      onBlur={(e) => renameLesson(lesson.id, e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                    />
                  ) : (
                    <h3 className="text-xl font-black group-hover:text-primary transition-colors pr-8 leading-tight">
                      {lesson.name}
                    </h3>
                  )}
                  <div className="flex gap-1 absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                    <button
                      className="btn-icon bg-blue-50 text-primary hover:bg-primary hover:text-white"
                      onClick={(e) => { e.stopPropagation(); setEditingLessonId(lesson.id); }}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      className="btn-icon bg-red-50 text-danger hover:bg-danger hover:text-white"
                      onClick={(e) => { e.stopPropagation(); setDeleteTarget({ type: 'lesson', id: lesson.id, name: lesson.name }); }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto">
                  <div className="bg-slate-50 px-3 py-1 rounded-full text-xs font-bold text-secondary flex items-center gap-1">
                    <BookOpen size={12} /> Bài tập TOEIC
                  </div>
                  <div className="flex items-center gap-1 text-primary font-black text-sm">
                    Bắt đầu Ngay <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {lessons.length === 0 && !isAddingLesson && (
            <div className="text-center py-24 glass-card bg-opacity-40">
              <Sparkles className="mx-auto mb-4 text-warning" size={48} />
              <h3 className="text-xl font-bold mb-2">Chưa có bài học nào</h3>
              <button onClick={() => setIsAddingLesson(true)} className="btn btn-primary px-10 py-4 text-lg mt-4">
                Tạo bài học đầu tiên
              </button>
            </div>
          )}
        </div>
      )}

      {currentView === 'lesson' && (
        <LessonView
          lesson={selectedLesson}
          onStudy={() => setCurrentView('study')}
          speak={speak}
          setDeleteTarget={setDeleteTarget}
        />
      )}

      {currentView === 'study' && (
        <StudyMode
          lesson={selectedLesson}
          speak={speak}
          onDone={() => setCurrentView('lesson')}
        />
      )}
    </div>
  );
}

// --- LESSON VIEW ---

const LessonView = ({ lesson, onStudy, speak, setDeleteTarget }) => {
  const vocab = useLiveQuery(() => db.vocabulary.where('lessonId').equals(lesson.id).toArray(), [lesson.id]);
  const [isAdding, setIsAdding] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', definition: '', example: '' });
  const [editingId, setEditingId] = useState(null);

  const addVocab = async () => {
    if (!newWord.word || !newWord.definition) return;
    await db.vocabulary.add({ ...newWord, lessonId: lesson.id, createdAt: new Date() });
    setNewWord({ word: '', definition: '', example: '' });
    setIsAdding(false);
    confetti({ particleCount: 30, colors: ['#4f46e5', '#818cf8'] });
  };

  const saveEdit = async (id, updated) => {
    await db.vocabulary.update(id, updated);
    setEditingId(null);
  };

  if (!vocab) return <Loading />;

  return (
    <div className="animate-slide-up">
      <div className="glass-card mb-10 border-l-8 border-l-primary p-8 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-black mb-1">{lesson.name}</h2>
            <p className="text-text-muted flex items-center gap-2 font-bold">
              <BookOpen size={16} /> Bộ sưu tập từ vựng: <span className="text-primary font-black">{vocab.length} từ</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onStudy}
              disabled={vocab.length < 1}
              className="btn btn-primary px-10 py-5 text-xl shadow-xl disabled:grayscale disabled:opacity-50"
            >
              <Play size={24} fill="white" /> Bắt đầu học ngay
            </button>
            <button onClick={() => setIsAdding(true)} className="btn btn-secondary px-8 text-lg font-bold shadow-sm">
              <Plus size={20} /> Thêm từ mới
            </button>
          </div>
        </div>
      </div>

      {isAdding && (
        <div className="glass-card mb-8 animate-slide-up space-y-6 border-primary border-2 shadow-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-black text-secondary uppercase tracking-tight vi-sans">Từ tiếng Anh</label>
              <input className="w-full font-bold text-lg en-serif" placeholder="Vd: Agenda" value={newWord.word} onChange={e => setNewWord({ ...newWord, word: e.target.value })} autoFocus />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-black text-secondary uppercase tracking-tight vi-sans">Nghĩa tiếng Việt</label>
              <input className="w-full text-lg font-bold" placeholder="Vd: Chương trình" value={newWord.definition} onChange={e => setNewWord({ ...newWord, definition: e.target.value })} />
            </div>
            <div className="space-y-2 md:col-span-2 lg:col-span-1">
              <label className="text-sm font-black text-secondary uppercase tracking-tight vi-sans">Ví dụ minh họa</label>
              <input className="w-full text-base italic" placeholder="Vd: The agenda is ready." value={newWord.example} onChange={e => setNewWord({ ...newWord, example: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-100">
            <button onClick={addVocab} className="btn btn-primary px-12 py-3 text-lg">Lưu dữ liệu</button>
            <button onClick={() => setIsAdding(false)} className="btn btn-secondary px-8">Hủy</button>
          </div>
        </div>
      )}

      <div className="vocab-grid">
        {vocab.map(item => (
          <div key={item.id} className="glass-card p-6 group flex flex-col justify-between hover:border-primary/20 transition-all vocab-card-compact border-transparent shadow-sm hover:shadow-lg">
            {editingId === item.id ? (
              <div className="space-y-4 animate-slide-up">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-primary/60 ml-2">Từ vựng</label>
                  <input className="input-premium font-bold en-serif" defaultValue={item.word} id={`w-${item.id}`} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-primary/60 ml-2">Ý nghĩa</label>
                  <input className="input-premium font-bold vi-sans" defaultValue={item.definition} id={`d-${item.id}`} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-black text-primary/60 ml-2">Ví dụ minh họa</label>
                  <textarea className="textarea-premium en-serif italic" defaultValue={item.example} id={`e-${item.id}`} />
                </div>
                <div className="flex gap-2 pt-2">
                  <button className="btn btn-primary text-sm py-3 px-6 flex-1 rounded-xl" onClick={() => saveEdit(item.id, {
                    word: document.getElementById(`w-${item.id}`).value,
                    definition: document.getElementById(`d-${item.id}`).value,
                    example: document.getElementById(`e-${item.id}`).value,
                  })}>Lưu thay đổi</button>
                  <button onClick={() => setEditingId(null)} className="btn btn-secondary text-sm py-3 px-6 flex-1 rounded-xl">Hủy</button>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-3xl font-black text-primary tracking-tight en-serif leading-tight">{item.word}</span>
                    <button
                      onClick={() => speak(item.word)}
                      className="btn-speaker-aesthetic"
                      title="Nghe từ vựng"
                    >
                      <Volume2 size={20} />
                    </button>
                  </div>
                  <h4 className="font-bold text-lg text-text-main mb-3 leading-tight vi-sans">{item.definition}</h4>
                  {item.example && (
                    <div className="flex items-start gap-3 mt-1">
                      <button
                        onClick={() => speak(item.example)}
                        className="btn-speaker-aesthetic"
                        title="Nghe ví dụ"
                      >
                        <Volume2 size={16} />
                      </button>
                      <p
                        className="text-sm text-text-muted italic line-clamp-3 leading-relaxed en-serif font-medium flex-1 pt-1"
                        style={{ color: '#475569' }}
                      >
                        "{item.example}"
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 justify-end mt-6 opacity-0 group-hover:opacity-100 transition-all">
                  <button className="btn-icon bg-blue-50 text-secondary hover:text-primary" onClick={() => setEditingId(item.id)}><Edit2 size={16} /></button>
                  <button className="btn-icon bg-red-50 text-secondary hover:text-danger" onClick={() => setDeleteTarget({ type: 'vocab', id: item.id, name: item.word })}><Trash2 size={16} /></button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- STUDY MODE ---

const StudyMode = ({ lesson, speak, onDone }) => {
  const vocab = useLiveQuery(() => db.vocabulary.where('lessonId').equals(lesson.id).toArray(), [lesson.id]);
  const allVocab = useLiveQuery(() => db.vocabulary.toArray());

  const [step, setStep] = useState(0);
  const [mode, setMode] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [typedValue, setTypedValue] = useState('');
  const [score, setScore] = useState(0);
  const [hasConfirmed, setHasConfirmed] = useState(false);

  const startStudy = (selectedMode) => {
    setMode(selectedMode);
    setCurrentIndex(0);
    setScore(0);
    setStep(1);
    generateOptions(0, selectedMode);
  };

  const generateOptions = (index, currentMode) => {
    if (!vocab || vocab.length === 0) return;
    const correct = vocab[index];

    // Get 7 distractors (wrong answers)
    let distractors = vocab.filter(v => v.id !== correct.id);
    if (distractors.length < 7 && allVocab) {
      // If the current lesson doesn't have enough words, pull from all other lessons
      distractors = [...distractors, ...allVocab.filter(v => v.id !== correct.id && !distractors.some(d => d.id === v.id))];
    }

    const shuffled = distractors.sort(() => 0.5 - Math.random()).slice(0, 7);
    const finalOptions = [...shuffled, correct].sort(() => 0.5 - Math.random());
    setOptions(finalOptions);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setTypedValue('');
    setIsFlipped(false);
    setHasConfirmed(false);

    if (currentMode === 'listening-word') {
      setTimeout(() => speak(correct.word), 400);
    } else if (currentMode === 'listening-example') {
      setTimeout(() => speak(correct.example), 400);
    }
  };

  const selectOption = (ans) => {
    if (hasConfirmed) return;
    const correct = vocab[currentIndex];
    const itemCorrect = ans.id === correct.id;
    setSelectedAnswer(ans.id);
    setIsCorrect(itemCorrect);
    if (itemCorrect) setScore(s => s + 1);
    setHasConfirmed(true);
  };

  const handleTypeSubmit = (e) => {
    e.preventDefault();
    if (hasConfirmed) return;
    const correct = vocab[currentIndex];
    const isOk = typedValue.toLowerCase().trim() === correct.word.toLowerCase().trim();
    setIsCorrect(isOk);
    if (isOk) setScore(s => s + 1);
    setHasConfirmed(true);
  };

  const nextQuestion = () => {
    if (currentIndex < vocab.length - 1) {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      generateOptions(nextIdx, mode);
    } else {
      confetti({ particleCount: 200, spread: 100 });
      setStep(2);
    }
  };

  const FeedbackBlock = ({ item, isCorrect }) => (
    <div className="w-full flex flex-col items-center gap-10 animate-slide-up bg-white p-10 rounded-[40px] shadow-2xl border-t-8 border-primary/10">
      <div className={`flex items-center gap-6 font-black text-4xl vi-sans ${isCorrect ? 'text-success' : 'text-danger'}`}>
        {isCorrect ? <CheckCircle2 size={56} className="animate-bounce" /> : <XCircle size={56} className="animate-shake" />}
        <span>{isCorrect ? 'TUYỆT VỜI!' : 'SAI MẤT RỒI!'}</span>
      </div>

      <div className="w-full bg-slate-50 rounded-[30px] p-10 space-y-8 border border-slate-100">
        <div className="feedback-vocab-info">
          <span className="feedback-word en-serif">{item.word}</span>
          <div className="h-1 w-24 bg-primary/10 rounded-full"></div>
          <span className="feedback-definition vi-sans">{item.definition}</span>
        </div>

        {item.example && (
          <div className="bg-white p-8 rounded-3xl border-l-8 border-primary/20 shadow-sm text-center">
            <p className="text-2xl en-serif italic text-text-muted leading-relaxed">"{item.example}"</p>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-6 mt-4">
          <button
            onClick={() => speak(item.word)}
            className="btn bg-blue-500 hover:bg-blue-600 text-white px-10 py-5 text-xl rounded-2xl shadow-lg transition-all active:scale-95"
          >
            <Volume2 size={24} /> 🔊 Nghe Từ
          </button>
          <button
            onClick={() => speak(item.example)}
            disabled={!item.example}
            className="btn bg-purple-500 hover:bg-purple-600 text-white px-10 py-5 text-xl rounded-2xl shadow-lg transition-all active:scale-95 disabled:grayscale"
          >
            <MessageSquare size={24} /> 🗣️ Nghe Ví dụ
          </button>
        </div>
      </div>

      <button
        onClick={nextQuestion}
        className="btn btn-primary px-24 py-8 text-3xl font-black rounded-[30px] shadow-premium group"
      >
        TIẾP THEO <ArrowRight size={36} className="group-hover:translate-x-2 transition-transform" />
      </button>
    </div>
  );

  if (!vocab || vocab.length === 0) return <Loading />;

  const currentItem = vocab[currentIndex];

  const modeIcons = {
    flashcard: <RotateCcw size={48} />,
    'en-vi': <ChevronRight size={48} />,
    'vi-en': <ArrowLeft size={48} />,
    'listening-word': <Volume2 size={48} />,
    'listening-example': <MessageSquare size={48} />,
    writing: <Edit2 size={48} />
  };

  return (
    <div className="animate-slide-up max-w-5xl mx-auto pb-12">
      {step === 0 && (
        <div className="space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-5xl font-black text-gradient vi-sans">Chọn phương pháp học</h2>
            <p className="text-text-muted text-xl font-bold vi-sans">Lựa chọn bài tập để bắt đầu luyện tập</p>
          </div>

          <div className="selection-grid-home">
            <button onClick={() => startStudy('flashcard')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-blue-50 text-primary rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-primary group-hover:text-white shadow-sm">
                <Layers size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">1. Flashcard</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Ghi nhớ qua thẻ lật 3D.</p>
            </button>
            <button onClick={() => startStudy('en-vi')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-red-50 text-accent rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-accent group-hover:text-white shadow-sm">
                <ChevronRight size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">2. Anh ➔ Việt</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Chọn nghĩa đúng của từ.</p>
            </button>
            <button onClick={() => startStudy('vi-en')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-green-50 text-success rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-success group-hover:text-white shadow-sm">
                <RotateCcw size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">3. Việt ➔ Anh</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Thử thách nhớ từ qua nghĩa.</p>
            </button>
            <button onClick={() => startStudy('listening-word')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-orange-50 text-warning rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-warning group-hover:text-white shadow-sm">
                <Volume2 size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">4. Nghe Từ vựng</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Nghe từ chọn nghĩa đúng.</p>
            </button>
            <button onClick={() => startStudy('listening-example')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-purple-50 text-indigo-600 rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white shadow-sm">
                <MessageSquare size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">5. Nghe Ví dụ</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Nghe câu chọn từ vựng.</p>
            </button>
            <button onClick={() => startStudy('writing')} className="glass-card text-center p-10 group border-transparent hover:border-primary border-4 h-full flex flex-col items-center">
              <div className="w-20 h-20 bg-slate-100 text-text-main rounded-3xl flex items-center justify-center mb-8 transition-all group-hover:scale-110 group-hover:bg-text-main group-hover:text-white shadow-sm">
                <Edit2 size={40} />
              </div>
              <h4 className="text-2xl font-black mb-3 vi-sans">6. Luyện Viết</h4>
              <p className="text-text-muted text-lg font-bold vi-sans">Gõ từ tiếng Anh theo nghĩa.</p>
            </button>
          </div>
          <div className="flex justify-center mt-12">
            <button onClick={onDone} className="btn btn-secondary px-10 py-5 text-xl font-black border-primary/30 shadow-md">
              <ArrowLeft size={24} /> Quay lại bài học
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 glass-card py-6 px-10 border-none shadow-premium bg-white/60">
            <div className="flex flex-col items-center w-full">
              <span className="text-xl font-black text-text-muted mb-4 vi-sans uppercase tracking-widest">TIẾN ĐỘ: {currentIndex + 1} / {vocab.length}</span>
              <div className="w-full h-5 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                <div className="h-full bg-primary transition-all duration-700 rounded-full shadow-lg" style={{ width: `${((currentIndex + 1) / vocab.length) * 100}%` }}></div>
              </div>
            </div>
          </div>

          {mode === 'flashcard' && (
            <div className="perspective-1000 mb-12">
              <div className={`flashcard-inner ${isFlipped ? 'flipped' : ''}`} style={{ height: '450px' }} onClick={() => setIsFlipped(!isFlipped)}>
                <div className="flashcard-front p-10 glass-card border-none shadow-2xl">
                  <span className="text-7xl font-black tracking-tighter mb-10 en-serif">{currentItem.word}</span>
                  <button onClick={(e) => { e.stopPropagation(); speak(currentItem.word); }} className="w-24 h-24 flex items-center justify-center bg-blue-50 text-primary rounded-full hover:bg-primary hover:text-white transition-all scale-125 mb-12 shadow-xl border-b-4 border-primary/10">
                    <Volume2 size={48} />
                  </button>
                  <p className="text-sm font-black text-secondary tracking-widest uppercase animate-pulse vi-sans">Bấm để xem nghĩa tiếng Việt</p>
                </div>
                <div className="flashcard-back p-12 glass-card border-none shadow-2xl">
                  <div className="text-center space-y-8">
                    <span className="text-5xl font-black block text-text-main vi-sans leading-tight">{currentItem.definition}</span>
                    <div className="h-2 w-32 bg-primary/20 mx-auto rounded-full"></div>
                    {currentItem.example && (
                      <p
                        className="italic text-text-muted text-2xl leading-relaxed font-medium en-serif"
                      >
                        "{currentItem.example}"
                      </p>
                    )}
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      nextQuestion();
                    }}
                    className="mt-12 btn btn-primary px-16 py-6 text-2xl shadow-premium rounded-3xl"
                  >TIẾP THEO <ArrowRight size={28} /></button>
                </div>
              </div>
            </div>
          )}

          {(mode === 'en-vi' || mode === 'vi-en' || mode === 'listening-word' || mode === 'listening-example') && (
            <div className="animate-slide-up space-y-10">
              <div className="text-center py-16 glass-card bg-white bg-opacity-95 shadow-2xl border-none">
                {mode === 'en-vi' && <h3 className="text-8xl font-black tracking-tighter mb-6 en-serif">{currentItem.word}</h3>}
                {mode === 'vi-en' && <h3 className="text-6xl font-black mb-6 vi-sans">{currentItem.definition}</h3>}
                <div className="flex items-center justify-center gap-8">
                  {mode === 'listening-word' && (
                    <>
                      <button onClick={() => speak(currentItem.word)} className="btn-listening-main bg-listening-word">
                        <Volume2 size={80} />
                      </button>
                      <button
                        onClick={() => speak(currentItem.example)}
                        className="btn-listening-secondary"
                        title="Nghe ví dụ"
                      >
                        <MessageSquare size={28} />
                      </button>
                    </>
                  )}
                  {mode === 'listening-example' && (
                    <>
                      <button onClick={() => speak(currentItem.example)} className="btn-listening-main bg-listening-example">
                        <MessageSquare size={80} />
                      </button>
                      <button
                        onClick={() => speak(currentItem.word)}
                        className="btn-listening-secondary"
                        title="Nghe từ vựng"
                      >
                        <Volume2 size={28} />
                      </button>
                    </>
                  )}
                  {(mode === 'en-vi' || mode === 'vi-en') && (
                    <button onClick={() => speak(currentItem.word)} className="btn-listening-secondary">
                      <Volume2 size={28} />
                    </button>
                  )}
                </div>
              </div>

              <div className="selection-grid">
                {options.map((opt, idx) => (
                  <button
                    key={opt.id}
                    onClick={() => selectOption(opt)}
                    className={`glass-card relative overflow-hidden text-left p-10 border-4 transition-all transform hover:scale-[1.02] ${selectedAnswer === opt.id
                        ? opt.id === currentItem.id ? 'border-success bg-green-50 shadow-success' : 'border-danger bg-red-50 shadow-danger'
                        : hasConfirmed && opt.id === currentItem.id ? 'border-success bg-green-50' : 'border-transparent'
                      } ${hasConfirmed && selectedAnswer !== opt.id && opt.id !== currentItem.id ? 'opacity-40' : ''}`}
                  >
                    <div className="flex items-center gap-8">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-2xl text-secondary shadow-inner">
                        {String.fromCharCode(65 + idx)}
                      </div>
                      <span className={`font-black text-2xl ${mode === 'vi-en' || mode === 'listening-example' ? 'en-serif' : 'vi-sans'} line-clamp-2`}>
                        {mode === 'en-vi' || mode === 'listening-word' ? opt.definition : opt.word}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              {hasConfirmed && <FeedbackBlock item={currentItem} isCorrect={isCorrect} />}
            </div>
          )}

          {mode === 'writing' && (
            <div className="animate-slide-up space-y-10">
              <div className="text-center py-20 glass-card bg-white border-none shadow-premium">
                <h3 className="text-6xl font-black mb-10 text-text-main vi-sans leading-tight">{currentItem.definition}</h3>
                <button onClick={() => speak(currentItem.word)} className="w-24 h-24 flex items-center justify-center bg-blue-50 text-primary rounded-full hover:bg-primary hover:text-white transition-all shadow-xl active:scale-95"><Volume2 size={48} /></button>
              </div>

              <form onSubmit={handleTypeSubmit} className="flex flex-col gap-8">
                <input
                  className={`p-10 text-center text-6xl font-black border-4 rounded-[40px] transition-all shadow-2xl focus:outline-none en-serif ${isCorrect === null ? 'border-slate-100 focus:border-primary' : isCorrect ? 'border-success bg-green-50' : 'border-danger bg-red-50'
                    } ${hasConfirmed ? 'opacity-90' : ''}`}
                  placeholder="Gõ từ tiếng Anh..."
                  value={typedValue}
                  onChange={e => setTypedValue(e.target.value)}
                  disabled={hasConfirmed}
                  autoFocus
                />
                {!hasConfirmed ? (
                  <button type="submit" className="btn btn-primary py-8 text-3xl font-black rounded-[30px] shadow-premium active:translate-y-2 order-2">
                    KIỂM TRA ĐÁP ÁN
                  </button>
                ) : (
                  <FeedbackBlock item={currentItem} isCorrect={isCorrect} />
                )}
              </form>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="text-center py-24 animate-slide-up glass-card border-none shadow-premium bg-white/90">
          <div className="relative flex justify-center mb-12">
            <div className="absolute inset-0 bg-yellow-400 blur-[80px] opacity-30 animate-pulse"></div>
            <Trophy size={160} className="text-warning relative z-10 drop-shadow-2xl" />
          </div>
          <h2 className="text-7xl font-black mb-6 tracking-tighter text-gradient vi-sans">PHÁ ĐẢO THỬ THÁCH!</h2>
          <p className="text-text-muted mb-16 text-3xl font-bold vi-sans">
            Độ chính xác: <span className="text-primary font-black text-5xl">{Math.round((score / vocab.length) * 100)}%</span>
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <button onClick={() => setStep(0)} className="btn btn-primary px-16 py-6 text-2xl font-black shadow-premium rounded-[24px]">
              <RotateCcw size={32} /> Luyện tập tiếp
            </button>
            <button onClick={onDone} className="btn btn-secondary px-16 py-6 text-2xl font-black border-primary/30 rounded-[24px]">
              <ArrowLeft size={32} /> Về bài học
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
