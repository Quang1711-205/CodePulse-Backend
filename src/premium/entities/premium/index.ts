/**
 * Barrel export — import tất cả premium entities từ 1 chỗ
 *
 * Dùng trong TypeOrmModule.forFeature([...], 'premium') và
 * AppModule TypeOrmModule.forRoot({ name: 'premium', entities: [...] })
 */

export { PremiumExercise }             from './premium-exercise.entity';
export { PremiumTestCase }             from './premium-test-case.entity';
export { PremiumCodeSubmission }       from './premium-code-submission.entity';
export { PremiumUserExerciseStatus }   from './premium-user-exercise-status.entity';
export { PremiumUserXpLog }            from './premium-user-xp-log.entity';
export { PremiumUserCourseProgress }   from './premium-user-course-progress.entity';
export { PremiumExerciseHint }         from './premium-exercise-hint.entity';
export { PremiumCourse }               from './premium-course.entity';
export { PremiumCourseSection }        from './premium-course-section.entity';
export { PremiumLesson }               from './premium-lesson.entity';
export { PremiumUserRoadmap }          from './premium-user-roadmap.entity';
export { PremiumUserLessonProgress }   from './premium-user-lesson-progress.entity';
export { PremiumUserSectionProgress }  from './premium-user-section-progress.entity';
export { PremiumCourseEnrollment }     from './premium-course-enrollment.entity';
export { PremiumUserStreak }           from './premium-user-streak.entity';