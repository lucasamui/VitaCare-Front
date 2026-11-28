import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { fonts } from '../styles';
import { Animated, StyleSheet, Text, View } from 'react-native';

type ToastType = 'success' | 'error';

type ToastItem = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastContextType = {
  show: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextType>({ show: () => {} });

let counter = 0;

// Provider: guarda a lista de mensagens e desenha os toasts por cima das telas
export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const show = (message: string, type: ToastType = 'success') => {
    const id = ++counter;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <View style={styles.container} pointerEvents="box-none">
        {toasts.map(t => (
          <ToastMessage key={t.id} toast={t} />
        ))}
      </View>
    </ToastContext.Provider>
  );
};

// Hook usado nas telas: const { show } = useToast();
export const useToast = () => useContext(ToastContext);

const ToastMessage = ({ toast }: { toast: ToastItem }) => {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  }, []);

  const isSuccess = toast.type === 'success';

  return (
    <Animated.View style={[styles.toast, isSuccess ? styles.toastSuccess : styles.toastError, { opacity }]}>
      <View style={[styles.icon, isSuccess ? styles.iconSuccess : styles.iconError]}>
        <Text style={[styles.iconText, { color: isSuccess ? '#15995a' : '#e04f4f' }]}>
          {isSuccess ? '✓' : '✕'}
        </Text>
      </View>
      <Text style={styles.message}>{toast.message}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 80,
    right: 24,
    alignItems: 'flex-end',
    gap: 10,
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    backgroundColor: '#fff',
    minWidth: 240,
    maxWidth: 360,
    shadowColor: '#102822',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    elevation: 6,
  },
  toastSuccess: {
    borderColor: 'rgba(21, 153, 90, 0.25)',
    borderLeftColor: '#15995a',
  },
  toastError: {
    borderColor: 'rgba(224, 79, 79, 0.25)',
    borderLeftColor: '#e04f4f',
  },
  icon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSuccess: {
    backgroundColor: 'rgba(21, 153, 90, 0.15)',
  },
  iconError: {
    backgroundColor: 'rgba(224, 79, 79, 0.12)',
  },
  iconText: {
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  message: {
    flexShrink: 1,
    fontSize: 13,
    fontFamily: fonts.medium,
    color: '#1b2b28',
  },
});
