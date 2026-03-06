import React from 'react';
import { View, ViewStyle, Pressable } from 'react-native';
import { Text } from '@/components/ui/text';
import { useColor } from '@/hooks/useColor';
import {
    CORNERS,
    BORDER_WIDTH,
    SHADOW_BUTTON,
    SPRING_BOUNCY,
    SPRING_RESPONSIVE,
    FONT_SIZE_SM,
    FONT_SIZE_LG,
    SPACING_SM,
    SPACING_MD,
    CORNERS_SM,
} from '@/theme/globals';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withRepeat,
    withTiming,
    withSequence,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { Badge } from '@/components/ui/badge';

/**
 * Echo Current Activity Card
 *
 * A compact, cartoonish card for the dashboard.
 * Duolingo-style with bold borders, 3D bottom shadow, and bouncy press animation.
 *
 * - Active: Shows current activity with pulsing emoji and category color
 * - Empty: Shows a fun prompt to log an activity
 */

interface CurrentActivityCardProps {
    activityName?: string | null;
    categoryColor?: string;
    categoryEmoji?: string;
    onLogPress?: () => void;
    style?: ViewStyle;
}

export function CurrentActivityCard({
    activityName,
    categoryColor,
    categoryEmoji,
    onLogPress,
    style,
}: CurrentActivityCardProps) {
    const cardColor = useColor('card');
    const borderColor = useColor('border');
    const textColor = useColor('text');
    const primaryColor = useColor('primary');
    const mutedColor = useColor('muted');

    // Bouncy press animation (matches Button component)
    const scale = useSharedValue(1);
    const translateY = useSharedValue(0);

    // Pulsing emoji when active
    const emojiScale = useSharedValue(1);

    useEffect(() => {
        if (activityName) {
            emojiScale.value = withRepeat(
                withSequence(
                    withTiming(1.2, { duration: 800 }),
                    withTiming(1, { duration: 800 })
                ),
                -1,
                true
            );
        } else {
            emojiScale.value = 1;
        }
    }, [activityName]);

    const handlePressIn = () => {
        scale.value = withSpring(0.96, SPRING_RESPONSIVE);
        translateY.value = withSpring(3, SPRING_RESPONSIVE);
    };

    const handlePressOut = () => {
        scale.value = withSpring(1, SPRING_BOUNCY);
        translateY.value = withSpring(0, SPRING_BOUNCY);
    };

    const animatedCardStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: scale.value },
            { translateY: translateY.value },
        ],
    }));

    const animatedEmojiStyle = useAnimatedStyle(() => ({
        transform: [{ scale: emojiScale.value }],
    }));

    const isActive = !!activityName;
    const accentColor = isActive && categoryColor ? categoryColor : primaryColor;

    return (
        <Pressable
            onPress={onLogPress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <Animated.View
                style={[
                    {
                        backgroundColor: isActive ? accentColor + '15' : cardColor,
                        borderRadius: CORNERS,
                        borderWidth: BORDER_WIDTH,
                        borderColor: isActive ? accentColor : borderColor,
                        borderBottomWidth: BORDER_WIDTH + 3,
                        borderBottomColor: isActive
                            ? darkenColor(accentColor, 0.2)
                            : darkenColor(borderColor, 0.1),
                        paddingHorizontal: SPACING_MD,
                        paddingVertical: 12,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        borderCurve: 'continuous',
                    },
                    animatedCardStyle,
                    style,
                ]}
            >
                {/* Emoji bubble */}
                <Animated.View
                    style={[
                        {
                            width: 44,
                            height: 44,
                            borderRadius: 22,
                            backgroundColor: isActive ? accentColor + '25' : mutedColor,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderWidth: 2,
                            borderColor: isActive ? accentColor : borderColor,
                        },
                        animatedEmojiStyle,
                    ]}
                >
                    <Text style={{ fontSize: 22 }}>
                        {isActive ? categoryEmoji || '⚡' : '👀'}
                    </Text>
                </Animated.View>

                {/* Text content */}
                <View style={{ flex: 1 }}>
                    {isActive ? (
                        <>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                                <Text
                                    bold
                                    style={{
                                        fontSize: FONT_SIZE_LG,
                                        color: accentColor,
                                    }}
                                >
                                    {activityName}
                                </Text>
                            </View>
                            <Text
                                style={{
                                    fontSize: FONT_SIZE_SM,
                                    color: textColor,
                                    opacity: 0.6,
                                }}
                            >
                                Keep going! 💪
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text
                                bold
                                style={{
                                    fontSize: FONT_SIZE_LG,
                                    color: textColor,
                                    marginBottom: 2,
                                }}
                            >
                                What are you up to?
                            </Text>
                            <Text
                                style={{
                                    fontSize: FONT_SIZE_SM,
                                    color: textColor,
                                    opacity: 0.6,
                                }}
                            >
                                Tap to log your activity
                            </Text>
                        </>
                    )}
                </View>

                {/* Right-side badge */}
                {isActive && (
                    <Badge
                        variant="level"
                        size="sm"
                        style={{ backgroundColor: accentColor }}
                    >
                        NOW
                    </Badge>
                )}
            </Animated.View>
        </Pressable>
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
