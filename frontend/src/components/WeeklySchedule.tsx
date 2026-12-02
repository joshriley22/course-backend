import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
    SCHEDULE_DAYS,
    SCHEDULE_DAY_LABELS,
    SCHEDULE_START_MINUTES,
    SCHEDULE_END_MINUTES,
    formatBlockTimeRange,
    layoutScheduleBlocks,
    type ScheduledCourse,
} from '../utils/ScheduleFormatter';
import './WeeklySchedule.css';

const HOUR_HEIGHT = 64;
const TOTAL_MINUTES = SCHEDULE_END_MINUTES - SCHEDULE_START_MINUTES;
const HOURS = Array.from(
    { length: Math.ceil(TOTAL_MINUTES / 60) + 1 },
    (_, i) => SCHEDULE_START_MINUTES + i * 60,
);

// Full day names for screen-reader labels; the visible headers use the short forms.
const DAY_NAMES: Record<string, string> = {
    Mo: 'Monday',
    Tu: 'Tuesday',
    We: 'Wednesday',
    Th: 'Thursday',
    Fr: 'Friday',
};

function formatHourLabel(minutes: number): string {
    const hour = Math.floor(minutes / 60);
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    return `${displayHour} ${period}`;
}

export interface WeeklyScheduleProps {
    courses: ScheduledCourse[];
    onSelectCourse?: (course: ScheduledCourse) => void;
    onGenerate: () => void;
    generating: boolean;
    notice: string | null;
}

export function WeeklySchedule({ courses, onSelectCourse, onGenerate, generating, notice }: WeeklyScheduleProps) {
    // Tab goes one day at a time, Monday to Friday, earliest class first, because
    // blocks are rendered inside their day's column in start-time order.
    const blocks = useMemo(
        () => layoutScheduleBlocks(courses).sort((a, b) =>
            a.startMinutes - b.startMinutes || a.column - b.column),
        [courses],
    );
    const courseByKey = useMemo(() => {
        const map = new Map<string, ScheduledCourse>();
        courses.forEach((c) => map.set(`${c.code}${c.number}`, c));
        return map;
    }, [courses]);

    const gridHeight = (TOTAL_MINUTES / 60) * HOUR_HEIGHT;

    return (
        <div className='weekly-schedule flex flex-col'>
            <div className='weekly-schedule-caption flex flex-row items-center justify-between'>
                <h2>Your Schedule</h2>
                {/* The space on the right is kept free for the Generate button, drawn there below */}
                <div className='weekly-schedule-actions flex flex-row items-center'>
                    {notice && <span className='weekly-schedule-notice' role='status'>{notice}</span>}
                </div>
            </div>
            {/* Tab order: this grid area first (always a Tab stop, which also lets keyboard
                users scroll it), then Generate Recommendations, then the course blocks.
                Tab follows the HTML, so the button lives here, ahead of the blocks, and
                CSS draws it in the caption's top-right corner. */}
            <div className='weekly-schedule-scroll' role='region' aria-label='Weekly schedule grid' tabIndex={0}>
                <button
                    type='button'
                    className='weekly-schedule-generate'
                    onClick={onGenerate}
                    disabled={generating}
                >
                    {generating ? 'Generating…' : 'Generate Recommendations'}
                </button>
                <div className='weekly-schedule-grid' style={{ gridTemplateRows: `36px ${gridHeight}px` }}>
                    <div className='weekly-schedule-corner' />
                    {SCHEDULE_DAYS.map((day) => (
                        <div key={day} className='weekly-schedule-day-label'>{SCHEDULE_DAY_LABELS[day]}</div>
                    ))}

                    <div className='weekly-schedule-hours' style={{ height: gridHeight }}>
                        {HOURS.map((minutes) => (
                            <div
                                key={minutes}
                                className='weekly-schedule-hour-label'
                                style={{ height: HOUR_HEIGHT }}
                            >
                                {formatHourLabel(minutes)}
                            </div>
                        ))}
                    </div>

                    {SCHEDULE_DAYS.map((day) => (
                        <div key={day} className='weekly-schedule-column' style={{ height: gridHeight }}>
                            {HOURS.slice(0, -1).map((minutes) => (
                                <div key={minutes} className='weekly-schedule-cell' style={{ height: HOUR_HEIGHT }} />
                            ))}
                            {blocks
                                .filter((block) => block.day === day)
                                .map((block) => {
                                    const course = courseByKey.get(block.key.split('-')[0]);
                                    if (!course) return null;
                                    const top = ((block.startMinutes - SCHEDULE_START_MINUTES) / 60) * HOUR_HEIGHT;
                                    const height = ((block.endMinutes - block.startMinutes) / 60) * HOUR_HEIGHT;
                                    const width = 100 / block.columnCount;
                                    const blockHeight = Math.max(height, 30);
                                    const showName = blockHeight >= 34;
                                    const showTime = blockHeight >= 56;
                                    const timeRange = formatBlockTimeRange(block.startMinutes, block.endMinutes);
                                    return (
                                        <motion.button
                                            type='button'
                                            key={block.key}
                                            className='weekly-schedule-block weekly-schedule-block--selected'
                                            // The visible text drops the name and time on short blocks and
                                            // never shows the day, so spell everything out for screen readers.
                                            // Name first: screen readers say course names clearly, while
                                            // subject codes like "MDST" come out as odd made-up words.
                                            aria-label={`${course.name}, ${course.code} ${course.number}, ${DAY_NAMES[block.day] ?? block.day} ${timeRange}`}
                                            style={{
                                                top,
                                                height: blockHeight,
                                                left: `${block.column * width}%`,
                                                width: `calc(${width}% - 3px)`,
                                            }}
                                            initial={{ opacity: 0, scale: 0.92 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.18, ease: 'easeOut' }}
                                            onClick={() => onSelectCourse?.(course)}
                                        >
                                            <span className='weekly-schedule-block-code'>{course.code} {course.number}</span>
                                            {showName && <span className='weekly-schedule-block-name'>{course.name}</span>}
                                            {showTime && <span className='weekly-schedule-block-time'>{timeRange}</span>}
                                        </motion.button>
                                    );
                                })}
                        </div>
                    ))}
                </div>
                {courses.length === 0 && (
                    <div className='weekly-schedule-empty'>
                        Your schedule is empty. Add courses from the search panel to see them here.
                    </div>
                )}
            </div>
        </div>
    );
}
