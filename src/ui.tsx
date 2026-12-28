import { useColorScheme, Text, View, Pressable } from "react-native";
import { Canvas, Circle, Path } from "@shopify/react-native-skia";
import Animated, { FadeInDown } from "react-native-reanimated";
export function usePalette() {
  return useColorScheme() === "dark"
    ? { bg: "#10162a", paper: "#202c46", ink: "#f5f7ff", accent: "#a5b4fc" }
    : { bg: "#f3f5fe", paper: "#fff", ink: "#162344", accent: "#4338ca" };
}
export function Label({
  children,
  size = 18,
  center = false,
}: {
  children: React.ReactNode;
  size?: number;
  center?: boolean;
}) {
  return (
    <Text
      style={{
        fontSize: size,
        textAlign: center ? "center" : "left",
        fontWeight: size >= 24 ? "800" : "500",
        color: usePalette().ink,
      }}
    >
      {children}
    </Text>
  );
}
export function Card({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: usePalette().paper,
        padding: 20,
        gap: 14,
        borderRadius: 24,
      }}
    >
      {children}
    </View>
  );
}
export function Action({
  title,
  go,
  primary = false,
}: {
  title: string;
  go: () => void;
  primary?: boolean;
}) {
  const theme = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={go}
      style={({ pressed }) => ({
        opacity: pressed ? 0.72 : 1,
        backgroundColor: primary ? "#4338ca" : theme.paper,
        borderRadius: 18,
        padding: 15,
        minHeight: 52,
        borderWidth: 1,
        borderColor: primary ? "#4338ca" : "#94a3b8",
      })}
    >
      <Text
        style={{
          color: primary ? "white" : theme.accent,
          fontSize: 17,
          fontWeight: "700",
          textAlign: "center",
        }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Bird() {
  return (
    <Animated.View entering={FadeInDown} style={{ alignSelf: "center" }}>
      <Canvas style={{ width: 170, height: 145 }}>
        <Circle cx={85} cy={77} r={66} color="#ccfbf1" />
        <Path
          path="M72 42 Q35 2 69 9 Q94 15 87 44 Q104 8 122 21 Q124 40 87 49Z"
          color="#0d9488"
        />
        <Circle cx={85} cy={80} r={52} color="#4f46e5" />
        {[64, 106].map((x) => (
          <Circle key={x} cx={x} cy={72} r={21} color="white" />
        ))}
        {[67, 103].map((x) => (
          <Circle key={x} cx={x} cy={74} r={8} color="#13213d" />
        ))}
        <Path path="M74 88 L96 88 L85 101Z" color="#fbbf24" />
        <Path
          path="M22 94 Q53 88 85 112 Q117 88 148 94 L136 126 Q106 124 85 140 Q60 124 34 126Z"
          color="#14b8a6"
        />
      </Canvas>
    </Animated.View>
  );
}
