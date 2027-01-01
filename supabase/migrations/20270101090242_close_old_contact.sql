-- 옛 문의 테이블에는 더 쓰지 못하게 한다. 새 문의는 app_inquiries 에 쌓이고, 있던 자료는 그대로 둔다.
do $$
begin
  if to_regclass('public.woon_home_contact') is not null then
    revoke insert on public.woon_home_contact from anon, authenticated;
  end if;
end;
$$;
