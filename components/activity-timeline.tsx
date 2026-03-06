import React, { useEffect } from 'react';
import { View, ViewStyle } from 'react-native';
import { Text } from '@/components/ui/text';
import { useColor } from '@/hooks/useColor';
import {
    CORNERS,
    CORNERS_SM,
    BORDER_WIDTH,
    BORDER_WIDTH_SM,
    SPACING_SM,
    SPACING_MD,
    SPACING_LG,
    SHADOW_SM,
    FONT_SIZE_SM,
    FONT_SIZE_LG,
    FONT_SIZE_XS,
    SPRING_BOUNCY,
    SPRING_GENTLE,
} from '@/theme/globals';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withDelay,
    withTiming,
    FadeInDown,
    FadeInUp,
    SlideInLeft,
} from 'react-native-reanimated';
import { type Activity } from '@/db/schema';
import { activityCategories } from '@/constants/activities';
import { EchoMascot } from '@/components/echo-mascot';

/**
 * Activity Timeline
 *
 * Groups today's logged activities by time-of-day periods
 * (Morning, Afternoon, Evening, Night) with cute section headers.
 * Only shows periods that have activities — no empty filler rows.
 * Cartoonish Duolingo-style with staggered entrance animations.
 */

interface TimePeriod {
    id: string;
    label: string;
    emoji: string;
    startHour: number;
    endHour: number;
    color: string;
}

const TIME_PERIODS: TimePeriod[] = [
    { id: 'morning', label: 'Morning', emoji: '🌅', startHour: 5, endHour: 12, color: '#FBB03B' },
    { id: 'afternoon', label: 'Afternoon', emoji: '☀️', startHour: 12, endHour: 17, color: '#FF6B35' },
    { id: 'evening', label: 'Evening', emoji: '🌆', startHour: 17, endHour: 21, color: '#8B5CF6' },
    { id: 'night', label: 'Night', emoji: '🌙', startHour: 21, endHour: 5, color: '#3B82F6' },
];

function getTimePeriod(hour: number): TimePeriod {
    if (hour >= 5 && hour < 12) return TIME_PERIODS[0];
    if (hour >= 12 && hour < 17) return TIME_PERIODS[1];
    if (hour >= 17 && hour < 21) return TIME_PERIODS[2];
    return TIME_PERIODS[3]; // night: 21-4
}

function formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    return `${hours.toString().padStart(2, '0')}:${minutes < 30 ? '00' : '30'}`;
}

interface GroupedActivities {
    period: TimePeriod;
    activities: Activity[];
}

function groupActivitiesByPeriod(activities: Activity[]): GroupedActivities[] {
    // Only include activities that have a name (i.e., actually logged)
    const logged = activities.filter((a) => a.name && a.name.length > 0);

    const groups = new Map<string, Activity[]>();

    logged.forEach((activity) => {
        if (!activity.timestamp) return;
        const hour = new Date(activity.timestamp).getHours();
        const period = getTimePeriod(hour);
        if (!groups.has(period.id)) {
            groups.set(period.id, []);
        }
        groups.get(period.id)!.push(activity);
    });

    // Return groups in time order (morning → night)
    return TIME_PERIODS
        .filter((period) => groups.has(period.id))
        .map((period) => ({
            period,
            activities: groups.get(period.id)!,
        }));
}

// ─── Main Component ────────────────────────────────────────

interface ActivityTimelineProps {
    activities: Activity[];
    style?: ViewStyle;
}

export function ActivityTimeline({ activities, style }: ActivityTimelineProps) {
    const cardColor = useColor('card');
    const borderColor = useColor('border');
    const textColor = useColor('text');
    const mutedColor = useColor('textMuted');
    const bg = useColor('background');

    const groups = groupActivitiesByPeriod(activities);

    // Empty state
    if (groups.length === 0) {
        return (
            <Animated.View
                entering={FadeInDown.duration(600).springify()}
                style={[{
                    alignItems: 'center',
                    paddingVertical: 32,
                    gap: 8,
                }, style]}
            >
                <EchoMascot
                    size={100}
                    message="Nothing logged yet! Tap above to start 👆"
                    mood="sleepy"
                />
            </Animated.View>
        );
    }

    return (
        <View style={[{ gap: 20 }, style]}>
            {groups.map((group, groupIndex) => (
                <Animated.View
                    key={group.period.id}
                    entering={FadeInDown
                        .delay(groupIndex * 120)
                        .duration(400)
                        .springify()
                    }
                >
                    <PeriodGroup
                        group={group}
                        cardColor={cardColor}
                        borderColor={borderColor}
                        textColor={textColor}
                        mutedColor={mutedColor}
                        groupIndex={groupIndex}
                    />
                </Animated.View>
            ))}
        </View>
    );
}

// ─── Period Group Card ──────────────────────────────────────

