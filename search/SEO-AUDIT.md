# Sangue Doce — Auditoria de SEO e plano de implementação

**Data:** 30/11/2026  
**Domínio:** https://sanguedoce.com.br  
**Stack:** Next.js, TypeScript e Cloudflare  
**Finalidade:** especificação técnica para implementação por desenvolvedor ou Codex.

## 1. Objetivo e escopo

Melhorar SEO técnico, metadados, dados estruturados, navegação interna e confiabilidade editorial sem causar regressões nas URLs existentes. Esta auditoria consolida os resultados dos comandos executados pelo responsável pelo projeto. Não houve inspeção do código-fonte nem acesso direto ao Search Console.

## 2. Diagnóstico confirmado

| Indicador | Resultado |
|---|---:|
| URLs no sitemap testadas | 35 |
| HTTP 200 sem redirecionamento | 35 |
| Canonical correspondente à URL (normalizando barra final) | 35 |
| Noindex detectado pelo script | 0 |
| Title presente | 35 |
| Meta description presente | 35 |
| JSON-LD presente e sintaticamente válido | 24 (68,6%) |
| Sem JSON-LD detectado | 11 |
| URLs antigas sinalizadas pelo Search Console | 22 |

Composição: 16 artigos, 7 receitas, 3 guias, 1 perfil de autor e 8 páginas principais/institucionais. A ausência de noindex foi verificada por expressão regular e não constitui garantia de indexação. A presença de JSON-LD não comprova conformidade com todas as propriedades do Google. Open Graph e Twitter Cards foram coletados no CSV anterior, mas seus resultados não foram fornecidos nesta conversa.

### 2.1. Redirecionamentos — preservar

| Origem | Código | Destino | Resultado final |
|---|---:|---|---:|
| https://www.sanguedoce.com.br/ | 301 | https://sanguedoce.com.br/ | 200 |
| http://sanguedoce.com.br/ | 301 | https://sanguedoce.com.br/ | 200 |
| /termos-de-servico | 308 | /terms-of-service | 200 |
| /privacidade | 308 | /privacy | 200 |

Os quatro casos são compatíveis com redirecionamentos permanentes legítimos. O aviso “Página com redirecionamento” não é necessariamente um erro. Não remover regras existentes para zerar o relatório. Exportar as 22 URLs do Search Console e testar as restantes, inclusive `/exclusao-de-dados`, rotas antigas `/materias/*` e receitas sinalizadas. Confirmar destino equivalente, sem loops, cadeias desnecessárias ou redirecionamento indevido para a home. Não presumir que todas as 22 estão corretas.

### 2.2. Sitemap, canonical e robots.txt — preservar

- Sitemap: `https://sanguedoce.com.br/sitemap.xml`; todas as URLs testadas retornam 200.
- Canonical individual presente nas 35 páginas; preservar geração dinâmica.
- Robots.txt permite rastreamento público e informa o sitemap.
- Preservar regras de `/admin`, `/api/`, `/dashboard`, `/login` e `/signup`, salvo requisito explícito.
- Cloudflare Managed Content permite busca e restringe treinamento de IA. Não alterar essa política sem autorização. Google-Extended não equivale ao Googlebot de busca.
- Robots.txt não substitui autenticação/autorização nem garante exclusão do índice.
- Manter sitemap apenas com URLs públicas, canônicas e indexáveis; `lastmod` deve refletir mudanças reais de conteúdo.

## 3. Metadados — inventário e melhorias

Todos os títulos e descrições existem. Comprimentos de 50–60 e 120–160 caracteres são referências editoriais, não limites obrigatórios. Priorizar clareza, intenção de busca, unicidade e fidelidade ao conteúdo; não truncar automaticamente.

