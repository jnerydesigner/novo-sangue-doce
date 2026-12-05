# Publicidade pelo banco

Após aplicar a migration e publicar o backend e o frontend, cadastre um anúncio por espaço. O campo `short_link_id` aponta para `short_links.id`; o visitante acessa `/l/<code>`, que conta e redireciona pelo mecanismo de links existente.

```sql
INSERT INTO advertisements (id, placement, title, description, image_url, button_text, active, short_link_id)
VALUES (
  gen_random_uuid(),
  'homeTop',
  'Conheça o produto',
  'Confira os detalhes da oferta.',
  NULL,
  'Ver produto',
  true,
  'caa47fbc-fff6-4d07-b60a-1b0b9ce2b5c1'
);
```

Substitua o ID por um registro existente de `short_links`. Para trocar o link sem deploy:

```sql
UPDATE advertisements
SET short_link_id = '705398e5-f5cf-4d94-a519-3e3b1e161ab8'
WHERE placement = 'homeTop';
```

Espaços disponíveis: `homeTop`, `homeMiddle`, `homeBottom`, `articleTop`, `articleMiddle`, `articleBottom`, `articleList`, `recipeTop`, `recipeBottom`, `recipeList`, `guideTop`, `guideBottom`. Cada espaço aceita um registro. Configure `image_url` como URL HTTP(S) ou deixe `NULL`. Alterações aparecem no próximo carregamento da página.

Um slot AdSense configurado tem prioridade sobre a publicidade cadastrada. Quando não há publicidade ativa ou o serviço está indisponível, os anúncios existentes em código continuam sendo usados nos espaços que já os possuem. Desativar o registro não desativa esses anúncios de reserva.
