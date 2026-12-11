# Termo de Ciência e Decisão — Retirada de Pró-labore

Formulário digital da **Empresarial Assessoria Contábil** para o cliente registrar que
recebeu a orientação sobre a retirada de pró-labore (Solução de Consulta COSIT nº 120/2016)
e formalizar a decisão da empresa. Segue o mesmo modelo do Termo IBS/CBS: site estático no
GitHub Pages + Google Apps Script para receber os termos.

## Estrutura

```
index.html                 Formulário (9 etapas)
assets/conteudo.js         TEXTOS, BASE LEGAL E CONFIGURAÇÃO — único arquivo do dia a dia
assets/app.js              Lógica: etapas, máscaras, validações, sócios, assinatura, envio
assets/pdf.js              Geração do PDF no navegador do cliente
assets/styles.css          Visual institucional
assets/jspdf.umd.min.js    Biblioteca de PDF (hospedada no próprio site, de propósito)
assets/logo.png            Logo
apps-script/Codigo.gs      Recebimento: Drive + planilha + e-mail
```

## Fluxo do cliente

1. Empresa → 2. Responsável → 3. Orientação (perguntas, riscos, base legal,
recomendações) → 4. Ciência → 5. Decisão → 6. Declaração → 7. Assinatura e LGPD →
8. Revisão → confirmação → PDF → envio → protocolo.

### As três decisões possíveis

| Opção | Quando usar | Exigência |
|---|---|---|
| 1 — Adotar a orientação | Haverá pró-labore para os sócios que atuam | Competência de início (mm/aaaa) |
| 2 — Nenhum sócio atua | Todos são sócios de capital | — |
| 3 — Não adotar (assume riscos) | Cliente recusa a orientação | Aceite específico de assunção de riscos; motivo opcional |

## Publicação — parte 1: GitHub Pages

1. Na conta `empresarialbpo`, crie o repositório **Termo-ProLabore-Empresarial** (público).
2. Envie os arquivos extraídos do .zip (não o .zip): `index.html`, `README.md` e as pastas
   `assets` (6 arquivos) e `apps-script`.
3. Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.
4. Endereço: `https://empresarialbpo.github.io/Termo-ProLabore-Empresarial/`

Ele vem em **modo demonstração** (faixa amarela): gera o PDF, mas não envia nada.

## Publicação — parte 2: recebimento no Google

1. Crie a planilha **Controle Termos Pró-labore** no Google Sheets.
2. Extensões → Apps Script → cole `apps-script/Codigo.gs`.
3. Confira o bloco `CONFIG` (destino, cópia interna, cópia ao cliente).
4. Execute **`prepararPlanilha`** e autorize ("app não verificado" é esperado: Avançado → Acessar).
5. Implantar → Nova implantação → App da Web:
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa** (não "qualquer pessoa com conta Google")
6. Copie a URL que termina em `/exec`.
7. Para testar sozinho, execute **`testarRecebimento`**.

Se mudar alguma permissão depois, faça **nova implantação** (só salvar não basta).

## Publicação — parte 3: ligar os dois

No GitHub, edite `assets/conteudo.js` direto no editor do site e altere:

```js
MODO_DEMO: false,
ENDPOINT: 'https://script.google.com/macros/s/....../exec',
```

Commit, aguarde um minuto e faça um preenchimento de teste.

## O que o escritório recebe

- **E-mail** em contato@empresarialsc.com.br com o PDF anexo e o protocolo no assunto.
- **PDF** na pasta "Termos Pró-labore" do Drive.
- **Linha na planilha**: protocolo, empresa, responsável, decisão, competência, motivo,
  código de verificação, versão do conteúdo, status do e-mail e link do PDF.
- Opcional: via do termo para o e-mail do responsável e da empresa (`ENVIAR_COPIA_CLIENTE`).

Protocolo: `EMP-PROLAB-AAAA-DDDNNN` (DDD = dia do ano). Envio repetido do mesmo protocolo
não duplica a linha.

O **código de verificação** é um resumo SHA-256 dos dados do termo. Se o PDF for
apresentado depois, confira o código e o protocolo contra a planilha.

## Manutenção do conteúdo

Tudo em `assets/conteudo.js`, comentado:

| Onde | O quê |
|---|---|
| `orientacao.perguntas` | As 4 perguntas e respostas da carta ao cliente |
| `orientacao.riscos` / `recomendacoes` | Quadros de riscos e recomendações |
| `baseLegal.itens` | Normas exibidas no formulário e no PDF |
| `ciencia.itens` | Declarações e caixas de confirmação |
| `decisao.opcoes` | Textos das 3 opções (não altere os `id`) |
| `declaracao.itens` | Itens I a VI da declaração final |
| `referencias` | Salário mínimo e limite mensal de lucros (atualize todo ano) |
| `versaoConteudo` | Suba a cada alteração relevante: vai impresso no PDF e na planilha |

Lembretes anuais: o salário mínimo (R$ 1.621,00 em 2026) aparece no texto da pergunta 3,
e o limite de R$ 50 mil da Lei nº 15.270/2025 aparece em três pontos. Busque pelos valores
ao atualizar.

## Limites

- Gmail comum: 100 e-mails/dia; Workspace: 1.500. Com a cópia ao cliente ligada, cada
  termo consome 2. Planilha e Drive continuam registrando mesmo se o e-mail travar.
- A assinatura é eletrônica simples (Lei nº 14.063/2020), reforçada pelo conjunto de
  evidências: CPF validado e igual ao do responsável, data/hora, protocolo, código de
  verificação, versão do texto e navegador. Não é assinatura com certificado ICP-Brasil.
