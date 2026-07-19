insert into public.departments (name, code) values
  ('Computer Science and Engineering', 'CSE'),
  ('Electronics and Communication Engineering', 'ECE'),
  ('Mechanical Engineering', 'MECH'),
  ('Civil Engineering', 'CIVIL'),
  ('Electrical Engineering', 'EEE'),
  ('Information Technology', 'IT'),
  ('Business Administration', 'MBA')
on conflict (name) do nothing;

insert into public.industries (name) values
  ('Software / IT'),
  ('Finance'),
  ('Healthcare'),
  ('Education'),
  ('Consulting'),
  ('Manufacturing'),
  ('Government / Public Sector')
on conflict (name) do nothing;
