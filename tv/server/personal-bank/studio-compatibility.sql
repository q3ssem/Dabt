-- Candidate migration; do not apply before staged testing.
-- Legacy clients normalize away studio metadata. Reject their destructive updates
-- once a bank has adopted studio, while leaving existing unconverted banks usable.
create or replace function public.majlis_bank_revision() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.owner_id<>old.owner_id or new.revision<>old.revision+1 then raise exception 'invalid bank revision'; end if;
 if exists(select 1 from jsonb_array_elements(old.questions) q where q ? 'studio')
    and exists(select 1 from jsonb_array_elements(new.questions) q where not (q ? 'studio')) then
    raise exception 'studio client update required';
 end if;
 -- Empty old-client uploads cannot be distinguished from studio clearing all rows;
 -- require explicit protocol version in a later RPC before enabling destructive sync.
 if jsonb_array_length(new.questions)=0 and exists(select 1 from jsonb_array_elements(old.questions) q where q ? 'studio') then
    raise exception 'studio explicit empty-bank protocol required';
 end if;
 new.updated_at=now();return new;
end $$;
-- This guard alone is NOT sufficient to prevent legacy deletions of individual rows.
-- Use a versioned write RPC or separate studio table before release.
