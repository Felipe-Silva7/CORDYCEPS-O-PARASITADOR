# CORDYCEPS-O-PARASITADOR

Um jogo de ação e sobrevivência 2D onde você controla um fungo parasita (Cordyceps). Seu objetivo é infectar insetos, usá-los como hospedeiros para sobreviver, coletar DNA e evoluir até dominar o formigueiro.

## 🎮 Como Jogar

Você começa como um **Esporo** frágil. Sua vida e tempo são limitados.

1.  **Infecte**: Aproxime-se de insetos (Formigas ou Aranhas) e use a tecla de interação para infectá-los.
2.  **Sobreviva**: Como hospedeiro, você ganha as habilidades dele (velocidade, ataque), mas seu **Controle Fúngico** decai com o tempo.
3.  **Troque**: Antes que o controle acabe (ou o hospedeiro morra), infecte outro inseto. Se o controle zerar, você perde a fase!
4.  **Evolua**: Colete DNA infectando inimigos e use o menu de evolução para melhorar seus atributos.
5.  **Avance**: Complete os objetivos de cada fase (ex: infectar X inimigos) para liberar a saída.

### Controles

| Ação | PC (Teclado) | Mobile (Toque) |
| :--- | :--- | :--- |
| **Mover** | W, A, S, D | D-pad virtual (Esquerda) |
| **Infectar / Interagir** | Tecla **E** | Botão **E** (Direita) |
| **Menu de Evolução** | Tecla **M** | Botão **MENU/EVOLVE** |

## 🚀 Fases

-   **Fase 1 (O Início)**: Aprenda a se mover e infectar. Fuja dos caçadores e encontre a saída.
-   **Fase 2 (O Formigueiro)**: Um labirinto mais complexo. Objetivo: Infectar múltiplos hospedeiros para liberar a passagem.
-   **Fase 3 (A Arena Final)**: Sobreviva ao ataque massivo e infecte o alvo final (Aranha) para vencer.

## 🛠️ Tecnologias Utilizadas

Este projeto foi construído com uma combinação moderna de tecnologias web:

-   **[React](https://react.dev/)**: Para a interface de usuário (HUD, Menus, Controles Mobile).
-   **[Phaser 3](https://phaser.io/)**: Engine de jogo 2D poderosa para renderização, física e lógica de jogo.
-   **[TypeScript](https://www.typescriptlang.org/)**: Para tipagem estática e segurança no código.
-   **[Vite](https://vitejs.dev/)**: Build tool rápida para desenvolvimento e produção.
-   **[Zustand](https://github.com/pmndrs/zustand)**: Gerenciamento de estado global (vidas, DNA, progresso) com persistência.

## 📦 Como Rodar Localmente

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.

1.  Clone o repositório:
    ```bash
    git clone https://github.com/seu-usuario/cordyceps-o-parasitador.git
    cd cordyceps-o-parasitador
    ```

2.  Instale as dependências:
    ```bash
    npm install
    ```

3.  Rode o servidor de desenvolvimento:
    ```bash
    npm run dev
    ```

4.  Abra no navegador (geralmente em `http://localhost:5173`).

## 📂 Estrutura do Projeto

-   `src/game/`: Lógica principal do Phaser.
    -   `scenes/`: Cenas do jogo (MainMenu, Level1, Level2, etc).
    -   `entities/`: Classes de objetos (Player, Enemy, Hunter).
-   `src/ui/`: Componentes React sobrepostos ao Canvas (HUD, MobileControls).
-   `src/store/`: Gerenciamento de estado global (GameStore).

## 📝 Créditos

Desenvolvido como um projeto de estudo e diversão.
**Conceito**: Inspirado no fungo real *Ophiocordyceps unilateralis*.
