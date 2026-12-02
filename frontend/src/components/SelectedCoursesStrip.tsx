import { motion, AnimatePresence } from 'framer-motion';
import { StarRating } from './StarRating';
import { formatSessionDays, formatSessionTime } from '../utils/SessionFormatter';
import { CREDIT_CAP } from '../utils/ScheduleFormatter';
import type { EligibleCourse } from '../types';
import './SelectedCoursesStrip.css';

export interface SelectedCoursesStripProps {
    courses: EligibleCourse[];
    totalCredits: number;
    onRemove: (course: EligibleCourse) => void;
    onShowDetails: (course: EligibleCourse) => void;
}

function RemoveIcon() {
    return (
        <svg viewBox='0 0 16 16' width='12' height='12' aria-hidden='true'>
            <path d='M4 4l8 8M12 4l-8 8' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
        </svg>
    );
}

export function SelectedCoursesStrip({ courses, totalCredits, onRemove, onShowDetails }: SelectedCoursesStripProps) {
    return (
        <div className='selected-courses-strip flex flex-col'>
            <div className='selected-courses-strip-caption flex flex-row items-center justify-between'>
                <h2>Selected Courses</h2>
                <span id='selected-courses-count' className='selected-courses-strip-count'>{totalCredits}/{CREDIT_CAP} credits</span>
            </div>
            {/* Always a Tab stop, so Tab users hear this section between the schedule and the
                search panel even when it has no courses (and nothing else to focus). Like the
                schedule grid, it also makes the strip scrollable from the keyboard. */}
            <div
                className='selected-courses-strip-scroll flex flex-row'
                role='region'
                tabIndex={0}
                aria-label='Selected Courses'
                aria-describedby={courses.length === 0 ? 'selected-courses-count selected-courses-empty' : 'selected-courses-count'}
            >
                {courses.length === 0 && (
                    <div id='selected-courses-empty' className='selected-courses-strip-empty flex items-center justify-center'>
                        Add courses from the search panel to build your schedule.
                    </div>
                )}
                <AnimatePresence initial={false}>
                    {courses.map((course) => {
                        const session = course.sessions[0];
                        return (
                            <motion.div
                                key={`${course.code}${course.number}`}
                                className='selected-course-card flex flex-col shrink-0'
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.18, ease: 'easeOut' }}
                            >
                                {/* The card body is a real button so the keyboard can open details.
                                    It comes before the remove button: reading left to right, the
                                    course code starts the row and the × ends it. */}
                                <button
                                    type='button'
                                    className='selected-course-open flex flex-col'
                                    // Name first so screen readers lead with words, not the subject code
                                    aria-label={[
                                        course.name,
                                        `${course.code} ${course.number}`,
                                        course.credits != null ? `${course.credits} credit${course.credits === 1 ? '' : 's'}` : null,
                                        session ? `${formatSessionDays(session.days)} ${formatSessionTime(session.startTime, session.endTime)}` : 'time to be decided',
                                        'view details',
                                    ].filter(Boolean).join(', ')}
                                    onClick={() => onShowDetails(course)}
                                >
                                    <span className='selected-course-code'>{course.code} {course.number}</span>
                                    <span className='selected-course-name'>{course.name}</span>
                                    {course.credits != null && (
                                        <span className='selected-course-credits'>{course.credits} credit{course.credits === 1 ? '' : 's'}</span>
                                    )}
                                    <span className='selected-course-meta flex flex-row items-center justify-between'>
                                        <StarRating rating={course.rating ?? 0} size={11} />
                                        <span>{session ? `${formatSessionDays(session.days)} ${formatSessionTime(session.startTime, session.endTime)}` : 'TBD'}</span>
                                    </span>
                                </button>
                                <button
                                    type='button'
                                    className='selected-course-remove'
                                    onClick={() => onRemove(course)}
                                    aria-label={`Remove ${course.name}`}
                                >
                                    <RemoveIcon />
                                </button>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </div>
    );
}
