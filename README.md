# Mini FlowPages

O Mini FlowPages é um aplicativo de desktop que permite clonar qualquer página da web, injetar um link de afiliado e salvar tudo localmente como um único arquivo HTML. É uma ferramenta poderosa para criar presells e páginas de advertorial de forma rápida e simples.

## Funcionalidades

- **Clonagem de Páginas:** Baixa o HTML, CSS, JavaScript e imagens de qualquer página da web.
- **Injeção de Link:** Adiciona um popup com um botão que redireciona para o seu link de afiliado.
- **Interface Simples:** Uma janela com dois campos de entrada e alguns botões, fácil de usar.
- **Atualização Automática:** O aplicativo verifica por novas versões no GitHub e se atualiza automaticamente.

## Como Usar

1.  **Abra o Aplicativo:** Execute o Mini FlowPages.
2.  **Página para Clonar:** No primeiro campo, insira a URL da página que você deseja clonar.
3.  **Link de Afiliado:** No segundo campo, insira o seu link de afiliado (para onde o usuário será redirecionado).
4.  **Clique em "Clonar Página":** O processo de clonagem começará. Aguarde a mensagem "Página clonada com sucesso!".
5.  **Abra a Pasta:** Clique em "Abrir Output" para ver a pasta onde a página clonada foi salva.
6.  **Copie o HTML:** Clique em "Copiar HTML" para copiar todo o código da página clonada.
7.  **Abra no Navegador:** Clique em "Abrir no navegador" para visualizar a página clonada diretamente no seu navegador padrão.

## Instalação

A forma mais fácil de instalar o Mini FlowPages é baixando a última versão diretamente da página de Releases no GitHub.

1.  **Acesse a página de Releases:** [https://github.com/jairoalm/clone-VSL-Pressel/releases](https://github.com/jairoalm/clone-VSL-Pressel/releases)
2.  **Baixe o Instalador:** Encontre a versão mais recente (a que está no topo) e baixe o arquivo de instalação (ex: `Mini-FlowPages-Setup-x.x.x.exe`).
3.  **Execute o Instalador:** Dê um duplo clique no arquivo baixado e siga as instruções para instalar o aplicativo.

O aplicativo irá se atualizar automaticamente sempre que uma nova versão for lançada.

---

## Para Desenvolvedores

Se você deseja contribuir com o projeto ou apenas rodá-lo localmente, siga os passos abaixo.

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 20 ou superior)
- [Git](https://git-scm.com/)

### Passos

1.  **Clone o Repositório:**
    ```bash
    git clone https://github.com/jairoalm/clone-VSL-Pressel.git
    ```

2.  **Entre na Pasta do Projeto:**
    ```bash
    cd clone-VSL-Pressel
    ```

3.  **Instale as Dependências:**
    ```bash
    npm install
    ```

4.  **Rode o Aplicativo em Modo de Desenvolvimento:**
    ```bash
    npm start
    ```

### Como Lançar uma Nova Versão

O projeto está configurado para incrementar a versão e gerar os arquivos de distribuição com um único comando.

1.  **Certifique-se de que todas as suas alterações foram "commitadas".**

2.  **Execute o comando de release:**
    ```bash
    npm run release
    ```
    Este comando irá automaticamente:
    - Incrementar a versão no `package.json`.
    - Criar um commit e uma tag no Git.
    - Gerar os arquivos de instalação na pasta `dist/`.

3.  **Publique a nova versão no GitHub:**
    - Vá para a página de "Releases" do seu repositório.
    - Crie uma nova release usando a tag que foi gerada (ex: `v1.0.4`).
    - Anexe os arquivos da pasta `dist/` à release.
    - Publique a release.
