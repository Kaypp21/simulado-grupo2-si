# Simulado Digital — Engenharia de Software (AEC • Grupo 2)

Solução da **Atividade Extensionista Curricularizada (AEC)** de *Tópicos em Sistemas de Informação* (8º período, UEMG Unidade Carangola, Profa. Clarete Aparecida Diniz Gomes): um simulado interativo para revisão de **Engenharia de Software**, com questões do ENADE e do POSCOMP, explicação de cada resposta e fonte identificada.

🔗 **Acesse o simulado:** [kaypp21.github.io/simulado-grupo2-si](https://kaypp21.github.io/simulado-grupo2-si/)

---

## 1. Área temática e finalidade

**Área:** Grupo 2 — Engenharia de Software (processos, requisitos, modelagem, métodos ágeis, testes, qualidade e manutenção).

**Público:** estudantes de Sistemas de Informação e áreas afins, e pessoas que se preparam para o ENADE, o POSCOMP e concursos da área.

**Finalidade:** oferecer um espaço gratuito, sem cadastro, para estudar e revisar os conteúdos de Engenharia de Software resolvendo questões de provas reais, com retorno imediato sobre acertos e erros.

## 2. Como usar

1. Abra o link do simulado.
2. Escolha o **modo**:
   - **Simulado:** o gabarito só aparece no final, como numa prova.
   - **Estudo:** a explicação aparece logo depois de cada resposta.
3. Se quiser, filtre por **tema** (clicando em um dos cartões) e por **nível de dificuldade**, e escolha a quantidade de questões.
4. Responda, navegue pelo **mapa da prova** e marque as dúvidas para revisão.
5. Ao finalizar, veja seu **desempenho por tema**, o **gabarito comentado** com a fonte de cada questão e responda ao formulário de avaliação.

## 3. Funcionalidades

- Filtro por subárea e por nível de dificuldade, com questões sorteadas em ordem aleatória.
- Modo Simulado e Modo Estudo.
- Mapa da prova, marcação para revisão e cronômetro.
- Diagnóstico de desempenho por subárea.
- Gabarito comentado, com justificativa da alternativa correta, análise das demais e fonte (prova, instituição, ano e número da questão).
- Histórico das últimas tentativas, salvo no próprio navegador.
- Card de avaliação do público (formulário de feedback).

## 4. Base de questões e fontes

A base tem **39 questões**, todas com cinco alternativas, gabarito e explicação.

| Fonte | Edições | Questões |
|---|---|---|
| ENADE (INEP) | 2011, 2014, 2017 e 2021 | 25 |
| POSCOMP (SBC) | 2017 (adaptada), 2019, 2023, 2024 e 2025 | 14 |

**Subáreas:** Manutenção e Configuração, Engenharia de Requisitos, Modelagem de Software, Processos e Métodos Ágeis, Qualidade de Software, Testes de Software, Arquitetura de Software e Gerência de Projetos.

Para cada questão o arquivo `data/questoes_grupo2.json` registra: prova, instituição, ano, número da questão, subárea, nível de dificuldade, gabarito e justificativa. Questões do POSCOMP 2017 foram adaptadas; o gabarito delas foi conferido pelo conteúdo (Sommerville e UML), pois não há gabarito oficial para a versão adaptada.

> As questões são usadas para fins educacionais, com a fonte indicada em cada uma. Os direitos pertencem ao INEP/MEC (ENADE) e à SBC (POSCOMP).

## 5. Tecnologias

HTML, CSS e JavaScript puros, sem dependências ou servidor.

| Arquivo | Função |
|---|---|
| `index.html` | estrutura das telas |
| `css/style.css` | visual e layout responsivo |
| `js/app.js` | lógica do simulado |
| `data/questoes_grupo2.json` | base de questões |
| `assets/img/` | figuras das questões |

## 6. Como rodar localmente

Abra o site publicado ou rode um servidor local (por exemplo, a extensão *Live Server* do VS Code, ou `python -m http.server` na pasta do projeto). Abrir o `index.html` direto pelo arquivo não funciona, porque o navegador bloqueia a leitura do JSON.

## 7. Como adicionar questões

Inclua um objeto em `data/questoes_grupo2.json` seguindo o formato das existentes (`id`, `subarea`, `nivel_dificuldade`, `fonte`, `enunciado`, `imagem_url`, `alternativas`, `gabarito`, `justificativa`). Novas subáreas aparecem sozinhas no filtro. As imagens ficam em `assets/img/`.

## 8. Etapas do desenvolvimento

| Etapa | O que foi feito |
|---|---|
| 1. Definição da proposta | Definição do público, do tema (Engenharia de Software) e do formato (simulado digital). |
| 2. Seleção e análise das questões | Seleção de questões do ENADE e do POSCOMP, conferência dos gabaritos e escrita das explicações e fontes. |
| 3. Planejamento e desenvolvimento | Construção do site: filtros, modos de prova, mapa, diagnóstico e gabarito comentado. |
| 4. Testes e ajustes | Conferência dos gabaritos e das explicações, correção de imagem ausente e validação do arquivo de questões antes da publicação. |
| 5. Disponibilização e interação com o público | Publicação do site, divulgação ao público e coleta de avaliações pelo formulário (seção 9). |

## 9. Avaliação do público

Ao final do simulado, o usuário vê um card com o link do formulário de avaliação (clareza das questões, usabilidade e sugestões).

Formulário: [Avaliação do Simulado Digital de Engenharia de Software](https://form.jotform.com/263353204498056)

## 10. Integrantes e participação

| Integrante | Etapas em que participou | Principais atividades |
|---|---|---|
| `Nome 1` | `Ex.: 1, 2, 3, 4, 5` | `Ex.: seleção de questões, desenvolvimento do site` |
| `Nome 2` | `...` | `...` |
| `Nome 3` | `...` | `...` |

## 11. Melhorias futuras

- Mais questões em Gerência de Projetos e Arquitetura de Software, e questões de nível avançado.
- Embaralhar as alternativas a cada tentativa.
- Praticar apenas as questões erradas.
- Evolução do desempenho por subárea ao longo do tempo.
- Integração com as soluções dos outros grupos no *Banco Interativo de Estudos em Sistemas de Informação*.

---

AEC • Tópicos em Sistemas de Informação • UEMG Carangola • 2026
