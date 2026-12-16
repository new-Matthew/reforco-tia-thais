# Reforço Escolar — Tia Thaís

Jogo educativo de adição, subtração, multiplicação, divisão e frações para crianças, com lousa interativa, correção automática, progressão de nível e contato comercial via WhatsApp.

## Funcionalidades

- Contas de adição nos níveis fácil (2 dígitos), médio (3 dígitos) e difícil (4 dígitos com reservas encadeadas), com seletor de tipos de número inteiros, decimais ou frações.
- Somas decimais com vírgula alinhada, zeros de preenchimento e casas de centésimos e décimos em todos os níveis.
- Contas de subtração nos níveis fácil (2 dígitos), médio (3 dígitos) e difícil (4 dígitos com empréstimos encadeados), com seletor de números inteiros ou decimais.
- Subtrações decimais com vírgula alinhada, zeros de preenchimento e empréstimos encadeados, com variação na quantidade de algarismos antes e depois da vírgula no nível difícil.
- Multiplicação nos níveis fácil, médio e difícil, com seletor de números inteiros ou decimais, preenchimento do "vai um" e alinhamento dos fatores pela vírgula. No nível médio, após a unidade o foco sobe para o "vai um" quando houver transporte, depois para a centena quando o resultado exige três casas e, por fim, para a dezena; sem centena, segue direto para a dezena, sem inverter as casas ao começar pela unidade e mantendo a dezena estável quando o aluno começa por ela.
- Multiplicações decimais resolvidas como inteiros, com zeros de preenchimento e controle da vírgula liberado só depois do produto final, movendo a vírgula entre as células preenchidas pelo aluno sem revelar o produto pronto.
- Tabuada contextual de apoio exclusiva da multiplicação: um chip na área da lousa abre, somente ao clique, a tabuada do fator relevante da etapa atual, sempre recolhida ao trocar de desafio ou de etapa e atualizada para o novo fator. Também aparece na etapa "divide pelo de baixo e multiplica pelo de cima" das frações.
- Frações como tipo de número da adição e da subtração, nos níveis fácil, médio e difícil, com resultado sempre positivo e próprio. No nível fácil, soma ou subtração de frações próprias com denominadores iguais (3 a 10), barras coloridas para representar os numeradores e resposta digitada em numerador e denominador separados, com foco automático entre os dois campos e sem simplificação automática. No nível médio, denominadores diferentes com MMC amigável e um fluxo de caderno em três etapas: fatoração simultânea em barra vertical para descobrir o MMC, mini-contas interativas de "divide pelo de baixo e multiplica pelo de cima" (com setas laranjas na divisão e roxas na multiplicação) para chegar às frações equivalentes e, só então, a soma ou subtração final com denominadores iguais. No nível difícil, a operação envolve três frações com denominadores diferentes, a tabela vertical de MMC aceita os três números, as conversões e o resultado final mostram os três numeradores sobre o denominador comum e, quando a soma permite, um passo guiado de simplificação pelo MDC convida o aluno a dividir numerador e denominador pelo mesmo divisor. A tabela de fatoração repete os números não divisíveis, preenche uma linha por fator primo e destaca o produto final em âmbar; a etapa ativa recebe destaque e as seguintes ficam bloqueadas até a conclusão da anterior.
- Menu de operações restrito a adição, subtração, multiplicação e divisão; o tipo de número (inteiros, decimais ou frações) é escolhido separadamente.
- Dica progressiva nas operações difíceis, nas operações decimais e nas frações: destaca apenas os números da etapa atual, incluindo colunas decimais, divisor, dividendo parcial, produto, resto na divisão e campos/barras das frações, após 3 segundos de inatividade ou quando a resposta é recusada.
- Divisão em formato de chave nos níveis fácil (2 dígitos por 1 dígito, exata), médio (3 dígitos por 2 dígitos) e difícil (4 dígitos por 2 dígitos), com quociente, subtrações intermediárias, resto e indicação do dígito que desce a cada etapa.
- Divisões decimais nos níveis fácil, médio e difícil, com um passo guiado para igualar as casas decimais, acrescentar zeros e eliminar as vírgulas antes de abrir a conta inteira equivalente.
- Preenchimento dos passos de "vai um" e empréstimo.
- Correção automática das respostas pela API.
- Placar, sequência de acertos e barra de progresso.
- Subida automática de nível após cinco acertos seguidos.
- Mini-player de música de fundo recolhido por padrão, com link de vídeo ou playlist do YouTube, play/pause, volume, mudo e próxima faixa sem interromper o desafio atual.
- Bot tutor pedagógico: após um erro, o botão **Explicar por que errei** pede ao OpenRouter uma explicação sobre os campos divergentes; o botão **Tutorial didático** monta um passo a passo navegável (2 a 4 passos) sem recarregar a lousa. Se o OpenRouter estiver sem chave ou responder 429/5xx/timeout, o jogo usa uma explicação local de apoio sem revelar a resposta final.
- Interface responsiva com a identidade visual da marca.

## Tecnologias

- Java 17
- Spring Boot 3.4.4
- Maven
- HTML, CSS e JavaScript puro
- JUnit 5 e Node.js Test Runner

## Como executar

```bash
./mvnw spring-boot:run
```

Acesse: http://localhost:8080

O bot tutor usa a API do OpenRouter no backend. Defina a chave apenas no ambiente do servidor, nunca em arquivos estáticos ou no Git:

```bash
export OPENROUTER_API_KEY="sua-chave"
./mvnw spring-boot:run
```

Configurações opcionais: `OPENROUTER_API_URL` (padrão `https://openrouter.ai/api/v1/chat/completions`), `OPENROUTER_MODEL` (padrão `openrouter/free`), `OPENROUTER_HTTP_REFERER`, `OPENROUTER_X_TITLE`, `OPENROUTER_TIMEOUT_SECONDS` (padrão `12`) e `TUTOR_MAX_PAYLOAD_BYTES` (padrão `16384`). Endpoint: `POST /api/tutor/explicar`.

Para gerar e executar o pacote:

```bash
./mvnw clean package
java -jar target/jogo-matematica-1.0.0.jar
```

## Testes

Backend:

```bash
./mvnw test
```

Frontend:

```bash
node --test src/test/js/*.test.js
```

## Estrutura

- `src/main/java`: API REST e regras do jogo.
- `src/main/resources/static`: interface do jogo.
  - `app.js`: orquestração da interface e integração com a API.
  - `calculos.js`: constantes e cálculos compartilhados (dígitos, transporte e composição do resultado).
  - `multiplicacao.js`, `divisao.js`, `adicao-subtracao.js` e `fracao.js`: modelos e regras puras de cada domínio.
  - `progressao.js`: níveis, progresso e seleção da dica atual.
  - `lousa-foco.js`: foco, navegação por digitação e teclado.
  - `dica-progressiva.js`: destaque gradual das dicas.
  - `miniplayer.js`: player de música de fundo integrado ao YouTube.
  - `feedback-conferencia.js`: diagnóstico dos campos divergentes na conferência.
  - `tutor.js`: payload do tutor, fallback local e navegação do tutorial.
- `docs`: cópia estática publicada, sincronizada com `src/main/resources/static`.
- `src/test/java`: testes do backend.
- `src/test/js`: testes das funções do frontend.
