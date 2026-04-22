import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { sendMessageToGroq } from './src/services/groqService';

export default function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá. Sou sua assistente virtual. O que você gostaria de saber?',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const flatListRef = useRef(null);

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages, loading]);

  async function handleSend() {
    if (!input.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    const apiMessages = updatedMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const reply = await sendMessageToGroq(apiMessages);

    const assistantMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: reply,
    };

    setMessages((prev) => [...prev, assistantMessage]);
    setLoading(false);
  }

  function renderItem({ item }) {
    const isUser = item.role === 'user';

    return (
      <View
        style={[
          styles.message,
          isUser ? styles.userMessage : styles.botMessage,
        ]}
      >
        <Text style={styles.messageText}>{item.content}</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
    >
      <View style={styles.headerContainer}>
        <Text style={styles.header}>FastReply AI</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.chat}
      />

      {loading && (
        <Text style={styles.typing}>A assistente está digitando...</Text>
      )}

      <View style={styles.inputArea}>
        <TextInput
          style={styles.input}
          placeholder="Digite sua mensagem..."
          placeholderTextColor="#C4B5FD"
          value={input}
          onChangeText={setInput}
          multiline
        />

        <TouchableOpacity style={styles.button} onPress={handleSend}>
          <Text style={styles.buttonText}>Enviar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1B2E',
  },
  headerContainer: {
    paddingTop: 20,
    paddingBottom: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2A1F4A',
    borderBottomWidth: 1,
    borderBottomColor: '#4C1D95',
  },
  header: {
    color: '#F5F3FF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  chat: {
    padding: 14,
    paddingBottom: 10,
  },
  message: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 18,
    maxWidth: '82%',
    marginBottom: 10,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#7C3AED',
    borderBottomRightRadius: 6,
  },
  botMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#312E81',
    borderBottomLeftRadius: 6,
  },
  messageText: {
    color: '#FFFFFF',
    fontSize: 16,
    lineHeight: 22,
  },
  typing: {
    color: '#DDD6FE',
    fontSize: 13,
    paddingHorizontal: 16,
    paddingBottom: 6,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: '#2A1F4A',
    borderTopWidth: 1,
    borderTopColor: '#4C1D95',
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    backgroundColor: '#3B2A67',
    color: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
  },
  button: {
    marginLeft: 8,
    backgroundColor: '#A855F7',
    borderRadius: 22,
    paddingHorizontal: 18,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
});