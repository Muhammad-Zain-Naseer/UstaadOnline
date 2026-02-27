## To Create backup
pg_dump -U postgres -d ustaadonline -F c -b -v -f ustaadonline_backup.dump
## To Load backup (Restore)
pg_restore -U postgres -d ustaadonline --clean --if-exists -v ustaadonline_backup.dump 


# To create  database 
psql -U postgres
## CREATE DATABASE ustaadonlin;


# To open 
psql -U postgres -d ustaadonline 


List of relations
-[ RECORD 1 ]--------------
Schema | public
Name   | blacklisted_tokens
Type   | table
Owner  | postgres
-[ RECORD 2 ]--------------
Schema | public
Name   | reviews
Type   | table
Owner  | postgres
-[ RECORD 3 ]--------------
Schema | public
Name   | sessions
Type   | table
Owner  | postgres
-[ RECORD 4 ]--------------
Schema | public
Name   | study_plans
Type   | table
Owner  | postgres
-[ RECORD 5 ]--------------
Schema | public
Name   | tutor_subjects
Type   | table
Owner  | postgres
-[ RECORD 6 ]--------------
Schema | public
Name   | users
Type   | table
Owner  | postgres












  
                                               Table "public.users"
       Column       |            Type             | Collation | Nullable |                Default
--------------------+-----------------------------+-----------+----------+----------------------------------------
 user_id            | integer                     |           | not null | nextval('users_user_id_seq'::regclass)
 name               | character varying(255)      |           | not null |
 email              | character varying(255)      |           | not null |
 password_hash      | text                        |           | not null |
 role               | user_role_enum              |           |          |
 is_verified        | boolean                     |           |          | false
 created_at         | timestamp without time zone |           |          | now()
 verification_token | text                        |           |          |
 is_tutor_verified  | boolean                     |           |          | false
 is_admin           | boolean                     |           |          | false
 qualification      | text                        |           |          |
 session_rate       | numeric(10,2)               |           |          |
 reset_token        | character varying(255)      |           |          |
 reset_token_expiry | timestamp without time zone |           |          |
Indexes:
    "users_pkey" PRIMARY KEY, btree (user_id)
    "users_email_key" UNIQUE CONSTRAINT, btree (email)
Check constraints:
    "user_role_enum" CHECK (role = ANY (ARRAY['admin'::user_role_enum, 'tutor'::user_role_enum, 'student'::user_role_enum]))
Referenced by:
    TABLE "sessions" CONSTRAINT "sessions_student_id_fkey" FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE
    TABLE "sessions" CONSTRAINT "sessions_tutor_id_fkey" FOREIGN KEY (tutor_id) REFERENCES users(user_id) ON DELETE CASCADE
    TABLE "study_plans" CONSTRAINT "study_plans_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE















                                        Table "public.blacklisted_tokens"
    Column   |            Type             | Collation | Nullable |                    Default
------------+-----------------------------+-----------+----------+------------------------------------------------
 id         | integer                     |           | not null | nextval('blacklisted_tokens_id_seq'::regclass)
 token      | text                        |           | not null |
 created_at | timestamp without time zone |           |          | now()
Indexes:
    "blacklisted_tokens_pkey" PRIMARY KEY, btree (id)











                                              Table "public.sessions"
     Column     |            Type             | Collation | Nullable |                   Default
----------------+-----------------------------+-----------+----------+----------------------------------------------
 session_id     | integer                     |           | not null | nextval('sessions_session_id_seq'::regclass)
 tutor_id       | integer                     |           | not null |
 student_id     | integer                     |           | not null |
 subject        | character varying(255)      |           | not null |
 payment_status | character varying(50)       |           | not null | 'Pending'::character varying
 created_at     | timestamp without time zone |           |          | CURRENT_TIMESTAMP
Indexes:
    "sessions_pkey" PRIMARY KEY, btree (session_id)
Foreign-key constraints:
    "sessions_student_id_fkey" FOREIGN KEY (student_id) REFERENCES users(user_id) ON DELETE CASCADE
    "sessions_tutor_id_fkey" FOREIGN KEY (tutor_id) REFERENCES users(user_id) ON DELETE CASCADE








                                         Table "public.study_plans"
    Column    |            Type             | Collation | Nullable |                 Default
-------------+-----------------------------+-----------+----------+-----------------------------------------
 id          | integer                     |           | not null | nextval('study_plans_id_seq'::regclass)
 user_id     | integer                     |           | not null |
 subject     | character varying(255)      |           | not null |
 description | text                        |           |          |
 completed   | boolean                     |           |          | false
 created_at  | timestamp without time zone |           |          | CURRENT_TIMESTAMP
Indexes:
    "study_plans_pkey" PRIMARY KEY, btree (id)
    "idx_user_id_completed" btree (user_id, completed)
Foreign-key constraints:
    "study_plans_user_id_fkey" FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE




                                     Table "public.tutor_subjects"
  Column  |          Type          | Collation | Nullable |                  Default
----------+------------------------+-----------+----------+--------------------------------------------
 id       | integer                |           | not null | nextval('tutor_subjects_id_seq'::regclass)
 tutor_id | integer                |           | not null |
 subject  | character varying(255) |           | not null |
Indexes:
    "tutor_subjects_pkey" PRIMARY KEY, btree (id)








ustaadonline-# \d reviews
                                            Table "public.reviews"
   Column    |            Type             | Collation | Nullable |                  Default
-------------+-----------------------------+-----------+----------+--------------------------------------------
 review_id   | integer                     |           | not null | nextval('reviews_review_id_seq'::regclass)
 tutor_id    | integer                     |           | not null |
 student_id  | integer                     |           | not null |
 rating      | integer                     |           |          |
 review_text | text                        |           |          |
 created_at  | timestamp without time zone |           |          | CURRENT_TIMESTAMP
Indexes:
    "reviews_pkey" PRIMARY KEY, btree (review_id)
Check constraints:
    "reviews_rating_check" CHECK (rating >= 1 AND rating <= 5)
Foreign-key constraints:
    "reviews_student_id_fkey" FOREIGN KEY (student_id) REFERENCES users(user_id)
    "reviews_tutor_id_fkey" FOREIGN KEY (tutor_id) REFERENCES users(user_id)


ustaadonline-#