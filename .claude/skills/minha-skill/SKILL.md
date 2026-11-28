---
name: ui-cleanup
description: Refatora interfaces existentes para remover estética genérica de IA, organizar hierarquia visual e padronizar espaçamentos.
---

# Diretrizes de Refatoração Visual

Ao revisar ou editar componentes de interface neste projeto, siga estas regras estritas:

1. **Remoção de Clichês de IA:**
   - Remova gradientes decorativos em textos, botões e fundos (use cores sólidas ou contrastes sutis).
   - Remova emojis de títulos, botões e itens de lista.
   - Substitua textos genéricos ("Desbloqueie o poder...", "Revolucione...") por linguagem direta, objetiva e humana.
   - Evite o excesso de cards aninhados (card dentro de card). Use divisórias finas (1px) ou espaço em branco para separar seções.

2. **Organização e Grid:**
   - Padronize todos os espaçamentos usando múltiplos consistentes (ex: escala 4px/8px: 8, 16, 24, 32, 48, 64).
   - Alinhe elementos à esquerda por padrão (evite centralizar blocos longos de texto ou listas).
   - Limite a largura máxima de leitura de parágrafos (`max-w-prose` ou ~65 caracteres).

3. **Tipografia e Cor:**
   - Estabeleça hierarquia clara apenas com tamanho, peso e contraste de cor (máximo de 2 pesos de fonte por tela).
   - Reduza a paleta a: 1 cor de fundo base, 1 cor de superfície, 1 cor de texto principal, 1 cor de texto secundário e 1 única cor de destaque (accent) usada apenas em ações primárias.

4. **Processo:**
   - Antes de alterar o código, liste os 5 principais problemas de desorganização ou "cara de IA" encontrados no arquivo atual e aguarde aprovação.