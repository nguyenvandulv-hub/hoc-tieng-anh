import Dexie from 'dexie';

export const db = new Dexie('EnglishLearningApp');

db.version(1).stores({
  lessons: '++id, name, createdAt',
  vocabulary: '++id, lessonId, word, definition, example, createdAt'
});
