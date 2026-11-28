import React, { createContext, useContext, useRef, useState } from 'react';
import { fonts } from '../styles';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type ConfirmContextType = {
  confirm: (title: string, message?: string) => Promise<boolean>;
};

const ConfirmContext = createContext<ConfirmContextType>({ confirm: async () => false });

// Provider: guarda o estado do modal e desenha ele por cima das telas
export const ConfirmProvider = ({ children }: { children: React.ReactNode }) => {
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const resolveRef = useRef<((value: boolean) => void) | null>(null);

  // Abre o modal e devolve uma Promise que resolve true (Excluir) ou false (Cancelar)
  const confirm = (titleText: string, messageText = 'Esta ação não pode ser desfeita.') => {
    setTitle(titleText);
    setMessage(messageText);
    setVisible(true);
    return new Promise<boolean>(resolve => {
      resolveRef.current = resolve;
    });
  };

  const answer = (value: boolean) => {
    setVisible(false);
    resolveRef.current?.(value);
    resolveRef.current = null;
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => answer(false)}>
        <Pressable style={styles.backdrop} onPress={() => answer(false)}>
          <Pressable style={styles.box}>
            <View style={styles.icon}>
              <Text style={styles.iconText}>!</Text>
            </View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.btnGhost} onPress={() => answer(false)}>
                <Text style={styles.btnGhostText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnDanger} onPress={() => answer(true)}>
                <Text style={styles.btnDangerText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </ConfirmContext.Provider>
  );
};

// Hook usado nas telas: const { confirm } = useConfirm();
export const useConfirm = () => useContext(ConfirmContext);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 40, 34, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  box: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 32,
    paddingHorizontal: 28,
    width: 380,
    maxWidth: '100%',
    alignItems: 'center',
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 14,
    backgroundColor: 'rgba(224, 79, 79, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 24,
    fontFamily: fonts.extrabold,
    color: '#e04f4f',
  },
  title: {
    fontSize: 17,
    fontFamily: fonts.semibold,
    color: '#1b2b28',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: '#586c67',
    marginBottom: 24,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  btnGhost: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#dbe6e2',
    backgroundColor: '#fff',
  },
  btnGhostText: {
    color: '#586c67',
    fontSize: 13,
    fontFamily: fonts.semibold,
  },
  btnDanger: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(224, 79, 79, 0.25)',
    backgroundColor: 'rgba(224, 79, 79, 0.08)',
  },
  btnDangerText: {
    color: '#e04f4f',
    fontSize: 13,
    fontFamily: fonts.semibold,
  },
});
