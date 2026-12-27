# GhostAI Campaign Studio

Corrija isso GHOSTAI — CORREÇÕES E NOVAS FUNCIONALIDADES



Quero realizar três alterações no GhostAi existente, sem reconstruir o projeto e sem modificar as demais funcionalidades.



1. Remover a configuração SMTP atual



Não quero essa tela de autenticação SMTP, nem meu Gmail pessoal predefinido como remetente.



- Remova os campos de servidor SMTP, porta, usuário SMTP e senha de app da interface atual.

- Remova o endereço de e-mail pessoal predefinido.

- Não vincule automaticamente nenhuma conta Google.

- Não implemente OAuth.



Quero selecionar o e-mail remetente na hora de configurar cada campanha.



Novo fluxo de campanha



1. Clicar em Nova campanha.

2. Selecionar ou importar os leads.

3. Escolher a quantidade de destinatários.

4. Selecionar o idioma.

5. Escolher o modelo de proposta.

6. Informar o e-mail que será utilizado como remetente daquela campanha.

7. Visualizar a proposta.

8. Confirmar o envio.



O campo do remetente deve estar dentro da criação da campanha, permitindo escolher um endereço diferente a cada campanha.



Importante: não simule envios. Caso seja necessária uma autorização para enviar pelo endereço escolhido, apresente uma alternativa segura de autenticação antes do envio, sem exigir que o usuário configure previamente um Gmail fixo nas configurações gerais. Não considere um e-mail autenticado apenas porque foi digitado.



2. Adicionar modo claro e modo escuro



Quero que o GhostAi tenha dois temas completos:



- Modo claro.

- Modo escuro.



Adicione um seletor de tema acessível no cabeçalho ou menu de configurações.



O tema deve ser aplicado em toda a plataforma:



- Dashboard.

- Menu lateral.

- Campanhas.

- Leads.

- Modelos de propostas.

- Vendas.

- Premiações.

- Configurações.

- Login e cadastro.

- Botões, gráficos, tabelas, campos e janelas.



Mantenha a identidade visual premium do GhostAi, com preto, branco, prata e cinza. O modo escuro deve ter contraste e legibilidade, sem ficar totalmente preto.



Salve a preferência de tema do usuário para que ela permaneça após fechar ou recarregar a plataforma.



3. Adicionar a logo oficial no login e cadastro



Quero que a logo oficial do GhostAi, com o mascote fantasma, apareça nas telas de:



- Login.

- Criar conta.

- Recuperar senha.



Utilize o mesmo arquivo de logo já utilizado no projeto, preservando o desenho original, as proporções e a identidade visual.



A logo deve ter destaque, boa resolução e funcionar nos dois temas. Não substitua por um ícone genérico.



Regras finais



- Preserve o dashboard atual.

- Preserve as premiações e os níveis.

- Preserve os dados, usuários e campanhas existentes.

- Preserve a responsividade para celular e computador.

- Não adicione dados fictícios.

- Teste as alterações nos dois temas.

- Não solicite senhas ou credenciais pelo chat do Lovable.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6b85f430-dadc-49b9-b702-7ca03dc4dee1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
