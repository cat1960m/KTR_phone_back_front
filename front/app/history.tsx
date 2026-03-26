import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const HistoryScreen = () => {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const load = async () => {
      const data = await AsyncStorage.getItem("scans");
      setItems(data ? JSON.parse(data) : []);
    };
    load();
  }, []);

  return (
    <View style={styles.container}>
      <View style={{ padding: 20 }}>
        <Text
          style={{ fontSize: 22, marginBottom: 20, color: "black" }}
        >{`Scan History ${items.length}`}</Text>

        <FlatList
          data={items}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }: { item: any }) => (
            <View style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 18 }}>{item.toString()}</Text>
              {/*  <Text style={{ color: "gray" }}>{item.time}</Text> */}
            </View>
          )}
        />
      </View>
    </View>
  );
};

export default HistoryScreen;
const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  }
})
