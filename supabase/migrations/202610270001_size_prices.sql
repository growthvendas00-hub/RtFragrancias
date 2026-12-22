-- Adiciona preço por volume (ml) em product_sizes.
-- Rode este SQL no Supabase SQL Editor.

begin;

alter table public.product_sizes
  add column if not exists price numeric(10,2) check (price is null or price >= 0);

-- Atualiza a função de salvar para gravar o preço do volume.
create or replace function public.save_product_with_relations(p_product jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid := nullif(p_product->>'id', '')::uuid;
  v_base_price numeric(10,2);
begin
  if (select auth.uid()) is null or not (select public.is_admin()) then
    raise exception 'Acesso administrativo necessário.';
  end if;

  select min(coalesce(nullif(item->>'promotionalPrice', '')::numeric, (item->>'price')::numeric))
  into v_base_price
  from jsonb_array_elements(coalesce(p_product->'variants', '[]'::jsonb)) as x(item)
  where coalesce((item->>'active')::boolean, false);

  if (p_product->>'active')::boolean and (v_base_price is null or v_base_price < 0.50) then
    raise exception 'Produto ativo precisa de ao menos uma concentração válida.';
  end if;

  if v_id is null then
    insert into public.products (
      name, slug, category, price, promotional_price, short_description,
      description, active, sort_order, main_image_url, main_image_alt, fabric,
      composition, thread_type, gsm, fit, printing_method, finish,
      technical_notes, care_instructions, observations
    ) values (
      p_product->>'name', p_product->>'slug', p_product->>'category',
      coalesce(v_base_price, 0), null,
      p_product->>'shortDescription', p_product->>'description',
      (p_product->>'active')::boolean, (p_product->>'sortOrder')::integer,
      p_product->>'mainImageUrl', p_product->>'mainImageAlt', p_product->>'fabric',
      p_product->>'composition', p_product->>'threadType', p_product->>'gsm',
      p_product->>'fit', p_product->>'printingMethod', p_product->>'finish',
      p_product->>'technicalNotes', p_product->>'careInstructions', p_product->>'observations'
    ) returning id into v_id;
  else
    update public.products set
      name = p_product->>'name', slug = p_product->>'slug', category = p_product->>'category',
      price = coalesce(v_base_price, 0), promotional_price = null,
      short_description = p_product->>'shortDescription', description = p_product->>'description',
      active = (p_product->>'active')::boolean, sort_order = (p_product->>'sortOrder')::integer,
      main_image_url = p_product->>'mainImageUrl', main_image_alt = p_product->>'mainImageAlt',
      fabric = p_product->>'fabric', composition = p_product->>'composition',
      thread_type = p_product->>'threadType', gsm = p_product->>'gsm', fit = p_product->>'fit',
      printing_method = p_product->>'printingMethod', finish = p_product->>'finish',
      technical_notes = p_product->>'technicalNotes', care_instructions = p_product->>'careInstructions',
      observations = p_product->>'observations'
    where id = v_id;
    if not found then raise exception 'Produto não encontrado.'; end if;
  end if;

  delete from public.product_images where product_id = v_id;
  delete from public.product_colors where product_id = v_id;
  delete from public.product_sizes where product_id = v_id;
  delete from public.product_measurements where product_id = v_id;
  delete from public.product_variants where product_id = v_id;

  insert into public.product_images(product_id, image_url, alt_text, sort_order)
  select v_id, item->>'url', coalesce(item->>'alt', ''), ordinality - 1
  from jsonb_array_elements(coalesce(p_product->'images', '[]'::jsonb)) with ordinality as x(item, ordinality);

  insert into public.product_colors(product_id, name, hex, sort_order)
  select v_id, item->>'name', nullif(item->>'hex', ''), ordinality - 1
  from jsonb_array_elements(coalesce(p_product->'colors', '[]'::jsonb)) with ordinality as x(item, ordinality);

  insert into public.product_sizes(product_id, name, price, sort_order)
  select v_id,
         coalesce(item->>'name', item->>'size', item::text),
         nullif(item->>'price', '')::numeric,
         ordinality - 1
  from jsonb_array_elements(coalesce(p_product->'sizes', '[]'::jsonb)) with ordinality as x(item, ordinality);

  insert into public.product_measurements(product_id, size, width, length, extra, sort_order)
  select v_id, item->>'size', (item->>'width')::numeric, (item->>'length')::numeric,
         coalesce(item->'extra', '{}'::jsonb), ordinality - 1
  from jsonb_array_elements(coalesce(p_product->'measurements', '[]'::jsonb)) with ordinality as x(item, ordinality);

  insert into public.product_variants(product_id, model, price, promotional_price, active, sort_order)
  select v_id, item->>'model', (item->>'price')::numeric,
         nullif(item->>'promotionalPrice', '')::numeric,
         coalesce((item->>'active')::boolean, false), ordinality - 1
  from jsonb_array_elements(coalesce(p_product->'variants', '[]'::jsonb)) with ordinality as x(item, ordinality);

  return v_id;
end;
$$;

commit;
