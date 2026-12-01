# VitaCare - Front-end

Aplicativo do **VitaCare**, sistema de gestão de clínica médica. Feito em **React Native** com **Expo** e consome a API REST do back-end em Django.

## Tecnologias

- **React Native** + **Expo** (TypeScript)
- **React Navigation** (Drawer) para a navegação entre telas: menu superior no computador e menu lateral (☰) no celular
- **fetch** para chamar a API
- **lucide-react-native** para os ícones
- **Red Hat Text**, **Red Hat Display** e **Red Hat Mono** (`@expo-google-fonts`) como fontes
- **expo-linear-gradient** para o destaque da tela inicial
- **@react-native-picker/picker** para os campos de seleção
- **@react-native-community/datetimepicker** para o calendário nativo no celular
- **expo-constants** para o app no celular descobrir o IP do computador

## Pré-requisitos

- Node.js 20.19+ ou 22.12+
- Back-end VitaCare rodando em `http://localhost:8000`
- (Opcional) aplicativo **Expo Go** no celular

## Como rodar

A API exige um token de autenticação. Gere o token no back-end:

```bash
python manage.py drf_create_token admin
```

Copie o arquivo `.env.example` para `.env.local` e cole o token em `EXPO_PUBLIC_API_TOKEN`. O `.env.local` não vai para o Git.

```bash
npm install
npx expo start
```

Com o servidor iniciado, aperte **w** para abrir no navegador (`http://localhost:8081`).

## Rodar no celular (Expo Go)

O celular abre o app direto do computador, pela rede. Não precisa hospedar nada, e o celular não acessa o banco: ele só fala com o Django do computador.

1. Celular e computador na **mesma rede** (Wi-Fi ou o hotspot do celular).
2. No back-end, suba o Django aberto para a rede:
   ```bash
   python manage.py runserver 0.0.0.0:8000
   ```
3. No front-end, rode `npx expo start` e leia o **QR Code** com o app **Expo Go** (no iPhone, pela câmera).
4. No iPhone, permita o acesso à **Rede Local** quando o Expo Go pedir.

O app descobre sozinho o IP do computador (o mesmo do QR Code) para chamar a API. Se o computador perguntar, libere as portas **8000** e **8081** no firewall.

No celular, o menu superior vira um **menu lateral** (botão ☰ ou deslizando da borda), as listas viram **cartões** e os campos de data usam o **calendário nativo**.

## Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Inicia o Expo |
| `npm run web` | Inicia o Expo direto no navegador |
| `npm run android` | Inicia o Expo para Android |
| `npm run ios` | Inicia o Expo para iOS |

## Estrutura

```
src/
├── app/index.tsx        # ponto de entrada (NavigationContainer + Drawer)
├── navigation/          # DrawerNavigator.tsx com todas as telas
├── screens/             # uma tela por arquivo (lista, novo, editar, ficha)
├── components/          # menu superior, layout (página, tabela, campos, botões), toast, modal, seletores
├── constants.ts         # endereço da API, rótulos e funções de apoio
└── styles.ts            # cores e estilos compartilhados
assets/images/vitacare.png  # logo
```

## Módulos

| Módulo | Descrição |
|---|---|
| Consultas | Agendamento e registro de consultas |
| Exames | Solicitação e acompanhamento de exames |
| Receitas | Receitas com vários medicamentos |
| Pacientes | Cadastro e ficha do paciente |
| Médicos | Cadastro de médicos |
| CIDs | Códigos CID-10 |
| Medicamentos | Cadastro de medicamentos |
| Históricos | Histórico médico dos pacientes |

## Integrantes

- Lucas Veras Amui
- Vitor Mateus Alves de Souza
