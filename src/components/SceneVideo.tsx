import React from "react";
import { StyleSheet } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import { md, themedStyles } from "../theme";

/**
 * Plays a scene's real clip behind the spoken words, from the start each time.
 * It is silent and repeats, because the app's voice decides how long a scene lasts.
 */
export function SceneVideo({ clip, label, playing }: { clip: string | number; label: string; playing: boolean }) {
  const player = useVideoPlayer(clip, (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = "mixWithOthers"; // never interrupt the voice
  });

  React.useEffect(() => {
    if (playing) {
      player.currentTime = 0;
      player.play();
    } else {
      player.pause();
    }
  }, [playing, player]);

  return (
    <VideoView
      style={styles.video}
      player={player}
      contentFit="cover"
      nativeControls={false}
      accessibilityLabel={label}
    />
  );
}

const styles = themedStyles(() => StyleSheet.create({
  video: {
    width: "100%",
    height: 220,
    backgroundColor: md.colors.mediaBackground,
  },
}));
