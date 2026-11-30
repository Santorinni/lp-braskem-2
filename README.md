# Braskem · Tipos de Flare — Especial patrocinado (Diário do Grande ABC)

Landing page estática (HTML5 + CSS3 + JavaScript puro + SVG), sem dependências externas e sem etapa de build.

## Estrutura

```
index.html                 Página completa (10 seções, HTML semântico, SEO, Open Graph, JSON-LD)
favicon-32.png             Favicon (símbolo Braskem, extraído do logotipo original)
apple-touch-icon.png       Ícone iOS
icon-192.png               Ícone Android/PWA
assets/css/main.css        Estilos — tokens em :root (cores, tipografia, espaçamentos)
assets/js/main.js          Melhorias progressivas (menu, busca, progresso, revelação, parallax, capítulo ativo)
assets/fonts/              Fontes auto-hospedadas (WOFF2, subset latin; "Outline" = versão sem sobreposição de contornos para textos vazados)
assets/img/                Fotografias (WebP) e logotipos originais (PNG)
```

## Implantação

1. Copie a pasta inteira para o servidor/CDN do DGABC, mantendo a estrutura (os caminhos são relativos).
2. Antes do go-live, em `index.html`:
   - descomente e preencha `<link rel="canonical">` com a URL final;
   - troque `og:image` e `twitter:image` por URL **absoluta** (ex.: `https://www.dgabc.com.br/especiais/braskem-flare/assets/img/og-flare-braskem.jpg`) e adicione `og:url`;
   - se o especial for embutido no CMS, mantenha o `<header class="dg">` ou substitua pelo componente oficial de cabeçalho do portal.
3. Cabeçalhos HTTP recomendados: `Cache-Control: public, max-age=31536000, immutable` para `assets/` e cache curto para `index.html`; compressão Brotli/Gzip para HTML/CSS/JS.
4. Para testar localmente: `python3 -m http.server` na pasta e abra `http://localhost:8000`.

## Animações

- Entrada da primeira dobra (`.enter`, CSS puro): logo, título, texto, botões e foto em sequência; onda e linhas desenhadas.
- Revelação na rolagem (`.reveal` + `--left`, `--right`, `--zoom`, `--mask`, `--num`) e sequência de itens (`.stagger`), acionadas por IntersectionObserver em `main.js`.
- Microinterações em botões, ícones, fotos e no infográfico. Tudo é desativado com `prefers-reduced-motion`.

## Funcionamento sem JavaScript

Cenários do infográfico, hotspots do módulo "Explore" e FAQ funcionam apenas com HTML + CSS (`:has()`, `<details name>`). O JavaScript adiciona: data do dia no cabeçalho, menu lateral (`<dialog>`), busca no acervo DGABC, barra de progresso, revelação na rolagem, parallax, destaque do capítulo ativo e fallback do accordion exclusivo. `prefers-reduced-motion` desativa animações e parallax.

## Testes executados

- Chromium (Playwright) em 1440×900 e 390×844: sem erros de console, sem rolagem horizontal.
- Interações: 3 cenários, 3 hotspots, FAQ (abre/fecha, exclusivo), navegação por setas nos grupos de rádio, menu (abre/Esc/devolve o foco), busca, capítulo ativo, progresso.
- axe-core (WCAG 2.1 A/AA + best practices): 0 violações. html-validate: 0 erros.
- Sem JavaScript e com movimento reduzido: conteúdo visível e interações principais funcionais.
- Peso total: ~500 KB (fontes 116 KB, imagens 436 KB); a primeira dobra carrega ~190 KB.

## Pendências de material (substituir antes da publicação)

As fotografias foram extraídas do briefing e do carrossel da Braskem e estão em resolução limitada. Recomenda-se receber originais em alta resolução (mínimo 2× o tamanho exibido) e substituir mantendo os nomes de arquivo:

| Arquivo | Origem | Resolução atual | Recomendado |
|---|---|---|---|
| stack-flare-ceu.webp (hero) | Carrossel, capa | 340×1000 | ≥ 1100×1600 |
| stack-flare-torre.webp | Foto enviada pelo cliente (seção Stack Flare) | 753×2000 | adequada |
| stack-flare-destaque.webp | Recorte da mesma foto (módulo Explore) | 777×810 | adequada |
| ground-flare.webp | Carrossel, Ground Flare | 660×690 | ≥ 1600×1000 |
| flare-enclausurado.webp | Briefing, última página | 515×437 | ≥ 1400×1200 |
| flare-enclausurado-detalhe.webp | Carrossel, Enclausurado | 640×890 | ≥ 900×1200 |
| vista-aerea-stack.webp | Briefing | 800×605 | ≥ 1600×1200 |
| vista-aerea-unidade.webp | Briefing | 733×511 | ≥ 1400×1000 |
| equipe-operacao.webp | Carrossel, "100% controlado" | 518×366 | ≥ 1200×850 |

Outros pontos a validar com a Braskem e o DGABC:

- **Módulo "Explore"**: usa uma ilustração conceitual, identificada como tal. A imagem aérea da primeira página do briefing é uma captura com rótulos já aplicados e baixa nitidez. Com uma foto aérea oficial em alta resolução e a confirmação das posições, os hotspots podem ser reposicionados (variáveis `--x`/`--y` em cada `.hotspot`).
- **Tipografia**: "Wix Madefor" (licença OFL) foi usada como alternativa próxima à tipografia dos materiais da Braskem. Se houver fonte corporativa licenciada para web, basta trocar os `@font-face` e `--ff-display`/`--ff-text`.
- **Header DGABC**: reproduz logotipo, cores, navegação e links reais do portal. O widget de clima foi omitido porque depende de dados ao vivo do portal.
- **Termos "área quente" e "área fria"**: aparecem como no briefing, sem definição adicional. Se a Braskem quiser explicá-los ao público, é preciso um texto oficial.
