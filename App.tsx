import {useEffect, useRef, useState} from "react";
import {AppState} from "react-native";
import {SafeAreaProvider, SafeAreaView} from "react-native-safe-area-context";
import {WebView} from "react-native-webview";
import {StatusBar} from "expo-status-bar";
import * as Haptics from "expo-haptics";
import Storage from "@react-native-async-storage/async-storage";
import {useEffects} from "./effects";
import bundle from "./bundle.json";

const key = "sort-rush:player:v1";
export default function App() {
  const web = useRef<WebView<unknown>>(null);
  const playEffect = useEffects();
  const [doc, setDoc] = useState<{html:string} | null>(null);

  useEffect(() => {
    Storage.getItem(key).catch(() => null).then(value => {
      const encoded = JSON.stringify(value).replaceAll("<","\\u003c");
      setDoc({html:bundle.html.replace("<script>", () =>
        "<script>window.initialSave=" + encoded + ";</script><script>")});
    });
    const listener = AppState.addEventListener("change", state => {
      web.current?.injectJavaScript("window.nativeActive=" + (state === "active") +
        ";window.dispatchEvent(new Event('nativefocus'));true;");
    });
    return () => listener.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{flex:1,backgroundColor:"#101332"}}>
        <StatusBar style="light" />
        {doc && <WebView<unknown>
          ref={web}
          source={doc}
          originWhitelist={["*"]}
          onShouldStartLoadWithRequest={r => r.url === "about:blank" || r.url.startsWith("data:text/html")}
          style={{backgroundColor:"#101332"}}
          bounces={false}
          allowsBackForwardNavigationGestures={false}
          onMessage={({nativeEvent:{data}}) => {
            if (data.startsWith("save:")) {
              void Storage.setItem(key,data.slice(5)).catch(() => console.warn("Oyun kaydedilemedi"));
            } else if (data === "buzz") {
              void Haptics.selectionAsync();
            } else if (data.startsWith("fx:") && AppState.currentState === "active") {
              const name = data.slice(3);
              void playEffect(name).catch(() => {
                web.current?.injectJavaScript(
                  "window.dispatchEvent(new CustomEvent('fallbackAudio',{detail:" +
                  JSON.stringify(name) + "}));true;");
              });
            }
          }}
        />}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
