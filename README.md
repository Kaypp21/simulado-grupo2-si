# Simulado Digital — Engenharia de Software (AEC • Grupo 2)

Solução da **Atividade Extensionista Curricularizada** de *Tópicos em Sistemas de Informação* (UEMG Carangola, Profa. Clarete Aparecida Diniz Gomes): simulado interativo para revisão de **Engenharia de Software** com questões do ENADE e do POSCOMP.

## O que o site faz
- Filtro por subárea e nível de dificuldade; quantidade de questões à escolha, em ordem aleatória.
- **Modo Simulado** (gabarito no final) e **Modo Estudo** (explicação logo após cada resposta).
- Mapa da prova, marcação para revisão e cronômetro.
- Diagnóstico por subárea, gabarito comentado com fonte (prova, instituição, ano, nº da questão) e histórico das últimas tentativas.

## Tecnologias
HTML, CSS e JavaScript puros, sem dependências. As questões ficam em `data/questoes_grupo2.json`.

## Como rodar
Abra o site publicado ou rode um servidor local (ex.: extensão *Live Server* do VS Code). Abrir o `index.html` direto pelo arquivo não funciona, pois o navegador bloqueia a leitura do JSON.

## Como adicionar questões
Inclua um objeto em `data/questoes_grupo2.json` seguindo o formato das existentes (`id`, `subarea`, `nivel_dificuldade`, `fonte`, `enunciado`, `imagem_url`, `alternativas`, `gabarito`, `justificativa`). Novas subáreas aparecem sozinhas no filtro. Imagens vão em `assets/img/`.

## Avaliação do público
Preencha `SURVEY_URL` no topo de `js/app.js` com o link do formulário para exibir o card de avaliação.

## Integrantes e participação
_(preencher com os nomes e as etapas de cada integrante)_