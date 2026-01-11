import { LearningPath } from './learning-path.entity';
import { Lesson } from './lesson.entity';
import { ComprehensiveAssessment } from './comprehensive-assessments.entity';
import { UserSectionProgress } from './user-section-progress.entity';
import { Challenge } from './challenges.entity';
import { ChatbotKnowledgeBase } from './chatbot-knowledge-base.entity';
export declare class PathSection {
    section_id: number;
    path_id: number;
    section_name: string;
    description: string;
    display_order: number;
    is_active: boolean;
    created_at: Date;
    path: LearningPath;
    lessons: Lesson[];
    assessments: ComprehensiveAssessment[];
    user_progresses: UserSectionProgress[];
    challenges: Challenge[];
    knowledge_bases: ChatbotKnowledgeBase[];
}
