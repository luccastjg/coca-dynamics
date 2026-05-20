# Coca Dynamics Dashboard 🥤✨
O **Coca Dynamics Dashboard** é uma solução corporativa moderna e intuitiva para gerenciar a dinâmica de "cocas" (punições amigáveis ou compromissos de equipe). Desenvolvido para substituir processos manuais, o sistema oferece uma interface premium com animações fluidas e uma integração robusta em tempo real com um banco de dados **Oracle SQL**.
---
## 🚀 Tecnologias Utilizadas
### Frontend
- **React.js + Vite**: Interface ultra-rápida e componentização moderna.
- **Vanilla CSS (Glassmorphism)**: Design personalizado, elegante e responsivo, baseado em variáveis CSS e efeito translúcido.
- **Framer Motion**: Animações de transição e micro-interações fluidas.
- **Lucide React**: Biblioteca consistente de ícones minimalistas.
- **Recharts**: Visualização gráfica de estatísticas e métricas de cocas.
### Backend & Banco de Dados
- **Node.js + Express**: API RESTful ágil e estruturada.
- **Oracle Database (`oracledb`)**: Conexão nativa via Thin Mode (sem necessidade de Client local pesado).
- **Auto-migration**: O servidor cria automaticamente colunas necessárias (como fotos em formato CLOB) e atualiza dinamicamente as Views SQL (`VW_COCA`) no Oracle ao gerenciar colaboradores.
---
## ✨ Funcionalidades Principais
- 📊 **Dashboard de Métricas**: Indicadores rápidos de cocas pendentes, pagas e valor total acumulado.
- 👥 **Gestão de Colaboradores (CRUD)**: Cadastro, edição e desativação de membros integrados diretamente na tabela `CADASTROS` do Oracle.
- 📸 **Upload de Fotos**: Armazenamento de fotos dos colaboradores diretamente no banco (CLOB Base64) ou carregamento via rede local corporativa.
- 🎯 **Sorteador de Coca**: Roleta interativa animada para sortear quem pagará a próxima coca, persistindo o vencedor diário localmente.
- 🔄 **Baixa em Tempo Real**: Registro de pagamentos e possibilidade de reverter baixas acidentais com histórico atualizado.
- ⚡ **Scripts de Inicialização Rápida**: Arquivos `.bat` configurados para subir o ambiente (Frontend, Backend ou ambos simultaneamente) com um único clique.
---
## 🛠️ Como Executar o Projeto
### Pré-requisitos
* Node.js instalado (versão 18 ou superior recomendada).
* Conectividade com a rede do banco de dados Oracle configurado no backend.
### Passos para Inicialização
1. **Instalar dependências** (na raiz do projeto):
   ```bash
   npm install
