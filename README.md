# Libmag

**Sua biblioteca, no seu ritmo.** Libmag é uma biblioteca pessoal para guardar livros, organizar próximas leituras e registrar o caminho entre a primeira e a última página. O visual usa uma paleta de papel, verde-musgo e terracota, capas tipográficas desenhadas em CSS e detalhes editoriais discretos.

> Projeto estático: HTML, CSS e JavaScript, sem cadastro, servidor ou dependências de compilação.

## Prévia

As imagens abaixo mostram a direção visual e os principais fluxos do Libmag. São prévias locais do layout, criadas com o script incluído no repositório; a aplicação usa os mesmos textos, cores e hierarquia visual.

### Estante no computador

![Prévia da estante Libmag em tela ampla](assets/previews/desktop-shelf.png)

### Cadastro no celular

![Prévia do formulário de cadastro em um celular](assets/previews/add-book-mobile.png)

### Leitura em andamento

![Prévia do painel de leitura atual e da estante](assets/previews/reading-now.png)

### Passeio pela interface

![Animação com as telas de estante, busca, leitura e cadastro](assets/previews/libmag-tour.gif)

## O que dá para fazer

### Organizar a coleção

- Cadastrar, editar e remover livros com título, autoria, gênero, ISBN, ano, páginas, capa, formato, coleção e anotações pessoais.
- Guardar capas por URL ou consultar o catálogo público Open Library pelo ISBN para preencher os dados básicos.
- Marcar livros como **Quero ler**, **Lendo agora** ou **Concluído**.
- Criar coleções próprias, favoritar títulos e registrar avaliações de uma a cinco estrelas.
- Abrir a ficha de cada livro para consultar os metadados e as notas guardadas.

### Encontrar e acompanhar leituras

- Pesquisar título, autor, ISBN, gênero e anotações.
- Filtrar por gênero, avaliação mínima e formato; ordenar por data, título, autoria, avaliação ou ano.
- Alternar entre visualização de capas e lista compacta.
- Registrar páginas lidas em sessões. O Libmag soma as páginas e atualiza o progresso do livro.
- Acompanhar leituras do ano, páginas registradas e uma meta anual editável.

### Usar em vários momentos

- Alternar entre tema claro e escuro.
- Exportar a estante para um arquivo JSON e importá-lo depois em outro navegador.
- Instalar como aplicativo web em navegadores compatíveis e reabrir a interface após a primeira visita, com suporte offline básico.
- Usar em computador, tablet ou celular. No teclado, pressione **/** para ir à busca, **N** para cadastrar um título ou **Esc** para fechar uma janela.

## Começar

Abra `index.html` em um navegador moderno. O projeto também pode ser servido por qualquer hospedagem estática. Não há processo de build nem pacotes para instalar.

O primeiro acesso mostra alguns livros de exemplo para apresentar a estante. Você pode editá-los ou removê-los e começar com sua própria coleção.

## Dados e privacidade

Os livros, coleções, meta e preferência de tema são guardados no armazenamento local do navegador. Não há conta, analytics ou servidor da Libmag. Esses dados não são sincronizados automaticamente entre dispositivos; exporte um backup JSON para transferi-los.

A busca opcional por ISBN consulta a API pública da Open Library quando você aciona **Buscar**. Os demais recursos funcionam sem essa consulta. Para guardar seus dados, faça backups periódicos em **↥**.

## Estrutura

```text
.
├── index.html                  # Estrutura e formulários
├── styles.css                  # Layout responsivo, capas e temas
├── app.js                      # Biblioteca, filtros, sessões e backup
├── manifest.webmanifest        # Metadados para instalação como PWA
├── sw.js                       # Cache local para uso offline básico
├── assets/
│   ├── libmag-mark.svg         # Ícone do aplicativo
│   └── previews/               # Imagens usadas nesta documentação
└── scripts/
    └── create-previews.py      # Regenera as prévias e o GIF do README
```

## Publicar como site estático

O repositório pode ser publicado no GitHub Pages ou em outra hospedagem estática. Como `index.html` está na raiz, basta apontar a publicação para essa pasta. Para instalar o PWA e usar o cache offline, sirva o projeto por HTTPS; a abertura direta do arquivo HTML continua disponível, mas navegadores só ativam service workers em contextos seguros.

## Atualizar as prévias

As imagens da documentação são geradas sem banco de imagens externo:

```bash
python3 scripts/create-previews.py
```

## Tecnologias

HTML semântico, CSS responsivo e JavaScript nativo. As fontes Newsreader e DM Sans são carregadas do Google Fonts; se estiver offline, o navegador usa fontes locais de reserva.
