import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const options = [
  { label: "Pomodoro", value: "pomodoro" },
  { label: "Short Break", value: "short" },
  { label: "Long Break", value: "long" },
];

export default function Header({ setCurrentTime, currentTime }) {
  return (
    <View style={styles.container}>
      {options.map((item) => (
        <TouchableOpacity
          key={item.value}
          onPress={() => setCurrentTime(item.value)}
          style={[
            styles.itemStyle,
            currentTime !== item.value && { borderColor: "transparent" },
          ]}
        >
          <Text style={{ fontWeight: "bold" }}>{item.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
  },
  itemStyle: {
    width: "33%",
    alignItems: "center",
    borderWidth: 3,
    padding: 5,
    borderRadius: 10,
    borderColor: "white",
    marginVertical: 20,
  },
});
