# Caelestis  E-Commerce Literário

O **Caelestis** é uma plataforma de livraria virtual desenvolvida para proporcionar uma experiência de compra e descoberta de livros. O sistema reúne funcionalidades de catálogo literário, gerenciamento de livros, autores e editoras, compras e interação entre leitores por meio de um Clube do Livro.

---

### Área do leitor
- Visualização do catálogo de livros
- Pesquisa de livros por título ou autor
- Navegação por categorias literárias
- Visualização de informações detalhadas dos livros
- Consulta aos autores e suas respectivas obras
- Consulta às editoras e seus catálogos
- Carrinho de compras
- Acesso ao perfil do usuário
- Área do Clube do Livro
- Interação com publicações por meio de curtidas

### Área administrativa
- Dashboard com indicadores gerais
- Gerenciamento de livros
- Cadastro, edição e exclusão de autores
- Cadastro e gerenciamento de editoras
- Gerenciamento de usuários
- Visualização de pedidos
- Acompanhamento de indicadores e informações de vendas
  
### Área da editora
- Dashboard próprio
- Visualização dos livros vinculados à editora
- Cadastro e edição de livros
- Gerenciamento de estoque
- Atualização das informações da editora
- Acompanhamento de informações relacionadas aos seus livros

---

O sistema possui três perfis principais:

| Perfil         | Descrição                                                                                           |
|----------------|-----------------------------------------------------------------------------------------------------|
| Administrador  | Possui acesso às ferramentas administrativas e ao gerenciamento geral da plataforma.                |
| Leitor         | Pode navegar pelo catálogo, consultar livros e utilizar as funcionalidades destinadas aos clientes. |
| Editora        | Possui acesso à área própria para administrar seus livros e informações.                            |


### Frontend
- **React 19** — construção da interface.
- **Vite** — ferramenta de desenvolvimento e compilação.
- **JavaScript** — lógica da aplicação.
- **React Router DOM** — gerenciamento de rotas.
- **Lucide React** — biblioteca de ícones.
- **CSS** — estilização e responsividade.

### Backend
- **Java 21**
- **Spring Boot 4.2** para o desenvolvimento da API
- **Spring Security**
- **JWT** 
- **Spring Data JPA**
- **Maven** para o gerenciamento de dependências e compilação
- **Lombok** para reduzir código, facilitando a criação de getters, setters e construtores
- **PostgreSQL**
  
Ferramentas de desenvolvimento:
- Visual Studio Code
- IntelliJ IDEA
- pgAdmin 4
- Git e GitHub

---

### REQUISITOS

- PostgreSQL instalado
- Banco de dados criado com o nome `Caelestis`
- Porta configurada conforme o ambiente local do projeto

---

## Como executar o projeto

### 1. Pré-requisitos

Antes de iniciar, certifique-se de possuir:

- Node.js e npm
- Java JDK 21
- PostgreSQL
- Git
- Maven

### 2. Clonar o repositório

```bash
git clone https://github.com/juliarayra/Caelestis.git
```

Entre na pasta do projeto:

```bash
cd Caelestis
```

### 3. Configurar o banco de dados

1. Abra o pgAdmin 4
2. Crie um banco de dados chamado `Caelestis`
3. Abra o Query Tool
4. Execute o conteúdo do arquivo `backend/database/caelestis_estrutura.sql`

Após a criação das tabelas, configure a conexão do backend com o PostgreSQL

### 4. Executar o backend

Entre na pasta:

```bash
cd backend
```

Configure o arquivo `src/main/resources/application.properties` com os dados da conexão local com o banco de dados

Depois, execute:

```bash
.\mvnw.cmd spring-boot:run
```

O backend será iniciado na porta configurada na aplicação

### 5. Executar o frontend

Abra outro terminal na raiz do projeto e execute:

```bash
npm install
```

Depois:

```bash
npm run dev
```

O Vite exibirá o endereço local para acessar a aplicação pelo navegador
