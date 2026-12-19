# Costa Livre 2 · Site oficial

Fonte do site estático em https://costalivre2.netlify.app/. Edite os arquivos na raiz e execute `python3 build_site.py` para gerar `dist/`; `python3 check_site.py` confere o pacote pronto. O Netlify usa o mesmo comando e publica só `dist/`. No projeto Netlify atual, um ZIP com o conteúdo de `dist/` na raiz também funciona para deploy manual.

Os links de download apontam para o GitHub. O repositório não contém o código do jogo nem do launcher.

### Distribuição e imagens

Os quatro cartões em **Baixar** apontam para releases públicas verificadas. Atualize os links por plataforma quando houver um novo pacote oficial; não use AppImage, artefatos temporários de CI ou o pacote de outra plataforma. O kit de Xbox aponta para a release que inclui o APPX e os arquivos de instalação da mesma versão.

As imagens WebP são versões web dos PNG originais e já estão no repositório. O build não depende de conversor nem faz downloads. A capa PNG permanece somente para a prévia de compartilhamento. Depois de alterar a fonte, gere e confira `dist/` novamente.
