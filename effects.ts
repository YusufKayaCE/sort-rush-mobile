import { useEffect } from "react";
import { setAudioModeAsync, useAudioPlayer } from "expo-audio";

const options = { downloadFirst: true, keepAudioSessionActive: true };

export function useEffects() {
  const tap = useAudioPlayer(require("./assets/tap.wav"), options);
  const lift = useAudioPlayer(require("./assets/lift.wav"), options);
  const drop = useAudioPlayer(require("./assets/drop.wav"), options);
  const match = useAudioPlayer(require("./assets/match.wav"), options);
  const invalid = useAudioPlayer(require("./assets/invalid.wav"), options);
  const win = useAudioPlayer(require("./assets/win.wav"), options);
  const lost = useAudioPlayer(require("./assets/lost.wav"), options);
  const players = { tap, lift, drop, match, invalid, win, lost };
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: false,
      interruptionMode: "mixWithOthers",
    }).catch(() => console.warn("Ses oturumu başlatılamadı."));
  }, []);
  return async (effect: string) => {
    if (!Object.prototype.hasOwnProperty.call(players, effect)) return;
    const player = players[effect as keyof typeof players];
    if (!player.isLoaded) throw new Error("Efekt yükleniyor");
    await player.seekTo(0, 0, 0);
    player.play();
  };
}
