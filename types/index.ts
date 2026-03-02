export interface Profile {
  id: string
  full_name: string
  email: string
  avatar_url: string | null
  role: 'student' | 'admin'
  class_level: string | null
  series: string | null
  xp_points: number
  streak_days: number
  last_study_date: string | null
  is_premium: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Class {
  id: string
  name: string
  level: number
  description: string | null
  created_at: string
}

export interface Series {
  id: string
  class_id: string
  name: string
  description: string | null
  created_at: string
}

export interface Subject {
  id: string
  series_id: string
  name: string
  description: string | null
  icon: string | null
  color: string
  order_index: number
  created_at: string
}

export interface Chapter {
  id: string
  subject_id: string
  title: string
  description: string | null
  summary: string | null
  synthesis_sheet: string | null
  order_index: number
  is_premium: boolean
  created_at: string
  updated_at: string
}

export interface Lesson {
  id: string
  chapter_id: string
  title: string
  content: string | null
  duration_minutes: number
  order_index: number
  is_premium: boolean
  created_at: string
  updated_at: string
}

export interface Quiz {
  id: string
  chapter_id: string
  title: string
  description: string | null
  passing_score: number
  is_exam_prep: boolean
  exam_type: string | null
  xp_reward: number
  time_limit_minutes: number | null
  created_at: string
}

export interface QuizQuestion {
  id: string
  quiz_id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string | null
  order_index: number
  points: number
}

export interface QuizAttempt {
  id: string
  user_id: string
  quiz_id: string
  score: number
  max_score: number
  total_questions: number
  answers: Record<string, number>
  completed_at: string
  xp_earned: number
}

export interface StudentProgress {
  id: string
  user_id: string
  chapter_id: string
  lessons_completed: number
  total_lessons: number
  completion_percent: number
  last_accessed: string | null
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  condition_type: string
  condition_value: number
}

export interface UserBadge {
  id: string
  user_id: string
  badge_id: string
  earned_at: string
  badge?: Badge
}

export interface LessonCompletion {
  id: string
  user_id: string
  lesson_id: string
  completed_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: 'quiz_result' | 'badge_earned' | 'streak' | 'lesson_complete' | 'system' | 'welcome'
  title: string
  message: string
  link: string | null
  is_read: boolean
  created_at: string
}

export interface Textbook {
  id: string
  series_id: string | null
  subject_id: string | null
  title: string
  author: string | null
  publisher: string | null
  description: string | null
  cover_url: string | null
  file_url: string | null
  class_level: string | null
  subject_name: string | null
  is_free: boolean
  download_count: number
  created_at: string
}
