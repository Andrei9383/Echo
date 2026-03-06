import React from 'react';
import { View, ViewStyle } from 'react-native';
import { Text } from '@/components/ui/text';
import { useColor } from '@/hooks/useColor';
import { EchoMascot } from '@/components/echo-mascot';
import {
    FONT_SIZE_2XL,
    FONT_SIZE_SM,
    SPACING_LG,
} from '@/theme/globals';
import Animated, {
    FadeInDown,
    FadeInUp,
} from 'react-native-reanimated';

/**
 * Greeting Header
 *
 * Animated time-of-day greeting with the Echo bat mascot.
 * Shows a warm message based on the current hour.
 * Cartoonish, cozy vibe.
 */

interface GreetingHeaderProps {
    style?: ViewStyle;
}

function getGreeting(hour: number): { text: string; emoji: string; mascotMood: 'happy' | 'sleepy' | 'excited' | 'thinking' } {
    if (hour >= 5 && hour < 12) {
        return { text: 'Good morning!', emoji: '🌅', mascotMood: 'happy' };
    }
    if (hour >= 12 && hour < 17) {
        return { text: 'Good afternoon!', emoji: '☀️', mascotMood: 'excited' };
    }
    if (hour >= 17 && hour < 21) {
        return { text: 'Good evening!', emoji: '🌆', mascotMood: 'thinking' };
    }
    return { text: 'Night owl?', emoji: '🦉', mascotMood: 'sleepy' };
}

export function GreetingHeader({ style }: GreetingHeaderProps) {
    const textColor = useColor('text');
    const mutedColor = useColor('textMuted');

    const hour = new Date().getHours();
    const greeting = getGreeting(hour);

    return (
        <View style={[{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: SPACING_LG,
            paddingTop: 16,
        }, style]}>
            {/* Text side */}
            <Animated.View
                entering={FadeInDown.delay(100).duration(500).springify()}
                style={{ flex: 1, gap: 4 }}
            >
                <Text
                    style={{
                        fontSize: 15,
                        color: mutedColor,
                        letterSpacing: 0.5,
                    }}
                >
                    {greeting.emoji} {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </Text>
                <Text
                    variant="display"
                    style={{
                        fontSize: FONT_SIZE_2XL,
                        color: textColor,
                        lineHeight: 42,
                    }}
                >
                    {greeting.text}
                </Text>
            </Animated.View>

            {/* Mascot */}
            <Animated.View entering={FadeInUp.delay(300).duration(600).springify()}>
                <EchoMascot
                    size={72}
                    mood={greeting.mascotMood}
                    animated={true}
                />
            </Animated.View>
        </View>
    );
}
