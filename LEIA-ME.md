# W&N Vendas
## 1. GitHub (publicar)
1. Crie a conta em github.com e um repositório **público** chamado `vendas`.
2. "Add file" > "Upload files": arraste o conteúdo desta pasta (inclusive a pasta `img`).
3. Settings > Pages > Branch `main` > Save. Em alguns minutos aparece o link.
## 2. Firebase (sincronizar)
1. console.firebase.google.com > Criar projeto (plano gratuito Spark).
2. Authentication > Método de login > ativar E-mail/senha. Em Usuários, crie o seu e o da sua esposa.
3. Firestore Database > Criar banco (modo produção). Em Regras, cole o `firestore.rules` com os 2 e-mails reais (em minúsculas) e publique.
4. Configurações do projeto > Seus apps > ícone Web. Copie o bloco `firebaseConfig`.
5. No GitHub, edite `firebase-config.js` e troque `null` pelo bloco `{ apiKey: ..., }`.
Essas chaves do app podem ficar no GitHub; quem protege os dados são as regras. Nunca coloque senhas nos arquivos.
## 3. Instalar
Android (Chrome): menu > Instalar app. iPhone (Safari): Compartilhar > Adicionar à Tela de Início.
## Teste
Registre uma compra em um celular e veja se aparece no outro.
