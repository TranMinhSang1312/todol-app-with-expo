import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  Button
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';


// 1. Định nghĩa cấu trúc dữ liệu cho một Task
interface Task {
  id: string;
  title: string;
  completed: boolean;
}

export default function App() {
  // --- STATE MANAGEMENT ---
  const [inputText, setInputText] = useState<string>('')
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editTaskId, setEditTaskId] = useState<string | null>('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const savedTasks = await AsyncStorage.getItem('MY_TODO_LIST')
        if (savedTasks !== null) {
          setTasks(JSON.parse(savedTasks))
        }
      } catch (error) {
        console.log("Lỗi tải dữ liệu", error);
      }
    }
    loadData()
  }, [])
  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem('MY_TODO_LIST', JSON.stringify(tasks))
      } catch (error) {
        console.log("Lỗi lưu dữ liệu", error);
      }
    }
    if (tasks.length > 0) {
      saveData();
    } else {
      AsyncStorage.removeItem('MY_TODO_LIST');
    }
  }, [tasks])
  const handAddTask = () => {
    if (inputText === '' || inputText.trim() === "")
      return;
    if (editTaskId) {
      const updateTasks = tasks.map(task =>
        task.id === editTaskId ? { ...task, title: inputText.trim() } : task
      )
      setTasks(updateTasks);
      setEditTaskId(null);
    } else {
      const newTask = {
        id: Date.now().toString(),
        title: inputText.trim(),
        completed: false,
      }
      setTasks([...tasks, newTask])
    }
    setInputText('')
  }
  const handleDelete = (id: string) => {
    const newTask = tasks.filter(task => task.id != id)
    setTasks(newTask);
  }

  const handleToggleComplete = (id: string) => {
    const updateTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    )
    setTasks(updateTasks);
  }
  const handleEdit = (task: Task) => {
    setInputText(task.title)
    setEditTaskId(task.id)
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>To-Do List Của Sang</Text>
      <TextInput
        style={styles.input}
        placeholder='Enter work to do'
        value={inputText}
        onChangeText={setInputText}
      ></TextInput>
      <TouchableOpacity style={styles.button}
        onPress={handAddTask}>

        <Text style={styles.buttonText}>{editTaskId ? "Edit work" : "Add work"}</Text>
      </TouchableOpacity>
      <FlatList data={tasks}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
            <TouchableOpacity style={styles.taskTextContainer} onPress={() => handleToggleComplete(item.id)}>
              <Text style={[styles.taskText, item.completed && styles.taskCompleted]}>{item.title}</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity onPress={() => handleEdit(item)} style={styles.editBtn}>
                <Text style={styles.editBtnText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                <Text style={styles.deleteBtnText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}>

      </FlatList>
    </View >


  )
}

// --- CSS STYLING ---
// 3. KHU VỰC STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 20,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#3b82f6',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  taskItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between', // Đẩy chữ và nút ra 2 góc
    alignItems: 'center', // Căn giữa theo chiều dọc
  },
  taskText: {
    fontSize: 16,
    flex: 1, // Chiếm phần không gian còn lại để không bị nút Xóa chèn ép
  },
  deleteBtn: {
    backgroundColor: '#fee2e2', // Màu nền đỏ nhạt
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  deleteBtnText: {
    color: '#ef4444', // Màu chữ đỏ đậm
    fontWeight: 'bold',
  },
  taskTextContainer: {
    flex: 1, // Đẩy cái nút bấm bọc chữ rộng ra hết cỡ
  },
  taskCompleted: {
    textDecorationLine: 'line-through', // Gạch ngang chữ
    color: '#94a3b8', // Đổi chữ thành màu xám cho nó có vẻ "đã làm xong"
  },
  editBtn: {
    backgroundColor: '#e0f2fe',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  editBtnText: {
    color: '#0284c7',
    fontWeight: 'bold',
  },
});