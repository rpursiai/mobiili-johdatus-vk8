import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { firestore } from "./firebase/Config";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

type Todo = {
  id: string;
  text: string;
};

export default function App() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  useEffect(() => {
    const q = query(collection(firestore, "todos"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (s) => {
      setTodos(s.docs.map((d) => ({ id: d.id, ...(d.data() as { text: string }) })));
    });
    return unsub;
  }, []);

  const addTodo = async () => {
    await addDoc(collection(firestore, "todos"), {
      text,
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  const removeTodo = async (id: string) => {
    await deleteDoc(doc(firestore, "todos", id));
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Todo"
          />
          <Pressable onPress={addTodo}>
            <Text>Add</Text>
          </Pressable>
        </View>
        <FlatList
          data={todos}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text>{item.text}</Text>
              <Pressable onPress={() => removeTodo(item.id)}>
                <Text>Delete</Text>
              </Pressable>
            </View>
          )}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  row: { flexDirection: "row" },
  input: { flex: 1, borderWidth: 1, padding: 6 },
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
});