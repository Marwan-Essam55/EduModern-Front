// Shared demo course & local enrollment helpers so Demo Student sessions
// can always launch the Demo Course and enroll in catalog courses smoothly
// even when the backend rejects demo tokens or is unreachable.

export const DEMO_ENROLLMENTS_KEY = 'edu_demo_enrolled_courses';

export const DEMO_COURSE = {
  id: 'demo-course',
  title: 'Demo Course: Introduction to .NET',
  instructorName: 'Mahmoud Backend Engineer',
  category: 'Demo Course',
  tag: 'Demo Course',
  description:
    'Try the interactive Learning Room right away — watch the demo video, ask the live AI Assistant, and take synchronized smart notes.',
  price: 0,
  progress: 0,
  totalLessons: 1,
  completedLessons: 0,
  thumbnailColor: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
};

export function getCourseId(course) {
  return course?.id ?? course?.Id ?? course?.courseId ?? null;
}

export function normalizeEnrolledCourse(course) {
  const id = getCourseId(course);
  return {
    ...course,
    id,
    title: course?.title || course?.Title || course?.name || 'Untitled Course',
    instructorName:
      course?.instructorName || course?.instructor || course?.InstructorName || 'EduModern Team',
    category: course?.category || course?.Category || 'Course',
    description:
      course?.description || course?.Description || 'Course overview and interactive AI lessons.',
    progress: Number(course?.progress ?? course?.Progress ?? course?._progress ?? 0),
    tag: course?.tag || 'AI Enabled',
  };
}

export function getStoredDemoEnrollments() {
  try {
    const raw = localStorage.getItem(DEMO_ENROLLMENTS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDemoEnrollment(course) {
  const normalized = normalizeEnrolledCourse(course);
  const targetId = String(normalized.id);
  const existing = getStoredDemoEnrollments();
  if (existing.some((c) => String(getCourseId(c)) === targetId)) {
    return existing;
  }
  const updated = [normalized, ...existing];
  try {
    localStorage.setItem(DEMO_ENROLLMENTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors in private browsing.
  }
  return updated;
}

/**
 * Combines the ready-to-try Demo Course, live API courses, and locally saved
 * demo enrollments into a single deduplicated list.
 */
export function mergeWithDemoCourses(apiCourses = []) {
  const seen = new Set();
  const result = [];

  const add = (item) => {
    if (!item) return;
    const id = getCourseId(item);
    if (id === null || id === undefined) return;
    const key = String(id);
    if (seen.has(key)) return;
    seen.add(key);
    result.push(normalizeEnrolledCourse(item));
  };

  add(DEMO_COURSE);
  if (Array.isArray(apiCourses)) {
    apiCourses.forEach(add);
  }
  getStoredDemoEnrollments().forEach(add);

  return result;
}

export function findDemoCourseById(courseId) {
  if (courseId === null || courseId === undefined) return null;
  const target = String(courseId);
  if (target === String(DEMO_COURSE.id)) return DEMO_COURSE;
  return getStoredDemoEnrollments().find((c) => String(getCourseId(c)) === target) || null;
}