| Rota | Title (car.) | Description (car.) | JSON-LD |
|---|---:|---:|---|
| / | 59 | 96 | Sim |
| /articles | 22 | 88 | Não |
| /recipes | 32 | 98 | Não |
| /guides/before-appointment | 41 | 137 | Não |
| /guides/at-the-market | 34 | 149 | Não |
| /guides/after-exercise | 43 | 145 | Não |
| /about | 24 | 119 | Não |
| /contact | 21 | 79 | Não |
| /privacy | 37 | 114 | Não |
| /terms-of-service | 31 | 113 | Não |
| /data-deletion | 31 | 78 | Não |
| /articles/diabetes-nao-tem-esquerda-ou-direita-direitos-sensores-e-acesso-a-insulina | 62 | 155 | Sim |
| /articles/corrida-contra-o-tempo-quando-o-diabetes-tipo-1-tambem-entra-em-cena | 63 | 187 | Sim |
| /articles/diabetes-diabetes-mellitus | 42 | 66 | Sim |
| /articles/a-rotina-de-quem-vive-com-diabetes-tipo-1 | 55 | 98 | Sim |
| /articles/monitoramento-continuo-da-glicose-no-sus | 54 | 88 | Sim |
| /articles/105-anos-da-descoberta-da-insulina-a-inovacao-que-transformou-o-tratamento-do-diabetes | 61 | 166 | Sim |
| /articles/afinal-cafe-faz-bem-ou-faz-mal-para-o-coracao | 61 | 61 | Sim |
| /articles/lada-quando-o-diabetes-tipo-1-aparece-na-vida-adulta | 61 | 75 | Sim |
| /articles/sus-comeca-a-oferta-nacional-de-insulina-glargina | 63 | 168 | Sim |
| /articles/exercicio-fisico-e-diabetes-recomendacoes-da-sbd | 63 | 148 | Sim |
| /articles/descobri-que-tenho-diabetes-como-devera-ficar-minha-alimentacao | 61 | 161 | Sim |
| /articles/o-pancreas-o-supercomputador-que-controla-a-glicose-do-nosso-corpo | 59 | 143 | Sim |
| /articles/insulinoterapia-basal-bolus-como-funciona-esse-metodo-de-tratamento-do-diabetes | 62 | 131 | Sim |
| /articles/como-a-atividade-fisica-ajuda-no-controle-da-diabetes | 59 | 140 | Sim |
| /articles/a-importancia-de-cuidar-dos-pes-para-quem-tem-diabetes | 60 | 114 | Sim |
| /articles/pequenos-cuidados-grandes-resultados-no-controle-da-diabetes | 57 | 174 | Sim |
| /authors/jander-nery | 39 | 270 | Não |
| /recipes/nuts-caramelizadas | 32 | 98 | Sim |
| /recipes/banana-quentinha-com-canela | 41 | 141 | Sim |
| /recipes/sagu-funcional-de-chia-com-alfarroba | 50 | 97 | Sim |
| /recipes/ceviche-chips-de-legumes | 40 | 141 | Sim |
| /recipes/sorvete-de-banana-com-cacau | 41 | 141 | Sim |
| /recipes/file-de-peito-de-frango-com-leite-de-coco | 36 | 43 | Sim |
| /recipes/caldo-de-lentilha | 62 | 145 | Sim |

### 3.1. Prioridades editoriais

- Alta: revisar descrições de filé de frango (43), café (61), Diabetes Mellitus (66) e LADA (75).
- Média: revisar perfil do autor (270), monitoramento no SUS (88), home (96), listagens de artigos (88) e receitas (98).
- Revisar descrições longas e títulos somente quando houver ganho editorial. Não alterar slugs por causa do comprimento do título.

### 3.2. Sugestões de textos (validar com conteúdo real)

| Página | Title proposto | Description proposta |
|---|---|---|
| Home | Sangue Doce \| Diabetes, Saúde e Qualidade de Vida | Conheça o Sangue Doce, um portal sobre diabetes, tecnologia, insulinas, monitoramento da glicose, alimentação e qualidade de vida. |
| Artigos | Artigos sobre Diabetes e Saúde \| Sangue Doce | Explore artigos sobre diabetes tipo 1, tipo 2, LADA, tratamentos, insulinas, sensores de glicose e cuidados para melhorar sua qualidade de vida. |
| Receitas | Receitas e Alimentação para Quem Vive com Diabetes \| Sangue Doce | Descubra receitas e opções de alimentação para quem vive com diabetes, com informações nutricionais quando disponíveis. |

