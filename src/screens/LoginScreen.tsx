import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { Button, Input } from '../components/ui';
import { colors, fonts, SHADOW, styles as base } from '../styles';

// Tela de login: troca usuário e senha pelo token da API (POST /token-autenticacao/).
// O token fica guardado no aparelho (SecureStore) e nunca no código do app.
const LoginScreen = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (loading) return;
    if (!username.trim() || !password) {
      setError('Informe usuário e senha.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
    } catch (e: any) {
      setError(e?.message ?? 'Erro ao entrar.');
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={[colors.accent, '#2bbf9b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Image source={require('../../assets/images/vitacare.png')} style={styles.logo} />
            <Text style={styles.brand}>
              Vita<Text style={styles.brandCare}>Care</Text>
            </Text>
            <Text style={styles.subtitle}>Entre para acessar o sistema da clínica</Text>

            <View style={styles.field}>
              <Text style={base.label}>Usuário</Text>
              <Input
                value={username}
                onChangeText={setUsername}
                placeholder="seu usuário"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={base.label}>Senha</Text>
              <Input
                value={password}
                onChangeText={setPassword}
                placeholder="sua senha"
                secureTextEntry
                autoComplete="password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={handleLogin}
              />
            </View>

            {!!error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.actions}>
              {loading
                ? <ActivityIndicator color={colors.accent} />
                : <Button variant="primary" title="Entrar" onPress={handleLogin} />}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 28,
    boxShadow: SHADOW,
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignSelf: 'center',
    marginBottom: 10,
  },
  brand: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    letterSpacing: -0.6,
    color: colors.accent,
    textAlign: 'center',
  },
  brandCare: {
    color: colors.coral,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text2,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  field: {
    gap: 6,
    marginBottom: 14,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.danger,
    marginBottom: 8,
  },
  actions: {
    marginTop: 8,
    minHeight: 44,
    justifyContent: 'center',
  },
});

export default LoginScreen;