interface PeriodGroupProps {
    group: GroupedActivities;
    cardColor: string;
    borderColor: string;
    textColor: string;
    mutedColor: string;
    groupIndex: number;
}

function PeriodGroup({
    group,
    cardColor,
    borderColor,
    textColor,
    mutedColor,
    groupIndex,
}: PeriodGroupProps) {
    const { period, activities } = group;

    return (
        <View
            style={{
                backgroundColor: cardColor,
                borderRadius: CORNERS,
                borderWidth: BORDER_WIDTH_SM,
                borderColor: borderColor,
                borderBottomWidth: BORDER_WIDTH_SM + 2,
                borderBottomColor: darkenColor(borderColor, 0.08),
                overflow: 'hidden',
                borderCurve: 'continuous',
                ...SHADOW_SM,
            }}
        >
            {/* Period header */}
            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    paddingHorizontal: SPACING_MD,
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: borderColor + '40',
                    backgroundColor: period.color + '10',
                }}
            >
                <View
                    style={{
                        width: 36,
                        height: 36,
                        borderRadius: 18,
                        backgroundColor: period.color + '20',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderWidth: 2,
                        borderColor: period.color + '40',
                    }}
                >
                    <Text style={{ fontSize: 18 }}>{period.emoji}</Text>
                </View>
                <Text
                    bold
                    style={{
                        fontSize: FONT_SIZE_LG - 2,
                        color: period.color,
                    }}
                >
                    {period.label}
                </Text>
                <View
                    style={{
                        backgroundColor: period.color + '20',
                        borderRadius: 10,
                        paddingHorizontal: 8,
                        paddingVertical: 2,
                        marginLeft: 'auto',
                    }}
                >
                    <Text
                        bold
                        style={{
                            fontSize: FONT_SIZE_XS,
                            color: period.color,
                        }}
                    >
                        {activities.length} {activities.length === 1 ? 'entry' : 'entries'}
                    </Text>
                </View>
            </View>

            {/* Activity rows */}
            <View style={{ paddingVertical: 6 }}>
                {activities.map((activity, activityIndex) => {
                    const category = activityCategories.find((cat) =>
                        cat.sub_activities.includes(activity.name!)
                    );

                    return (
                        <Animated.View
                            key={`${activity.id}-${activity.timestamp}`}
                            entering={SlideInLeft
                                .delay((groupIndex * 120) + (activityIndex * 60))
                                .duration(300)
                                .springify()
                            }
                        >
                            <ActivityRow
                                activity={activity}
                                emoji={category?.emoji || '📋'}
                                color={category?.color || '#888'}
                                mutedColor={mutedColor}
                                textColor={textColor}
                                isLast={activityIndex === activities.length - 1}
                            />
                        </Animated.View>
                    );
                })}
            </View>
        </View>
    );
}

// ─── Single Activity Row ────────────────────────────────────

interface ActivityRowProps {
    activity: Activity;
    emoji: string;
    color: string;
    mutedColor: string;
    textColor: string;
    isLast: boolean;
}

function ActivityRow({
    activity,
    emoji,
    color,
    mutedColor,
    textColor,
    isLast,
}: ActivityRowProps) {
    const timeStr = activity.timestamp ? formatTime(activity.timestamp) : '';

    return (
        <View
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: SPACING_MD,
                paddingVertical: 10,
                gap: 12,
                borderBottomWidth: isLast ? 0 : 1,
                borderBottomColor: mutedColor + '15',
            }}
        >
            {/* Time dot + line */}
            <View style={{ alignItems: 'center', width: 48 }}>
                <Text
                    bold
                    style={{
                        fontSize: FONT_SIZE_XS,
                        color: mutedColor,
                    }}
                >
                    {timeStr}
                </Text>
            </View>

            {/* Emoji pill */}
            <View
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    backgroundColor: color + '18',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1.5,
                    borderColor: color + '30',
                }}
            >
                <Text style={{ fontSize: 16 }}>{emoji}</Text>
            </View>

            {/* Activity name */}
            <Text
                bold
                numberOfLines={1}
                style={{
                    fontSize: 14,
                    color: textColor,
                    flex: 1,
                }}
            >
                {activity.name}
            </Text>

            {/* Color accent dot */}
            <View
                style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: color,
                }}
            />
        </View>
    );
}

// ─── Utility ────────────────────────────────────────────────
function darkenColor(hex: string, amount: number): string {
    const clean = hex.replace('#', '');
    if (clean.length < 6) return hex;
    const num = parseInt(clean.substring(0, 6), 16);
    const r = Math.max(0, (num >> 16) - Math.round(255 * amount));
    const g = Math.max(0, ((num >> 8) & 0x00ff) - Math.round(255 * amount));
    const b = Math.max(0, (num & 0x0000ff) - Math.round(255 * amount));
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, '0')}`;
}
