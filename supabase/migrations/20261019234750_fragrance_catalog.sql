-- Rt Imports • Catálogo de perfumaria
begin;

alter table public.products
  add column if not exists brand text not null default '',
  add column if not exists fragrance_family text,
  add column if not exists accords text[] not null default '{}',
  add column if not exists top_notes text[] not null default '{}',
  add column if not exists heart_notes text[] not null default '{}',
  add column if not exists base_notes text[] not null default '{}',
  add column if not exists occasion text,
  add column if not exists intensity text,
  add column if not exists origin text,
  add column if not exists featured boolean not null default false;

alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check check (category in (
  'Amadeirados','Frescos','Florais','Orientais','Doces','Cítricos'
));
alter table public.products add constraint products_fragrance_family_check check (
  fragrance_family is null or fragrance_family in ('Amadeirados','Frescos','Florais','Orientais','Doces','Cítricos')
);

alter table public.product_variants drop constraint if exists product_variants_model_check;
alter table public.product_variants add constraint product_variants_model_check check (
  model in ('EDT','EDP','Parfum')
);
alter table public.orders drop constraint if exists orders_selected_model_check;
alter table public.orders add constraint orders_selected_model_check check (
  selected_model is null or selected_model in ('EDT','EDP','Parfum')
);
alter table public.coupons drop constraint if exists coupons_category_check;
alter table public.coupons add constraint coupons_category_check check (
  category is null or category in (
    'Amadeirados','Frescos','Florais','Orientais','Doces','Cítricos'
  )
);

alter table public.catalog_settings
  add column if not exists hero_headline text not null default 'A essência do Oriente',
  add column if not exists hero_subheadline text not null default 'Do frescor da bergamota à intensidade do oud. Explore nossa seleção de perfumes árabes e importados.',
  add column if not exists hero_cta_label text not null default 'Explorar perfumes',
  add column if not exists hero_cta_href text not null default '#perfumes',
  add column if not exists hero_desktop_image_url text,
  add column if not exists hero_mobile_image_url text,
  add column if not exists announcement_text text,
  add column if not exists editorial_title text not null default 'Sobre a Rt Imports',
  add column if not exists editorial_text text not null default 'Dos cítricos leves ao oud intenso, reunimos fragrâncias árabes e importadas para diferentes momentos. Fale com a gente para escolher a sua.';

update public.catalog_settings set
  brand_name = 'Rt Imports',
  logo_url = '/brand/rt-imports.png',
  subtitle = 'Perfumaria árabe e importada.',
  institutional_text = 'Uma curadoria para descobrir fragrâncias que traduzem personalidade, estilo e presença.',
  whatsapp = '5528999482887',
  whatsapp_message = 'Olá! Gostaria de fazer um pedido de {produto}.',
  footer_text = 'Rt Imports — Perfumaria árabe e importada.',
  hero_desktop_image_url = coalesce(hero_desktop_image_url, '/brand/oud.webp'),
  hero_mobile_image_url = coalesce(hero_mobile_image_url, '/brand/oud.webp')
where id = 1;

revoke select on public.products from anon, authenticated;
grant select (
  id,name,slug,category,brand,fragrance_family,accords,top_notes,heart_notes,base_notes,
  occasion,intensity,origin,featured,price,promotional_price,short_description,description,
  fabric,composition,thread_type,gsm,fit,printing_method,finish,technical_notes,
  care_instructions,observations,active,sort_order,main_image_url,main_image_alt,
  processed_image_url,created_at,updated_at
) on public.products to anon, authenticated;

create or replace function public.save_product_with_relations(p_product jsonb)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := nullif(p_product->>'id','')::uuid;
  v_base_price numeric(10,2);
