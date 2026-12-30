import { Canvas, Path } from "@shopify/react-native-skia";
import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import {
  useDerivedValue,
  useSharedValue,
  withTiming,
  Easing,
  type SharedValue,
} from "react-native-reanimated";
import { extend, fraction } from "./ink";
function Ink({
  path,
  index,
  position,
}: {
  path: string;
  index: number;
  position: SharedValue<number>;
}) {
  const end = useDerivedValue(() => fraction(position.value, index));
  return (
    <Path
      path={path}
      end={end}
      color="#4338ca"
      style="stroke"
      strokeWidth={7}
      strokeCap="round"
      strokeJoin="round"
    />
  );
}
function Button({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={{
        minHeight: 48,
        minWidth: 48,
        justifyContent: "center",
        padding: 8,
      }}
    >
      <Text
        style={{ fontWeight: "700", color: disabled ? "#64748b" : "#4338ca" }}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Pad({ glyph }: { glyph: string }) {
  const position = useSharedValue(Number.MAX_SAFE_INTEGER);
  const [paths, set] = useState<string[]>([]);
  const [redo, stash] = useState<string[]>([]);
  const [guide, toggle] = useState(true);
  return (
    <View style={{ backgroundColor: "white", borderRadius: 24, padding: 8 }}>
      <View
        style={{ height: 290, justifyContent: "center" }}
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => true}
        onResponderGrant={({ nativeEvent: e }) => {
          position.value = Number.MAX_SAFE_INTEGER;
          stash([]);
          const point = `M${e.locationX} ${e.locationY} l0.1 0`;
          set((old) => [...old, point]);
        }}
        onResponderMove={({ nativeEvent: e }) => {
          const { locationX, locationY } = e;
          set((old) => extend(old, locationX, locationY));
        }}
      >
        <Text
          pointerEvents="none"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ textAlign: "center", color: "#d4dcf5", fontSize: 155 }}
        >
          {guide ? glyph : ""}
        </Text>
        <Canvas
          pointerEvents="none"
          style={{ position: "absolute", width: "100%", height: "100%" }}
        >
          {paths.map((path, i) => (
            <Ink key={i} index={i} position={position} path={path} />
          ))}
        </Canvas>
      </View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          flexWrap: "wrap",
        }}
      >
        <Button
          title="Replay my ink"
          disabled={!paths.length}
          onPress={() => {
            position.value = 0;
            position.value = withTiming(paths.length, {
              duration: Math.min(10000, paths.length * 800),
              easing: Easing.linear,
            });
          }}
        />
        <Button
          title="Undo"
          disabled={!paths.length}
          onPress={() => {
            position.value = Number.MAX_SAFE_INTEGER;
            stash([...redo, paths[paths.length - 1]]);
            set(paths.slice(0, -1));
          }}
        />
        <Button
          title="Redo"
          disabled={!redo.length}
          onPress={() => {
            position.value = Number.MAX_SAFE_INTEGER;
            set([...paths, redo[redo.length - 1]]);
            stash(redo.slice(0, -1));
          }}
        />
        <Button
          title="Clear"
          onPress={() => {
            set([]);
            stash([]);
          }}
        />
        <Button
          title={guide ? "Hide guide" : "Show guide"}
          onPress={() => toggle(!guide)}
        />
      </View>
    </View>
  );
}
