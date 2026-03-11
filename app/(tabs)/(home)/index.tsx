import { Text } from "@/components/ui/text";
import { View } from "@/components/ui/view";
import { useColor } from "@/hooks/useColor";
import { useMemo, useState, useCallback } from "react";
import { ScrollView } from "@/components/ui/scroll-view";
import { activityCategories } from "@/constants/activities";
import { StreakCounter } from "@/components/ui/streak";
import {
  getActivitiesByDay,
  getActivityAtDate,
  getCountByDay,
  getStreak,
} from "@/activities/activities";
import { StreakData } from "@/activities/activities";
import { ProgressBar } from "@/components/ui/progress";
import { CurrentActivityCard } from "@/components/current-activity-card";
import { DailyStats, type CategoryStat } from "@/components/daily-stats";
import { ActivityTimeline } from "@/components/activity-timeline";
import { GreetingHeader } from "@/components/greeting-header";
import { type Activity } from "@/db/schema";
import { useRouter, useFocusEffect } from "expo-router";
import { SPACING_LG } from "@/theme/globals";
import Animated, { FadeInDown } from "react-native-reanimated";

export default function HomeScreen() {
  const bg = useColor("background");
  const cardColor = useColor("card");
  const borderColor = useColor("border");
  const router = useRouter();

  const [streakData, setStreakData] = useState<StreakData[]>(
    getStreak(new Date())
  );

  const [progress, setProgress] = useState(0);

  const [activityList, setActivityList] = useState<Activity[]>(
    getActivitiesByDay(new Date())
  );

  const [currentActivity, setCurrentActivity] = useState<Activity | null>(null);

  // Compute category stats for the DailyStats chips
  const stats: CategoryStat[] = useMemo(() => {
    const counts = new Map<string, number>();
    activityList.forEach((activity) => {
      if (!activity.name) return;
      const category = activityCategories.find((cat) =>
        cat.sub_activities.includes(activity.name!)
      );
      if (category) {
        counts.set(category.id, (counts.get(category.id) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .map(([id, count]) => {
        const category = activityCategories.find((cat) => cat.id === id)!;
        return {
          id: category.id,
          name: category.name,
          emoji: category.emoji,
          color: category.color,
          count,
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [activityList]);

  useFocusEffect(
    useCallback(() => {
      const now = new Date();
      const activity = getActivityAtDate(now)[0] ?? null;
      setCurrentActivity(activity);

      const count = getCountByDay(now);
      setProgress(count / 48);

      setActivityList(getActivitiesByDay(now));
      setStreakData(getStreak(now));
    }, [])
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bg }}
      contentContainerStyle={{
        paddingBottom: 120,
      }}
      contentInsetAdjustmentBehavior="automatic"
      showsVerticalScrollIndicator={false}
    >
      {/* ─── Greeting with Mascot ──────────────────────────── */}
      <GreetingHeader style={{ marginTop: 70 }} />

      {/* ─── Streak + Progress Row ─────────────────────────── */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(400).springify()}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: SPACING_LG,
          marginTop: 16,
        }}
      >
        <ProgressBar
          progress={progress}
          showLabel
          label="Daily Goal"
          style={{ flex: 1, marginRight: 16 }}
        />
        <StreakCounter streakData={streakData} style={{ padding: 0 }} />
      </Animated.View>

      {/* ─── Current Activity Card ─────────────────────────── */}
      <Animated.View
        entering={FadeInDown.delay(350).duration(400).springify()}
        style={{
          paddingHorizontal: SPACING_LG,
          marginTop: 20,
        }}
      >
        <CurrentActivityCard
          activityName={currentActivity?.name}
          categoryColor={
            activityCategories.find((cat) =>
              cat.sub_activities.find(
                (sub) => sub === currentActivity?.name
              )
            )?.color || "#ffffff"
          }
          categoryEmoji={
            activityCategories.find((cat) =>
              cat.sub_activities.find(
                (sub) => sub === currentActivity?.name
              )
            )?.emoji || ""
          }
          onLogPress={() => router.push("/sheet")}
        />
      </Animated.View>

      {/* ─── Daily Stats Chips ─────────────────────────────── */}
      {stats.length > 0 && (
        <Animated.View
          entering={FadeInDown.delay(500).duration(400).springify()}
          style={{ marginTop: 24 }}
        >
          <DailyStats stats={stats} />
        </Animated.View>
      )}

      {/* ─── Activity Timeline ─────────────────────────────── */}
      <Animated.View
        entering={FadeInDown.delay(600).duration(400).springify()}
        style={{ marginTop: 28, paddingHorizontal: SPACING_LG }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <Text
            variant="label"
            style={{ letterSpacing: 1 }}
          >
            TODAY'S ACTIVITY
          </Text>
          <Text
            style={{
              fontSize: 12,
              color: borderColor,
            }}
          >
            {activityList.filter((a) => a.name && a.name.length > 0).length} logged
          </Text>
        </View>

        <ActivityTimeline activities={activityList} />
      </Animated.View>
    </ScrollView>
  );
}
