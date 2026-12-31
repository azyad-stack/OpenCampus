export function readProgress(key, lessons) {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(key));
  } catch {
    // Reading lessons should still work when storage is disabled.
  }
  const ids = lessons.map(item => String(item.id));
  const completed = new Set(Array.isArray(saved?.completed) ? saved.completed : []);
  return {
    last: ids.includes(saved?.last) ? saved.last : ids[0],
    completed: ids.filter(id => completed.has(id)),
  };
}

export function toggleLesson(completed, id) {
  return completed.includes(id) ? completed.filter(item => item !== id) : [...completed, id];
}

export function saveProgress(key, last, completed) {
  try {
    localStorage.setItem(key, JSON.stringify({ last, completed }));
    return true;
  } catch {
    return false;
  }
}
