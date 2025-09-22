# 📋 Formulário Multi-Etapas Angular

Um formulário moderno e responsivo construído com Angular 20, Angular Material e NgRx para gerenciamento de estado. O projeto implementa um fluxo de cadastro em múltiplas etapas com validações robustas, persistência de dados e geração de PDF.

## ✨ Funcionalidades

- **📝 Formulário Multi-Etapas**: 4 etapas de cadastro (Dados Pessoais, Informações Residenciais, Informações Profissionais, Resumo)
- **🔄 Gerenciamento de Estado**: NgRx para controle centralizado do estado da aplicação
- **💾 Persistência Local**: Dados salvos automaticamente no localStorage
- **✅ Validações Avançadas**: Validações customizadas para CPF, telefone, data de nascimento e mais
- **🏠 Busca Automática de Endereço**: Integração com API ViaCEP para preenchimento automático
- **💼 Sugestões de Profissão**: Autocomplete com sugestões de profissões
- **📄 Geração de PDF**: Duas opções - PDF Visual (screenshot) e PDF Estruturado
- **🎨 Design Moderno**: Interface responsiva com Angular Material
- **🔒 Navegação Controlada**: Sistema linear que impede navegação para etapas não validadas
- **🧪 Cobertura de Testes**: 89 testes unitários com 63%+ de cobertura

## 🚀 Tecnologias Utilizadas

- **Angular 20** - Framework principal
- **Angular Material** - Componentes de UI
- **NgRx** - Gerenciamento de estado
- **RxJS** - Programação reativa
- **TypeScript** - Linguagem de programação
- **SCSS** - Pré-processador CSS
- **ngx-mask** - Máscaras para inputs
- **html2canvas** - Captura de tela para PDF
- **jsPDF** - Geração de PDF
- **Jasmine/Karma** - Testes unitários

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (versão 18.19.0 ou superior)
- [npm](https://www.npmjs.com/) (geralmente vem com Node.js)
- [Angular CLI](https://angular.io/cli) (versão 20.3.2 ou superior)

```bash
# Verificar versões instaladas
node --version
npm --version
ng version
```

## ⚡ Instalação e Execução

### 1. Clone o repositório
```bash
git clone <url-do-repositorio>
cd multi-step-form
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Execute a aplicação
```bash
npm start
# ou
ng serve
```

### 4. Acesse no navegador
Abra [http://localhost:4200](http://localhost:4200) no seu navegador.

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento
npm start                    # Inicia servidor de desenvolvimento
npm run watch               # Build com watch mode

# Build
npm run build               # Build para produção
ng build --configuration production

# Testes
npm test                    # Executa testes unitários
npm run test -- --watch=false --browsers=ChromeHeadless --code-coverage

# Linting
ng lint                     # Análise de código (se configurado)
```

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── dados-pessoais/           # Componente da 1ª etapa
│   ├── informacoes-residenciais/ # Componente da 2ª etapa
│   ├── informacoes-profissionais/# Componente da 3ª etapa
│   ├── resumo/                   # Componente da 4ª etapa
│   ├── multi-step-form/          # Componente principal do stepper
│   ├── models/                   # Interfaces e modelos TypeScript
│   ├── services/                 # Serviços (CEP, PDF, Profissões, etc.)
│   ├── store/                    # NgRx (actions, reducers, selectors)
│   ├── app.config.ts            # Configuração da aplicação
│   └── app.ts                   # Componente raiz
├── styles.scss                  # Estilos globais
└── main.ts                     # Ponto de entrada da aplicação
```

## 🔧 Funcionalidades Detalhadas

### 📝 Etapas do Formulário

1. **Dados Pessoais**
   - Nome completo (mínimo nome e sobrenome)
   - Data de nascimento (validação de idade 16-120 anos)
   - CPF (validação com algoritmo oficial)
   - Telefone (formato brasileiro com DDD)

2. **Informações Residenciais**
   - CEP (busca automática via ViaCEP)
   - Endereço, Bairro, Cidade, Estado (preenchimento automático)
   - Validação de UF brasileira

3. **Informações Profissionais**
   - Profissão (autocomplete com sugestões)
   - Empresa
   - Salário (com sugestões baseadas na profissão)

4. **Resumo**
   - Visualização de todos os dados
   - Opções de exportação PDF
   - Botões para editar etapas específicas

### 🎯 Validações Implementadas

- **CPF**: Validação com dígitos verificadores
- **Data de Nascimento**: Formato, data futura, idade mínima/máxima
- **Telefone**: Formato brasileiro com DDD válido
- **CEP**: Formato brasileiro (8 dígitos)
- **UF**: Estados brasileiros válidos
- **Campos obrigatórios**: Todos os campos são obrigatórios
- **Navegação linear**: Não permite pular etapas não validadas

### 📄 Geração de PDF

- **PDF Visual**: Captura screenshot da tela de resumo
- **PDF Estruturado**: Gera PDF com dados organizados profissionalmente
- Formatação em português brasileiro (moeda, data)

## 🧪 Testes

O projeto possui cobertura abrangente de testes unitários:

```bash
# Executar todos os testes
npm test

# Executar testes com cobertura
npm run test -- --watch=false --browsers=ChromeHeadless --code-coverage

# Ver relatório de cobertura
open coverage/multi-step-form/index.html
```

**Cobertura atual**: 89 testes passando, 63%+ de cobertura de código.

## 🌐 APIs Externas

- **ViaCEP**: `https://viacep.com.br/ws/{cep}/json/`
  - Busca automática de endereço por CEP
  - Não requer autenticação
  - Rate limit: ~300 requisições por minuto

## 📱 Responsividade

O projeto é totalmente responsivo e funciona em:
- 💻 Desktop (1200px+)
- 📱 Tablet (768px - 1199px)
- 📱 Mobile (320px - 767px)

## 🔄 Estado da Aplicação

O estado é gerenciado com NgRx e inclui:
- Dados de cada etapa do formulário
- Etapa atual do stepper
- Estados de loading
- Persistência automática no localStorage

## 🎨 Customização

### Cores e Tema
Edite `src/styles.scss` para personalizar:
- Cores primárias e secundárias
- Espaçamentos
- Tipografia

### Validações
Adicione novas validações em:
- `src/app/dados-pessoais/dados-pessoais.ts`
- `src/app/informacoes-residenciais/informacoes-residenciais.ts`
- `src/app/informacoes-profissionais/informacoes-profissionais.ts`

### Novas Etapas
Para adicionar uma nova etapa:
1. Crie o componente
2. Adicione ao `multi-step-form.html`
3. Atualize o store NgRx
4. Implemente as validações

## 🚀 Deploy

### Build para Produção
```bash
ng build --configuration production
```

### Variáveis de Ambiente
O projeto não utiliza variáveis de ambiente específicas, mas você pode configurar em `src/environments/` se necessário.

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Verifique se todas as dependências estão instaladas
2. Certifique-se de que o Node.js está na versão correta
3. Limpe o cache do npm: `npm cache clean --force`
4. Delete `node_modules` e reinstale: `rm -rf node_modules && npm install`

## 🏆 Características Técnicas

- ✅ Componentes standalone (Angular 20)
- ✅ Gerenciamento de estado reativo
- ✅ Lazy loading onde apropriado
- ✅ Otimização de performance
- ✅ Acessibilidade (ARIA labels)
- ✅ Internacionalização (pt-BR)
- ✅ Testes unitários abrangentes
- ✅ Código limpo e documentado

---

Desenvolvido com ❤️ usando Angular e as melhores práticas de desenvolvimento frontend.
