import { useEffect, useState, useRef } from "react";
import {
  StyleSheet,
  Platform,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import Header from "./src/components/Header";
import Timer from "./src/components/Timer";
import { Audio } from "expo-av";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

// Configuración global de notificaciones en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const colors = {
  pomodoro: "#F7D36F",
  short: "#E2D9CE",
  long: "#D7BDE2",
};

const timeConfig = {
  pomodoro: 25 * 60,
  short: 5 * 60,
  long: 15 * 60,
};

export default function App() {
  const [currentTime, setCurrentTime] = useState("pomodoro");
  const [isActive, setIsActive] = useState(false);
  const [time, setTime] = useState(timeConfig["pomodoro"]);
  const intervalRef = useRef(null);
  const soundRef = useRef(null);

  // Solicitar permisos de notificación al iniciar
  useEffect(() => {
    const requestPermissions = async () => {
      if (Device.isDevice) {
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== "granted") {
          alert("No se otorgaron permisos para notificaciones.");
        }
      } else {
        alert("Las notificaciones solo funcionan en dispositivos reales.");
      }
    };

    requestPermissions();
  }, []);

  // Control del temporizador
  useEffect(() => {
    if (isActive) {
      // Limpiar cualquier temporizador anterior
      clearInterval(intervalRef.current);

      // Iniciar sonido en loop
      playSoundLoop();

      // Iniciar intervalo
      intervalRef.current = setInterval(() => {
        setTime((prevTime) => {
          if (prevTime <= 1) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            stopSound();
            setIsActive(false);
            sendNotification();
            return timeConfig[currentTime]; // Reiniciar tiempo automáticamente
          }
          return prevTime - 1;
        });
      }, 1000); // CORREGIDO: antes estaba en 1 ms, ahora 1000 ms = 1 segundo
    }

    // Limpieza al desmontar o al cambiar `isActive`
    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [isActive]);

  // Start / Stop
 const handleStartStop = async () => {
  if (isActive) {
    // Si se detiene, cancela la notificación programada
    await Notifications.cancelAllScheduledNotificationsAsync();
    setIsActive(false);
  } else {
    setIsActive(true);

    let seconds = timeConfig[currentTime]; // tiempo según modo

    let title = "";
    let body = "";

    switch (currentTime) {
      case "pomodoro":
        title = "⏰ ¡Tiempo terminado!";
        body = "Tu sesión Pomodoro ha finalizado. ¡Toma un descanso!";
        break;
      case "short":
        title = "🧘‍♂️ Descanso terminado";
        body = "Tu descanso corto ha terminado. ¡Hora de volver!";
        break;
      case "long":
        title = "😴 Descanso largo finalizado";
        body = "Tu descanso largo ha terminado. ¡Vamos con otra sesión!";
        break;
    }

    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: { seconds }, // esto permite que llegue incluso en segundo plano
    });
  }
};


  const handleModeChange = async (mode) => {
  // Detener el temporizador y sonido
  clearInterval(intervalRef.current);
  stopSound();

  // Cancelar todas las notificaciones programadas
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Cambiar estado al nuevo modo
  setIsActive(false);
  setCurrentTime(mode);
  setTime(timeConfig[mode]);
};


  // Reproducir sonido en loop
  const playSoundLoop = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.unloadAsync();
      }

      const { sound } = await Audio.Sound.createAsync(
        require("./assets/click.mp3")
      );
      soundRef.current = sound;
      await sound.setIsLoopingAsync(true);
      await sound.playAsync();
    } catch (error) {
      console.warn("Error al reproducir el sonido:", error);
    }
  };

  // Detener sonido
  const stopSound = async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }
    } catch (error) {
      console.warn("Error al detener el sonido:", error);
    }
  };

  // Enviar notificación local
  const sendNotification = async () => {
  try {
    let title = "";
    let body = "";

    switch (currentTime) {
      case "pomodoro":
        title = "⏰ ¡Tiempo terminado!";
        body = "Tu sesión Pomodoro ha finalizado. ¡Toma un descanso corto.";
        break;
      case "short":
        title = "🧘‍♂️ Descanso terminado";
        body = "Tu descanso corto ha terminado. ¡Hora de concentrarse de nuevo!";
        break;
      case "long":
        title = "😴 Descanso largo finalizado";
        body = "Tu descanso largo ha terminado. ¡De vuelta al trabajo!";
        break;
      default:
        title = "⏰ Tiempo finalizado";
        body = "El temporizador ha llegado a cero.";
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
      },
      trigger: null, // Inmediato
    });
  } catch (error) {
    console.warn("Error al enviar la notificación:", error);
  }
};


  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors[currentTime] }]}
    >
      <View
        style={{
          flex: 1,
          paddingHorizontal: 15,
          paddingTop: Platform.OS === "android" ? 30 : 0,
        }}
      >
        <Text style={styles.text}>Pomodoro</Text>
        <Header currentTime={currentTime} setCurrentTime={handleModeChange} />
        <Timer time={time} />
        <TouchableOpacity onPress={handleStartStop} style={styles.button}>
          <Text style={styles.buttonText}>{isActive ? "STOP" : "START"}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  text: {
    fontSize: 32,
    fontWeight: "bold",
  },
  button: {
    alignItems: "center",
    backgroundColor: "#333333",
    padding: 15,
    borderRadius: 15,
    marginTop: 15,
    justifyContent: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
