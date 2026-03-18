export function loadResults() {
  try { return JSON.parse(localStorage.getItem('f1_results') || '{}'); } catch { return {}; }
}
export function saveResults(results) {
  localStorage.setItem('f1_results', JSON.stringify(results));
}

export function loadSprintResults() {
  try { return JSON.parse(localStorage.getItem('f1_sprint_results') || '{}'); } catch { return {}; }
}
export function saveSprintResults(results) {
  localStorage.setItem('f1_sprint_results', JSON.stringify(results));
}