### 3.3. Implementação

- Inspecionar `metadata`, `generateMetadata`, layouts e templates existentes antes de alterar.
- Definir `metadataBase` consistente; gerar title, description e canonical por página.
- Evitar duplicação do sufixo Sangue Doce em templates de título.
- Auditar `og:title`, `og:description`, `og:url`, `og:image`, `og:type`, `og:locale` e Twitter Cards; usar imagens reais e acessíveis.
- Verificar `lang="pt-BR"`, H1 principal claro, hierarquia de headings e textos alternativos pertinentes.
- Não substituir descrições específicas por uma descrição global.

## 4. Dados estruturados JSON-LD

### 4.1. Estado atual

| Categoria | Tipos detectados |
|---|---|
| Home (1) | ImageObject, Organization, WebSite |
| Artigos (16) | Article, BreadcrumbList, ImageObject, ListItem, Organization, Person, WebPage |
| Receitas (7) | HowToStep, Person, Recipe; NutritionInformation em 2 |
| Guias (3) | Nenhum |
| Perfil (1) | Nenhum |
| Listagens e institucionais (7) | Nenhum |

### 4.2. Melhorias propostas

| Rota | Ação | Prioridade |
|---|---|---|
| /articles/* | Validar Article e BreadcrumbList existentes | Alta |
| /recipes/* | Validar Recipe, HowToStep e dados nutricionais existentes | Alta |
| /authors/* | ProfilePage com mainEntity Person | Alta |
| /articles e /recipes | CollectionPage, ItemList e BreadcrumbList | Média |
| /recipes/* | Adicionar BreadcrumbList se houver navegação correspondente | Média |
| /guides/* | WebPage ou MedicalWebPage conforme conteúdo | Média |
| /about e /contact | AboutPage e ContactPage | Baixa |
| Páginas legais | Schema específico opcional | Baixa |

Ausência de schema não impede indexação. Não prometer rich results para tipos não suportados pelo Google.

### 4.3. Propriedades a validar

- Article: headline, description, image, datePublished, dateModified, author, publisher, mainEntityOfPage; datas e autoria reais, imagens rastreáveis.
- Recipe: name, image, author, description, recipeIngredient, recipeInstructions (HowToStep), recipeYield, tempos ISO 8601 quando conhecidos, nutrition quando disponível.
- BreadcrumbList: itemListElement com ListItem, position, name e URL coerentes com a navegação.
- ProfilePage: mainEntity Person, nome, URL, imagem, descrição e sameAs apenas para perfis verificados.
- CollectionPage: mainEntity ItemList com itens efetivamente exibidos, URLs definitivas e posições coerentes com a ordenação.
- MedicalWebPage: autoria e revisão clínica somente quando reais; não inventar especialidades, credenciais ou revisores.
- Organization/WebSite: identidade, URL, logo e relações consistentes.

### 4.4. Nutrição das receitas

NutritionInformation detectado apenas em `/recipes/file-de-peito-de-frango-com-leite-de-coco` e `/recipes/caldo-de-lentilha`.

Revisar as outras cinco: nuts caramelizadas, banana com canela, sagu de chia, ceviche e sorvete de banana. Incluir calorias, carboidratos, fibras, açúcares, proteínas, gorduras e sódio quando disponíveis e confiáveis. Informar porção e rendimento; manter valores coerentes com o conteúdo visível. Não inventar valores nem classificar receitas como universalmente seguras para pessoas com diabetes.

## 5. Arquitetura proposta para Next.js

Adaptar à organização existente; não impor refatoração desnecessária. Sugestão:

```text
src/
  lib/seo/
    constants.ts
    metadata.ts
    organization.schema.ts
    website.schema.ts
    person.schema.ts
    article.schema.ts
    recipe.schema.ts
    collection.schema.ts
    breadcrumb.schema.ts
    profile.schema.ts
    medical-webpage.schema.ts
  components/seo/JsonLd.tsx
```

Usar identificadores estáveis, por exemplo `https://sanguedoce.com.br/#organization`, `https://sanguedoce.com.br/#website` e `https://sanguedoce.com.br/authors/jander-nery#person`. Verificar IDs atuais antes de migrar. Relacionar WebSite a Organization via publisher; WebPage a WebSite via isPartOf; Article e Recipe à autoria real via author; ProfilePage à Person via mainEntity. Não atribuir todas as receitas ao mesmo autor sem conferir os dados.

```tsx
interface JsonLdProps {
  data: Record<string, unknown> | Record<string, unknown>[];
}

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
```

Considerar `npm install -D schema-dts` para tipagem, respeitando o gerenciador de pacotes existente. Usar imports de tipo e adaptar a interface do componente aos tipos adotados. Renderizar no servidor quando possível; evitar duplicação de entidades e scripts. Não inserir dados pessoais privados no schema.

## 6. Autoridade editorial e E-E-A-T

Por se tratar de conteúdo de saúde, priorizar experiência, especialização, autoridade e confiabilidade (E-E-A-T), sem tratar isso como uma pontuação direta de ranking.

- Exibir autoria real e distinguir experiência pessoal de orientação clínica.
- Informar credenciais verdadeiras; não apresentar autor como profissional de saúde sem comprovação.
- Incluir referências científicas e fontes oficiais pertinentes, como SBD, Ministério da Saúde e literatura científica.
- Exibir datas de publicação e atualização reais.
- Estabelecer política editorial, correções e revisão por profissional qualificado quando disponível e pertinente.
- Não publicar recomendações individualizadas de doses de insulina como orientação universal.
- Manter informações de contato, transparência sobre publicidade e conflitos de interesse.

## 7. Links internos e performance

- Rastrear links internos em páginas públicas, menus, rodapés, breadcrumbs e conteúdo relacionado.
- Substituir links para rotas antigas pelos destinos definitivos; manter redirects para referências externas.
- Detectar 4xx, 5xx, loops, páginas órfãs e links que apontam para redirects.
- Verificar Core Web Vitals com dados de campo quando disponíveis: LCP até 2,5 s, INP até 200 ms, CLS até 0,1 (percentil 75).
- Avaliar imagens, fontes, JavaScript, cache e renderização sem comprometer funcionalidades autenticadas.

## 8. Backlog de implementação

### P0 — Proteção contra regressões e validação

- [ ] Exportar as 22 URLs sinalizadas e verificar todos os destinos.
- [ ] Inspecionar arquitetura SEO existente e registrar baseline.
- [ ] Validar Article e Recipe existentes nas ferramentas oficiais.
- [ ] Verificar indexação real no Search Console e canonical selecionada pelo Google.

### P1 — Melhorias prioritárias

- [ ] Implementar ProfilePage e identidade Person consistente.
- [ ] Padronizar @id sem duplicar entidades existentes.
- [ ] Revisar informações nutricionais das cinco receitas, condicionadas a dados confiáveis.
- [ ] Melhorar descrições prioritárias e revisar duplicidades.
- [ ] Auditar Open Graph e Twitter Cards.
- [ ] Corrigir links internos antigos ou quebrados.
- [ ] Revisar autoria, referências e transparência editorial.

### P2 — Enriquecimento e manutenção

- [ ] Implementar CollectionPage e ItemList nas listagens.
- [ ] Adicionar BreadcrumbList nas receitas quando aplicável.
- [ ] Avaliar MedicalWebPage nos guias.
- [ ] Centralizar e tipar geração de metadata e JSON-LD se necessário.
- [ ] Avaliar AboutPage e ContactPage.
- [ ] Automatizar auditoria de SEO no CI.
- [ ] Medir Core Web Vitals e corrigir gargalos comprovados.

## 9. Critérios de aceite e validação

- Todas as 35 URLs atuais continuam retornando 200 sem redirect e com canonical própria; novas URLs públicas seguem o mesmo padrão.
- Nenhuma página pública pretendida para indexação contém noindex ou bloqueio indevido; verificar HTML e X-Robots-Tag com parser adequado.
- Sitemap válido, sem URLs antigas ou quebradas; robots.txt preservado.
- Redirecionamentos antigos continuam apontando para conteúdo equivalente.
- Metadados específicos, sem duplicidades indevidas; imagens sociais acessíveis.
- JSON-LD parseável, tipos e propriedades coerentes com conteúdo visível; validar exemplos de cada template e todos os casos alterados.
- Nenhuma informação nutricional ou credencial inventada.
- Build, lint, typecheck e testes existentes passam conforme scripts reais do projeto.
- Relatório antes/depois inclui URLs verificadas, falhas, alterações, arquivos modificados e pendências.

### Comandos de regressão (Ubuntu/ZSH)

```bash
curl -fsSL https://sanguedoce.com.br/sitemap.xml \
  | grep -oP '(?<=<loc>).*?(?=</loc>)' \
  | while IFS= read -r url; do
      result=$(curl -sS -o /dev/null --max-time 20 \
        -w '%{http_code} %{redirect_url}' "$url") || result="ERRO $result"
      printf '%s | %s\n' "$result" "$url"
    done
```

```bash
curl -sIL https://www.sanguedoce.com.br/ | grep -Ei '^(HTTP/|location:)'
curl -fsSL https://sanguedoce.com.br/robots.txt
curl -fsSL https://sanguedoce.com.br/ | grep -oE '<link[^>]*rel="canonical"[^>]*>'
```

Para automação definitiva, usar parser XML/HTML em vez de regex, suportar sitemap index, detectar canonicals duplicadas, interpretar atributos independentemente da ordem e registrar erros de rede separadamente. Validar JSON-LD com parser JSON e ferramentas semânticas. Não usar variável `status` no ZSH (reservada).

Ferramentas:
- Google Search Console: https://search.google.com/search-console
- Rich Results Test: https://search.google.com/test/rich-results
- Schema.org Validator: https://validator.schema.org/
- PageSpeed Insights: https://pagespeed.web.dev/

## 10. Instruções para o Codex

1. Leia este documento e as instruções do repositório (AGENTS.md, se existir).
2. Inspecione o código atual, dependências, modelos de dados e rotas. Não presuma que a estrutura sugerida já exista.
3. Identifique o que já foi implementado e apresente plano incremental por prioridade.
4. Preserve contratos, slugs, redirects, canonical, sitemap, autenticação e políticas Cloudflare.
5. Reutilize componentes e fontes de dados existentes; não introduza dependências sem justificativa.
6. Implemente melhorias em pequenos conjuntos testáveis. Não invente conteúdo clínico, autoria, nutrição ou dados de produção.
7. Execute testes locais e gere relatório de alterações. Não publique em produção sem autorização.
8. Após deploy autorizado, repetir auditoria nas URLs públicas e inspecionar amostras no Search Console.

## 11. Encerramento e limitações

A infraestrutura básica passou nos testes fornecidos. Não há evidência de erro nos quatro redirects testados; os demais permanecem pendentes. Não solicitar validação apenas para eliminar avisos legítimos. Solicitar validação quando um problema real for identificado e corrigido. Monitorar páginas indexadas, impressões, cliques e CTR após as mudanças, sem prometer ganhos de ranking.

As propostas de arquitetura, textos e prioridades são recomendações, não constatações sobre o código. Ainda faltam o CSV completo, a lista integral de redirects, inspeção do repositório, validação semântica dos schemas, links internos, performance e dados de indexação efetiva.
