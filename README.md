# Costa Livre 2 · Site oficial

Fonte do site estático em https://costalivre2.netlify.app/. Edite os arquivos na raiz e execute `python3 build_site.py` para gerar `dist/`; `python3 check_site.py` confere o pacote pronto. O Netlify usa o mesmo comando e publica só `dist/`. No projeto Netlify atual, um ZIP com o conteúdo de `dist/` na raiz também funciona para deploy manual.

Os links de download apontam para o GitHub. O repositório não contém o código do jogo nem do launcher.

### Distribuição e imagens

Os cartões Windows e Linux abrem o release mais recente do launcher. Android e Xbox abrem o release mais recente de Downloads. Há um link separado para prévias anteriores das três plataformas sem pacote na release atual. Não vincule código privado, AppImage ou artefatos temporários de CI.

As imagens WebP são versões web dos PNG originais e já estão no repositório. O build não depende de conversor nem faz downloads. A capa PNG permanece somente para a prévia de compartilhamento. Depois de alterar a fonte, gere e confira `dist/` novamente.
