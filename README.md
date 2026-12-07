# VitaCare - App (Front-end)

[![CI](https://github.com/lucasamui/VitaCare-Front/actions/workflows/ci.yml/badge.svg)](https://github.com/lucasamui/VitaCare-Front/actions/workflows/ci.yml)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

Aplicativo do **VitaCare**, sistema de gestão de clínica médica. Feito em **React Native + Expo (TypeScript)**, roda no **navegador, Android e iOS** com o mesmo código e consome a API REST do **[VitaCare-Back](https://github.com/lucasamui/VitaCare-Back)** (Django REST Framework).

> Projeto acadêmico desenvolvido na faculdade, a partir dos roteiros da disciplina. Depois da entrega, foi evoluído com login seguro, integração contínua e configuração de deploy web.

<!--
## Telas

Para mostrar as telas aqui, salve os prints em docs/screenshots/ com estes nomes e apague as linhas de comentário.

| Login | Consultas | Ficha do paciente | Celular |
|---|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Consultas](docs/screenshots/consultas.png) | ![Paciente](docs/screenshots/paciente.png) | ![Celular](docs/screenshots/celular.png) |
-->

## Destaques técnicos

- **Uma base de código, três plataformas:** web, Android e iOS, com layout responsivo (menu superior no computador; menu lateral, listas em cartões e calendário nativo no celular).
- **Login com token seguro:** usuário e senha são trocados por um token da API, guardado no **SecureStore** (Keychain/Keystore) no celular. Nenhum token fica no código ou no bundle do app. Token inválido leva de volta ao login.
- **TypeScript em modo `strict`** e navegação tipada (`DrawerParamList`).
- **Camada de API** com tempo limite (`AbortController`), tratamento de erros e mensagens da API mostradas ao usuário.
- **Componentes reutilizáveis:** tabela responsiva, campos com máscara (CPF, telefone), seletores, toast e modal de confirmação.
- **CRUD completo** de 8 módulos, com relacionamentos (consulta com vários CIDs, receita com vários medicamentos).
- **CI no GitHub Actions:** checagem de tipos e build web a cada push.
- **Deploy web pronto** para a Vercel (`vercel.json`).

## Tecnologias

| Tecnologia | Uso |
|---|---|
| React Native 0.88 + Expo SDK 58 | App multiplataforma |
| TypeScript | Tipagem estática (`strict`) |
| React Navigation (Drawer) | Navegação entre telas |
| expo-secure-store | Armazenamento seguro do token |
| fetch + AbortController | Chamadas à API com tempo limite |
| lucide-react-native | Ícones |
| expo-linear-gradient, Red Hat (Google Fonts) | Identidade visual |
| @react-native-picker/picker, datetimepicker | Campos de seleção e data nativos |

## Arquitetura

```mermaid
flowchart LR
    U[Usuário] --> L[LoginScreen]
    L -- usuário e senha --> T[POST /token-autenticacao/]
    T -- token --> S[(SecureStore)]
    S --> A[AuthContext]
    A --> D[DrawerNavigator<br/>8 módulos]
    D -- "Authorization: Token" --> API[VitaCare-Back<br/>/api/]
    API -- 401 --> A
```

## Como rodar

**Pré-requisitos:** Node.js 20.19+ ou 22.12+ e o [back-end](https://github.com/lucasamui/VitaCare-Back) rodando em `http://localhost:8000`, com um usuário criado (`python manage.py createsuperuser`).

```bash
npm install
npx expo start
```

Aperte **w** para abrir no navegador (`http://localhost:8081`) e entre com o usuário e a senha do back-end.

Para apontar para uma API publicada, copie `.env.example` para `.env.local` e preencha `EXPO_PUBLIC_API_URL`.

## Rodar no celular (Expo Go)

1. Celular e computador na **mesma rede** (Wi-Fi ou o hotspot do celular).
2. No back-end, suba o Django aberto para a rede: `python manage.py runserver 0.0.0.0:8000`
3. Rode `npx expo start` e leia o **QR Code** com o app **Expo Go** (no iPhone, pela câmera).
4. No iPhone, permita o acesso à **Rede Local** quando o Expo Go pedir.

O app descobre sozinho o IP do computador (o mesmo do QR Code) para chamar a API. Se o computador perguntar, libere as portas **8000** e **8081** no firewall.

## Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Inicia o Expo |
| `npm run web` | Inicia direto no navegador |
| `npm run android` / `npm run ios` | Inicia para Android / iOS |
| `npm run typecheck` | Checa os tipos (TypeScript) |
| `npm run build:web` | Gera a versão web em `dist/` |

## Deploy web

Na [Vercel](https://vercel.com), importe o repositório: o `vercel.json` já define o build (`npm run build:web`) e a pasta `dist`. Configure a variável `EXPO_PUBLIC_API_URL` com o endereço do back-end publicado e libere o domínio do site em `CORS_ALLOWED_ORIGINS` no back-end.

## Estrutura

```
src/
├── app/index.tsx        # ponto de entrada (fontes, providers, login ou app)
├── auth/                # AuthContext (login/logout) e armazenamento seguro do token
├── navigation/          # DrawerNavigator.tsx com todas as telas (rotas tipadas)
├── screens/             # login e uma tela por arquivo (lista, novo, editar, ficha)
├── components/          # menu superior, layout (página, tabela, campos, botões), toast, modal, seletores
├── constants.ts         # endereço e chamadas da API, máscaras e funções de apoio
└── styles.ts            # cores e estilos compartilhados
assets/images/vitacare.png  # logo
```

## Módulos

| Módulo | Descrição |
|---|---|
| Consultas | Agendamento e registro de consultas, com diagnósticos CID-10 |
| Exames | Solicitação e acompanhamento de exames |
| Receitas | Receitas com vários medicamentos |
| Pacientes | Cadastro e ficha do paciente |
| Médicos | Cadastro de médicos |
| CIDs | Códigos CID-10 |
| Medicamentos | Cadastro de medicamentos |
| Históricos | Histórico médico dos pacientes |

## Autor

- Lucas Veras Amui ([@lucasamui](https://github.com/lucasamui))

## Licença

[MIT](LICENSE)
