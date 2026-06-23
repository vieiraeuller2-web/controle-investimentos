# Controle de Investimentos

Frontend React para acompanhamento de investimentos, integrado a um Web App do Google Apps Script e ao Google Sheets. O Telegram permanece executando no Apps Script; nenhum token ou credencial sensível é exposto no frontend.

## Instalação

```bash
npm install
```

Se o PowerShell bloquear `npm.ps1`, use `npm.cmd install`.

## Configurar a API

1. Copie `.env.example` para um arquivo chamado `.env`.
2. Confirme a URL publicada do seu Apps Script:

```env
VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/SUA_URL_DO_APPS_SCRIPT/exec
```

O arquivo `.env` não deve ser commitado. Sem essa variável, o app usa apenas dados mockados locais e mostra um aviso claro durante o desenvolvimento. Quando a URL existe, todos os dados são buscados exclusivamente na API real.

## Rodar localmente

```bash
npm run dev
```

Depois abra a URL indicada pelo Vite, normalmente `http://localhost:5173`.

Para validar o build:

```bash
npm run build
```

## Login de teste

```text
E-mail: cliente@demo.com
Senha: 123456
```

Essas credenciais devem existir na sua planilha/API do Apps Script. No fallback sem URL configurada elas também funcionam com os dados mockados.

## Como testar lançamentos pelo app

1. Faça login e abra **Lançamentos**.
2. Clique em **Novo lançamento**.
3. Informe data, tipo, ticker, quantidade e preço/valor recebido.
4. Salve. O frontend envia `POST` para `?action=criarLancamento`, com `Content-Type: text/plain;charset=utf-8`, corpo JSON e `ORIGEM_LANCAMENTO: "APP"`.
5. A tabela recarrega após criar, editar ou excluir. O Dashboard também é atualizado ao receber um evento de alteração de lançamentos.

Para dividendos, JCP e rendimentos de FII, a interface organiza o lançamento com quantidade `1` quando for informado somente o valor recebido.

## Como testar os dados do Sheets

Com `VITE_APPS_SCRIPT_URL` configurada, faça login e navegue por Dashboard, Lançamentos, Carteira, Insights e Configurações. O app usa estas actions:

- `login`
- `listarLancamentos`
- `criarLancamento`
- `editarLancamento`
- `excluirLancamento`
- `dashboard`
- `carteira`
- `insights`
- `configuracoes`

As respostas devem seguir o contrato:

```json
{ "success": true, "data": {}, "error": null }
```

O token retornado no login é salvo apenas no navegador com a chave `invest_token`; os dados do usuário ficam em `invest_usuario`. Nas próximas chamadas ele é enviado dentro do corpo JSON. Se a API indicar token ou sessão expirada, o app limpa a sessão e retorna ao Login.

## Telegram

O frontend somente exibe estado, Chat ID, username e código de vinculação retornados em `configuracoes`. O polling, `getUpdates`, mensagens e qualquer token do bot pertencem exclusivamente ao Apps Script.

Na tela de configurações, a instrução exibida para o usuário é: abra o bot, envie `/start` e depois envie o código de vinculação.
