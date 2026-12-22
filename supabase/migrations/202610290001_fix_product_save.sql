-- Corrige save_product_with_relations para gravar todos os campos de perfume
-- e o preço por volume. Rode no SQL Editor do Supabase.

begin;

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
      name, slug, category, brand, fragrance_family, accords, top_notes, heart_notes, base_notes,
      occasion, intensity, origin, featured, price, promotional_price, short_description, description,
      active, sort_order, main_image_url, main_image_alt, fabric, composition, thread_type, gsm, fit,
      printing_method, finish, technical_notes, care_instructions, observations
    ) values (
      p_product->>'name', p_product->>'slug', p_product->>'category',
      coalesce(p_product->>'brand', ''),
      nullif(p_product->>'fragranceFamily', ''),
      array(select jsonb_array_elements_text(coalesce(p_product->'accords', '[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'topNotes', '[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'heartNotes', '[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'baseNotes', '[]'::jsonb))),
      nullif(p_product->>'occasion', ''), nullif(p_product->>'intensity', ''), nullif(p_product->>'origin', ''),
      coalesce((p_product->>'featured')::boolean, false),
      coalesce(v_base_price, 0), null,
      p_product->>'shortDescription', p_product->>'description',
      coalesce((p_product->>'active')::boolean, true), coalesce((p_product->>'sortOrder')::integer, 0),
      p_product->>'mainImageUrl', p_product->>'mainImageAlt',
      coalesce(p_product->>'fabric', ''), coalesce(p_product->>'composition', ''),
      coalesce(p_product->>'threadType', ''), coalesce(p_product->>'gsm', ''), coalesce(p_product->>'fit', ''),
      coalesce(p_product->>'printingMethod', ''), coalesce(p_product->>'finish', ''),
      coalesce(p_product->>'technicalNotes', ''), coalesce(p_product->>'careInstructions', ''),
      coalesce(p_product->>'observations', '')
    ) returning id into v_id;
  else
    update public.products set
      name = p_product->>'name',
      slug = p_product->>'slug',
      category = p_product->>'category',
      brand = coalesce(p_product->>'brand', ''),
      fragrance_family = nullif(p_product->>'fragranceFamily', ''),
      accords = array(select jsonb_array_elements_text(coalesce(p_product->'accords', '[]'::jsonb))),
      top_notes = array(select jsonb_array_elements_text(coalesce(p_product->'topNotes', '[]'::jsonb))),
      heart_notes = array(select jsonb_array_elements_text(coalesce(p_product->'heartNotes', '[]'::jsonb))),
      base_notes = array(select jsonb_array_elements_text(coalesce(p_product->'baseNotes', '[]'::jsonb))),
      occasion = nullif(p_product->>'occasion', ''),
      intensity = nullif(p_product->>'intensity', ''),
      origin = nullif(p_product->>'origin', ''),
      featured = coalesce((p_product->>'featured')::boolean, false),
      price = coalesce(v_base_price, 0),
      promotional_price = null,
      short_description = p_product->>'shortDescription',
      description = p_product->>'description',
      active = coalesce((p_product->>'active')::boolean, true),
      sort_order = coalesce((p_product->>'sortOrder')::integer, 0),
      main_image_url = p_product->>'mainImageUrl',
      main_image_alt = p_product->>'mainImageAlt',
      fabric = coalesce(p_product->>'fabric', ''),
      composition = coalesce(p_product->>'composition', ''),
      thread_type = coalesce(p_product->>'threadType', ''),
      gsm = coalesce(p_product->>'gsm', ''),
      fit = coalesce(p_product->>'fit', ''),
      printing_method = coalesce(p_product->>'printingMethod', ''),
      finish = coalesce(p_product->>'finish', ''),
      technical_notes = coalesce(p_product->>'technicalNotes', ''),
      care_instructions = coalesce(p_product->>'careInstructions', ''),
      observations = coalesce(p_product->>'observations', '')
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
         coalesce(item->>'name', item->>'size'),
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