begin
  if (select auth.uid()) is null or not (select public.is_admin()) then raise exception 'Acesso administrativo necessário.'; end if;
  select min(coalesce(nullif(item->>'promotionalPrice','')::numeric,(item->>'price')::numeric)) into v_base_price
  from jsonb_array_elements(coalesce(p_product->'variants','[]'::jsonb)) x(item)
  where coalesce((item->>'active')::boolean,false);
  if (p_product->>'active')::boolean and (v_base_price is null or v_base_price < .50) then raise exception 'Produto ativo precisa de uma concentração válida.'; end if;

  if v_id is null then
    insert into public.products (
      name,slug,category,brand,fragrance_family,accords,top_notes,heart_notes,base_notes,
      occasion,intensity,origin,featured,price,promotional_price,short_description,description,
      active,sort_order,main_image_url,main_image_alt,fabric,composition,thread_type,gsm,fit,
      printing_method,finish,technical_notes,care_instructions,observations
    ) values (
      p_product->>'name',p_product->>'slug',p_product->>'category',p_product->>'brand',p_product->>'fragranceFamily',
      array(select jsonb_array_elements_text(coalesce(p_product->'accords','[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'topNotes','[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'heartNotes','[]'::jsonb))),
      array(select jsonb_array_elements_text(coalesce(p_product->'baseNotes','[]'::jsonb))),
      nullif(p_product->>'occasion',''),nullif(p_product->>'intensity',''),nullif(p_product->>'origin',''),coalesce((p_product->>'featured')::boolean,false),
      coalesce(v_base_price,0),null,p_product->>'shortDescription',p_product->>'description',(p_product->>'active')::boolean,
      (p_product->>'sortOrder')::integer,p_product->>'mainImageUrl',p_product->>'mainImageAlt',p_product->>'fabric',p_product->>'composition',
      p_product->>'threadType',p_product->>'gsm',p_product->>'fit',p_product->>'printingMethod',p_product->>'finish',p_product->>'technicalNotes',p_product->>'careInstructions',p_product->>'observations'
    ) returning id into v_id;
  else
    update public.products set
      name=p_product->>'name',slug=p_product->>'slug',category=p_product->>'category',brand=p_product->>'brand',fragrance_family=p_product->>'fragranceFamily',
      accords=array(select jsonb_array_elements_text(coalesce(p_product->'accords','[]'::jsonb))),top_notes=array(select jsonb_array_elements_text(coalesce(p_product->'topNotes','[]'::jsonb))),
      heart_notes=array(select jsonb_array_elements_text(coalesce(p_product->'heartNotes','[]'::jsonb))),base_notes=array(select jsonb_array_elements_text(coalesce(p_product->'baseNotes','[]'::jsonb))),
      occasion=nullif(p_product->>'occasion',''),intensity=nullif(p_product->>'intensity',''),origin=nullif(p_product->>'origin',''),featured=coalesce((p_product->>'featured')::boolean,false),
      price=coalesce(v_base_price,0),promotional_price=null,short_description=p_product->>'shortDescription',description=p_product->>'description',active=(p_product->>'active')::boolean,
      sort_order=(p_product->>'sortOrder')::integer,main_image_url=p_product->>'mainImageUrl',main_image_alt=p_product->>'mainImageAlt',fabric=p_product->>'fabric',composition=p_product->>'composition',
      thread_type=p_product->>'threadType',gsm=p_product->>'gsm',fit=p_product->>'fit',printing_method=p_product->>'printingMethod',finish=p_product->>'finish',technical_notes=p_product->>'technicalNotes',care_instructions=p_product->>'careInstructions',observations=p_product->>'observations'
    where id=v_id;
    if not found then raise exception 'Produto não encontrado.'; end if;
  end if;

  delete from public.product_images where product_id=v_id; delete from public.product_colors where product_id=v_id;
  delete from public.product_sizes where product_id=v_id; delete from public.product_measurements where product_id=v_id;
  delete from public.product_variants where product_id=v_id;
  insert into public.product_images(product_id,image_url,alt_text,sort_order) select v_id,item->>'url',coalesce(item->>'alt',''),ordinality-1 from jsonb_array_elements(coalesce(p_product->'images','[]'::jsonb)) with ordinality x(item,ordinality);
  insert into public.product_colors(product_id,name,hex,sort_order) select v_id,item->>'name',nullif(item->>'hex',''),ordinality-1 from jsonb_array_elements(coalesce(p_product->'colors','[]'::jsonb)) with ordinality x(item,ordinality);
  insert into public.product_sizes(product_id,name,sort_order) select v_id,value,ordinality-1 from jsonb_array_elements_text(coalesce(p_product->'sizes','[]'::jsonb)) with ordinality x(value,ordinality);
  insert into public.product_measurements(product_id,size,width,length,extra,sort_order) select v_id,item->>'size',(item->>'width')::numeric,(item->>'length')::numeric,coalesce(item->'extra','{}'::jsonb),ordinality-1 from jsonb_array_elements(coalesce(p_product->'measurements','[]'::jsonb)) with ordinality x(item,ordinality);
  insert into public.product_variants(product_id,model,price,promotional_price,active,sort_order) select v_id,item->>'model',(item->>'price')::numeric,nullif(item->>'promotionalPrice','')::numeric,coalesce((item->>'active')::boolean,false),ordinality-1 from jsonb_array_elements(coalesce(p_product->'variants','[]'::jsonb)) with ordinality x(item,ordinality);
  return v_id;
end; $$;
revoke all on function public.save_product_with_relations(jsonb) from public,anon;
grant execute on function public.save_product_with_relations(jsonb) to authenticated;

create or replace function public.duplicate_product_with_relations(p_source_id uuid)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_new_id uuid; v_suffix text:=lower(substr(replace(gen_random_uuid()::text,'-',''),1,8));
begin
  if (select auth.uid()) is null or not (select public.is_admin()) then raise exception 'Acesso administrativo necessário.'; end if;
  insert into public.products (name,slug,category,brand,fragrance_family,accords,top_notes,heart_notes,base_notes,occasion,intensity,origin,featured,price,promotional_price,short_description,description,fabric,composition,thread_type,gsm,fit,printing_method,finish,technical_notes,care_instructions,observations,active,sort_order,main_image_url,main_image_alt,processed_image_url)
  select name||' — cópia',slug||'-copia-'||v_suffix,category,brand,fragrance_family,accords,top_notes,heart_notes,base_notes,occasion,intensity,origin,false,price,promotional_price,short_description,description,fabric,composition,thread_type,gsm,fit,printing_method,finish,technical_notes,care_instructions,observations,false,sort_order+1,main_image_url,main_image_alt,processed_image_url from public.products where id=p_source_id returning id into v_new_id;
  if v_new_id is null then raise exception 'Produto não encontrado.'; end if;
  insert into public.product_images(product_id,image_url,alt_text,sort_order) select v_new_id,image_url,alt_text,sort_order from public.product_images where product_id=p_source_id;
  insert into public.product_colors(product_id,name,hex,sort_order) select v_new_id,name,hex,sort_order from public.product_colors where product_id=p_source_id;
  insert into public.product_sizes(product_id,name,sort_order) select v_new_id,name,sort_order from public.product_sizes where product_id=p_source_id;
  insert into public.product_measurements(product_id,size,width,length,extra,sort_order) select v_new_id,size,width,length,extra,sort_order from public.product_measurements where product_id=p_source_id;
  insert into public.product_variants(product_id,model,price,promotional_price,active,sort_order) select v_new_id,model,price,promotional_price,active,sort_order from public.product_variants where product_id=p_source_id;
  return v_new_id;
end; $$;
revoke all on function public.duplicate_product_with_relations(uuid) from public,anon;
grant execute on function public.duplicate_product_with_relations(uuid) to authenticated;

commit;
